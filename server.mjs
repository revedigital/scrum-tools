import express from 'express';
import { installToolsApi } from './tools-api.mjs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { opaque, validOpaque, digest, matchesChallenge, trustedUrl, callbackUrl } from './sso.mjs';

const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'scrum-tools-515607';
const portal = trustedUrl(process.env.PORTAL_ORIGIN);
const databaseId = (process.env.SSO_DATABASE_ID || '').trim();
const ssoConfigured = Boolean(portal && portal.pathname === '/' && databaseId);
let auth = null;
let codes = null;
if (ssoConfigured) {
  const admin = initializeApp({ credential: applicationDefault(), projectId });
  auth = getAuth(admin);
  codes = getFirestore(admin, databaseId).collection('sso_codes');
} else {
  console.warn('SSO disabled: set PORTAL_ORIGIN and SSO_DATABASE_ID to enable /api/sso/* endpoints.');
}
const tools = [
  { id:'duke', name:'Duke Scrum 3D', description:'Éliminez les bugs et anéantissez la dette technique.', target:trustedUrl(process.env.DUKE_URL) },
  { id:'gta', name:'GTA Scrum Rétro', description:'Explorez Vice Plaza et relevez vos défis Agile.', target:trustedUrl(process.env.GTA_URL) },
];
if ((portal && tools.some(t=>t.target?.origin===portal.origin)) || (tools.every(t=>t.target) && tools[0].target.origin===tools[1].target.origin)) throw Error('Use distinct trusted origins for portal and tools');
const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'128kb'}));
app.use((req,res,next)=>{res.set({'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');next();});
function limit(req,res,next) {
  const now=Date.now(); const key=req.ip;
  if(!limits.has(key)&&limits.size>=10000)return res.sendStatus(503);
  const old=limits.get(key);
  const item=old&&old.until>now?old:{count:0,until:now+60000};
  item.count++;limits.set(key,item);
  if(item.count>60)return res.sendStatus(429);
  next();
}
const limits=new Map();
setInterval(()=>{const now=Date.now();for(const [k,v] of limits)if(v.until<=now)limits.delete(k);},60000).unref();
function cors(req,res,next){
  const origin=req.get('origin');
  if(!origin||!tools.some(t=>t.target?.origin===origin))return res.sendStatus(403);
  res.set({'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'});
  if(req.method==='OPTIONS')return res.sendStatus(204);
  next();
}
app.get('/api/tools',(_req,res)=>res.json(tools.map(({id,name,description,target})=>({id,name,description,url:target?.toString()||null}))));
app.post('/api/sso/authorize',limit,async(req,res)=>{
  if(!ssoConfigured)return res.sendStatus(503);
  try{
    if(req.get('origin')!==portal.origin)return res.sendStatus(403);
    const header=req.get('authorization')||'';
    if(!header.startsWith('Bearer '))return res.sendStatus(401);
    const identity=await auth.verifyIdToken(header.slice(7),true);
    if(!identity.email_verified)return res.sendStatus(403);
    const {tool,challenge,state}=req.body||{};
    const target=tools.find(t=>t.id===tool)?.target;
    if(!target||!validOpaque(challenge)||!validOpaque(state))return res.sendStatus(400);
    const code=opaque();
    await codes.doc(digest(code)).create({uid:identity.uid,tool,challenge,state,expiresAt:Timestamp.fromMillis(Date.now()+60000)});
    res.json({redirect:callbackUrl(target,code,state)});
  }catch{res.sendStatus(401);}
});
app.options('/api/sso/exchange',cors);
app.post('/api/sso/exchange',cors,limit,async(req,res)=>{
  if(!ssoConfigured)return res.sendStatus(503);
  try{
    const {tool,code,verifier,state}=req.body||{};
    const target=tools.find(t=>t.id===tool)?.target;
    if(!target||req.get('origin')!==target.origin||![code,verifier,state].every(validOpaque))return res.sendStatus(400);
    const ref=codes.doc(digest(code));
    const uid=await ref.firestore.runTransaction(async tx=>{
      const snap=await tx.get(ref);const data=snap.data();
      if(!data||data.tool!==tool||data.state!==state||data.expiresAt.toMillis()<=Date.now()||!matchesChallenge(verifier,data.challenge))throw Error('invalid');
      tx.delete(ref);return data.uid;
    });
    const user=await auth.getUser(uid);
    if(user.disabled||!user.emailVerified)return res.sendStatus(403);
    const customToken=await auth.createCustomToken(uid);
    res.json({customToken});
  }catch{res.sendStatus(401);}
});
installToolsApi(app,{db:getFirestore(admin,process.env.TOOLS_DATABASE_ID||databaseId),auth,origin:portal.origin,limit});
app.get('/p/:code',(req,res)=>{if(!/^[A-F0-9]{12}$/.test(req.params.code))return res.sendStatus(404);res.sendFile(resolve(dirname(fileURLToPath(import.meta.url)),'dist/index.html'));});
app.use(express.static(resolve(dirname(fileURLToPath(import.meta.url)),'dist')));
app.listen(Number(process.env.PORT||8080),'0.0.0.0');
