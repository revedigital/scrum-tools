import { randomBytes, createHash } from 'node:crypto';
import { FIBONACCI_OPTIONS, TSHIRT_OPTIONS, calculatePokerResults } from './src/poker-logic.js';
const hash = s => createHash('sha256').update(s).digest('hex');
const token = () => randomBytes(32).toString('base64url');
const code = () => randomBytes(6).toString('hex').toUpperCase();
const validCode = s => typeof s === 'string' && /^[A-F0-9]{12}$/.test(s);
const validToken = s => typeof s === 'string' && /^[A-Za-z0-9_-]{43}$/.test(s);
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const clean = (s,max) => typeof s === 'string' ? s.trim().slice(0,max) : '';
const expiry = () => new Date(Date.now()+7*86400000);
export function publicRoom(room, member) {
  return { code:room.code, revision:room.revision, round:room.round, host:room.hostId===member.id,
    currentUser:{id:member.id,name:member.name,avatar:member.avatar},
    participants:room.members.map(({id,name,avatar})=>({id,name,avatar})),
    votes:room.votes.map(v=>({userId:v.userId,value:room.revealed||v.userId===member.id?v.value:null})),
    revealed:room.revealed, mode:room.mode, storyTitle:room.storyTitle, history:room.history, timer:room.timer||{duration:30,remaining:30,endsAt:null}, serverNow:Date.now() };
}
export function applyPokerAction(room, member, body) {
  const host=room.hostId===member.id;
  const action=body.action;
  if(action!=='leave' && body.round!==room.round) fail(409,'Tour modifié');
  if(!['vote','leave'].includes(action)&&!host) fail(403,'Animateur uniquement');
  switch(action){
    case 'vote': {
      if(room.revealed) fail(409,'Votes révélés');
      const options=room.mode==='tshirt'?TSHIRT_OPTIONS:FIBONACCI_OPTIONS;
      if(body.value!==null&&!options.includes(body.value)) fail(400,'Carte invalide');
      room.votes=room.votes.filter(v=>v.userId!==member.id);
      if(body.value!==null) room.votes.push({userId:member.id,value:body.value});
      break;
    }
    case 'reveal': if(!room.votes.length)fail(409,'Aucun vote');room.revealed=true; break;
    case 'reset': room.round++; room.votes=[]; room.revealed=false;room.timer={duration:room.timer?.duration||30,remaining:room.timer?.duration||30,endsAt:null}; break;
    case 'mode':
      if(!['tshirt','fibonacci'].includes(body.value)) fail(400,'Mode invalide');
      room.mode=body.value; room.round++; room.votes=[]; room.revealed=false;room.timer={duration:room.timer?.duration||30,remaining:room.timer?.duration||30,endsAt:null}; break;
    case 'story': room.storyTitle=clean(body.value,240); break;
    case 'timer': {
      const now=Date.now(), t=room.timer||{duration:30,remaining:30,endsAt:null};
      if([30,60,120].includes(body.value)){room.timer={duration:body.value,remaining:body.value,endsAt:null};break;}
      if(body.value==='reset'){room.timer={duration:t.duration,remaining:t.duration,endsAt:null};break;}
      if(body.value==='toggle'){if(t.endsAt&&t.endsAt>now)room.timer={duration:t.duration,remaining:Math.ceil((t.endsAt-now)/1000),endsAt:null};else{const remaining=t.endsAt||!t.remaining?t.duration:t.remaining;room.timer={duration:t.duration,remaining,endsAt:now+remaining*1000};}break;}
      fail(400,'Chronomètre invalide');
    }
    case 'archive': {
      if(!room.revealed||!room.votes.length) fail(409,'Révélez les votes');
      if(room.history.some(h=>h.round===room.round)) fail(409,'Tour déjà enregistré');
      const options=room.mode==='tshirt'?TSHIRT_OPTIONS:FIBONACCI_OPTIONS;
      if(!options.includes(body.value)||['coffee','?','infinity'].includes(body.value)) fail(400,'Estimation invalide');
      const results=calculatePokerResults(room.votes,room.mode);
      room.history=[{round:room.round,story:room.storyTitle||'Tour '+room.round,estimate:room.mode==='fibonacci'?body.value+' pts':body.value,mode:room.mode,votesCount:results.totalVotes,time:new Date().toISOString()},...room.history].slice(0,50);
      break;
    }
    case 'leave':
      room.members=room.members.filter(m=>m.id!==member.id);
      room.votes=room.votes.filter(v=>v.userId!==member.id);
      if(host) room.hostId=room.members[0]?.id||null;
      break;
    default: fail(400,'Action inconnue');
  }
  room.revision++;
  return room;
}
export function installToolsApi(app,{db,auth,origin,limit}) {
  const route=fn=>async(req,res)=>{try{await fn(req,res)}catch(e){res.status(e.status||503).json({error:e.status?e.message:'Service indisponible'});}};
  const sameOrigin=(req,res,next)=>req.get('origin')===origin?next():res.sendStatus(403);
  const identity=async(req,required=false)=>{
    const header=req.get('authorization')||'';
    if(!header){if(required)fail(401,'Connexion requise');return null;}
    if(!header.startsWith('Bearer '))fail(401,'Connexion invalide');
    try{const u=await auth.verifyIdToken(header.slice(7),true);if(!u.email_verified)fail(403,'Email non vérifié');return u;}catch(e){fail(401,'Connexion invalide');}
  };
  const rooms=db.collection('poker_rooms');
  function active(snap){const room=snap.data();if(!room||room.expiresAt.toMillis()<=Date.now())fail(404,'Session expirée ou inconnue');return room;}
  function memberFor(room,req){const t=req.get('x-poker-token');if(!validToken(t))fail(401,'Rejoignez la session');const m=room.members.find(x=>x.tokenHash===hash(t));if(!m)fail(401,'Rejoignez la session');return m;}
  app.post('/api/poker/join',sameOrigin,limit,route(async(req,res)=>{
    const u=await identity(req), name=clean(u?.name||req.body?.name,60), avatar=clean(req.body?.avatar,24)||'smile';
    if(!name)fail(400,'Pseudo requis');
    const requested=req.body?.code;
    if(requested&&!validCode(requested))fail(400,'Code invalide');
    const secret=token();const member={id:randomBytes(12).toString('hex'),name,avatar,uid:u?.uid||null,tokenHash:hash(secret)};
    if(!requested){
      const id=code();const room={code:id,hostId:member.id,members:[member],votes:[],round:1,revision:1,revealed:false,mode:'fibonacci',storyTitle:'',history:[],timer:{duration:30,remaining:30,endsAt:null},expiresAt:expiry()};
      await rooms.doc(id).create(room);return res.json({token:secret,room:publicRoom(room,member)});
    }
    const result=await db.runTransaction(async tx=>{
      const ref=rooms.doc(requested),room=active(await tx.get(ref));
      if(room.members.length>=40&&!room.members.some(m=>u&&m.uid===u.uid))fail(409,'Session complète');
      const existing=u&&room.members.find(m=>m.uid===u.uid);
      if(existing){member.id=existing.id;room.members=room.members.filter(m=>m.id!==existing.id);}
      room.members.push(member);if(!room.hostId)room.hostId=member.id;room.revision++;room.expiresAt=expiry();tx.set(ref,room);return publicRoom(room,member);
    });res.json({token:secret,room:result});
  }));
  app.get('/api/poker/:code',route(async(req,res)=>{
    if(!validCode(req.params.code))fail(404,'Session inconnue');
    const room=active(await rooms.doc(req.params.code).get());const member=memberFor(room,req);
    res.json(publicRoom(room,member));
  }));
  app.post('/api/poker/:code/action',sameOrigin,limit,route(async(req,res)=>{
    if(!validCode(req.params.code))fail(404,'Session inconnue');
    const result=await db.runTransaction(async tx=>{
      const ref=rooms.doc(req.params.code),room=active(await tx.get(ref)),member=memberFor(room,req);
      applyPokerAction(room,member,req.body||{});room.expiresAt=expiry();tx.set(ref,room);
      return req.body.action==='leave'?{left:true}:publicRoom(room,member);
    });res.json(result);
  }));
  const profiles=db.collection('roulette_profiles');
  function mode(req){if(!['daily','retro'].includes(req.params.mode))fail(400,'Mode invalide');return req.params.mode;}
  app.get('/api/roulette/:mode',route(async(req,res)=>{
    const u=await identity(req,true),m=mode(req);const snap=await profiles.doc(u.uid).collection('modes').doc(m).get();res.json({data:snap.data()||null});
  }));
  app.put('/api/roulette/:mode',sameOrigin,limit,route(async(req,res)=>{
    const u=await identity(req,true),m=mode(req),b=req.body||{};
    if(typeof b.raw!=='string'||b.raw.length>10000||!Array.isArray(b.history)||b.history.length>15)fail(400,'Données invalides');
    const keys=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.length<=320).slice(0,200):[];
    const history=b.history.map(h=>({name:clean(h?.name,120),mode:m,time:clean(h?.time,40)}));
    const data={raw:b.raw,history,done:keys(b.done),absent:keys(b.absent),elimination:!!b.elimination,updatedAt:new Date().toISOString()};
    await profiles.doc(u.uid).collection('modes').doc(m).set(data);res.json({ok:true});
  }));
}
