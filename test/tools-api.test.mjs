import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPokerAction, publicRoom } from '../tools-api.mjs';
function setup(){
  const a={id:'a',name:'Alice',avatar:'smile',uid:'private-uid',tokenHash:'secret-hash'};
  const b={id:'b',name:'Bob',avatar:'user',uid:null,tokenHash:'secret-hash-2'};
  return {a,b,room:{code:'123456789ABC',hostId:'a',members:[a,b],votes:[],round:1,revision:1,revealed:false,mode:'fibonacci',storyTitle:'Story',history:[]}};
}
test('only own vote is visible before reveal; identity and token hashes are private',()=>{
  const {a,b,room}=setup();
  applyPokerAction(room,a,{action:'vote',value:5,round:1});
  applyPokerAction(room,b,{action:'vote',value:8,round:1});
  assert.deepEqual(publicRoom(room,a).votes,[{userId:'a',value:5},{userId:'b',value:null}]);
  assert.equal(publicRoom(room,b).votes[0].value,null);
  assert.doesNotMatch(JSON.stringify(publicRoom(room,a)),/secret-hash|private-uid/);
  applyPokerAction(room,a,{action:'reveal',round:1});
  assert.equal(publicRoom(room,b).votes[0].value,5);
});
test('participants cannot control the round or submit invalid cards',()=>{
  const {a,b,room}=setup();
  for(const action of ['reveal','reset','mode','archive','story','timer'])
    assert.throws(()=>applyPokerAction(room,b,{action,round:1}),e=>e.status===403);
  assert.throws(()=>applyPokerAction(room,a,{action:'vote',value:999,round:1}),e=>e.status===400);
  applyPokerAction(room,a,{action:'reset',round:1});
  assert.throws(()=>applyPokerAction(room,b,{action:'vote',value:5,round:1}),e=>e.status===409);
});
test('archive requires revealed votes, validated estimate and unique round',()=>{
  const {a,b,room}=setup();
  applyPokerAction(room,a,{action:'vote',value:5,round:1});
  applyPokerAction(room,b,{action:'vote',value:8,round:1});
  assert.throws(()=>applyPokerAction(room,a,{action:'archive',value:8,round:1}));
  applyPokerAction(room,a,{action:'reveal',round:1});
  applyPokerAction(room,a,{action:'archive',value:8,round:1});
  assert.equal(room.history[0].estimate,'8 pts');
  assert.throws(()=>applyPokerAction(room,a,{action:'archive',value:5,round:1}),e=>e.status===409);
});
test('leave removes votes and transfers facilitation; timer is host-controlled',()=>{
  const {a,b,room}=setup();
  applyPokerAction(room,a,{action:'timer',value:60,round:1});
  applyPokerAction(room,a,{action:'timer',value:'toggle',round:1});
  assert.ok(publicRoom(room,b).timer.endsAt>Date.now());
  applyPokerAction(room,a,{action:'vote',value:5,round:1});
  applyPokerAction(room,a,{action:'leave'});
  assert.equal(room.hostId,'b');
  assert.equal(room.members.length,1);
  assert.equal(room.votes.length,0);
});
