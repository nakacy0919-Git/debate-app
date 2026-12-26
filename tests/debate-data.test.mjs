import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AREA, STANCES, buildGuidedPhases, getArgument, normalizeTopic, pickText, shuffle } from '../src/utils/debateData.js';
import { academyQuestions } from '../src/data/academy.js';
import { readRecords, saveRecord } from '../src/utils/localProgress.js';
const assets = new Set(fs.readdirSync('public/images').map(p=>'/images/'+p));
const topics=fs.readdirSync('src/data/topics').filter(p=>p.endsWith('.json')).map(p=>normalizeTopic(JSON.parse(fs.readFileSync('src/data/topics/'+p)),assets));
test('every motion, stance, group and language level has a complete guided debate',()=>{
  assert.equal(topics.length,12);
  for(const topic of topics) for(const stance of STANCES) {
    const groups=new Set(topic.deck.filter(c=>c.stance===stance&&c.group!=='fake').map(c=>c.group));
    assert.ok(groups.size>=2);
    for(const group of groups) for(const difficulty of ['easy','medium','hard']){
      const argument=getArgument(topic,stance,group);
      assert.deepEqual(argument.map(c=>c.type),AREA,topic.id+' '+stance+' '+group);
      const guided=buildGuidedPhases(topic,stance,group,difficulty,3);
      assert.equal(guided.plan.length,3);
      for(const cards of [argument,guided.closing,...guided.plan.flatMap(p=>[p.cx.options,p.reb.options])]){
        for(const c of cards){assert.ok(pickText(c.text,difficulty));assert.ok(pickText(c.textJP,difficulty));}
      }
      for(const options of [guided.closing,...guided.plan.flatMap(p=>[p.cx.options,p.reb.options])]){
        assert.equal(options.filter(c=>c.judgment==='correct').length,1);
        assert.equal(new Set(options.map(c=>c.id)).size,options.length);
      }
      assert.equal(pickText(guided.closing[0].text,difficulty),pickText(argument[3].text,difficulty));
    }
  }
});
test('missing image paths are removed and all retained paths exist',()=>{
  function walk(v){if(!v||typeof v!=='object')return;for(const [k,value] of Object.entries(v)){if(k==='image_url')assert.ok(!value||assets.has(value));else walk(value);}}
  topics.forEach(walk);
});
test('academy questions have bilingual choices and one answer index',()=>{
 for (const q of academyQuestions){assert.equal(q[4].length,q[5].length); assert.ok(q[6]>=0&&q[6]<q[4].length);assert.ok(q[7]&&q[8]);}
});
test('shuffle does not mutate inputs',()=>{const a=[1,2,3];assert.deepEqual(shuffle(a,()=>0),[2,3,1]); assert.deepEqual(a,[1,2,3]);});
test('local records isolate side and game settings and recover corrupt storage',()=>{
 const storage=new Map(); globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const settings={topicId:'homework',stance:'negative',difficulty:'easy',mode:'area',timed:false,rounds:1,images:false};
 assert.equal(saveRecord(settings,120).length,1);
 assert.equal(readRecords('homework','easy','area',false,1,false,'negative')[0].score,120);
 assert.equal(readRecords('homework','easy','area',false,1,false,'affirmative').length,0);
 storage.set('debate-local-records-v1','bad JSON');
 assert.deepEqual(readRecords('homework','easy'),[]);
});
