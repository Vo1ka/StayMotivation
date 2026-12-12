import test from 'node:test'
import assert from 'node:assert/strict'
import {change,empty,monday,overview} from '../src/features/week/model.ts'

const w=monday(20000)
const first=change(empty(),{type:'create',name:'Зал',area:1,unit:2,target:3},w,12)
const done=change(first,{type:'log',id:12,value:3,note:''},w+6,91)
test('Monday resets the progress and a changed plan preserves prior wins',()=>{
 assert.equal(monday(w+6),w)
 assert.equal(monday(w+7),w+7)
 const edited=change(done,{type:'edit',id:12,name:'Зал',area:1,target:5},w+7,0)
 const prev=overview(edited,w),now=overview(edited,w+7)
 assert.equal(prev.finished,1)
 assert.equal(prev.goals[0].target,3)
 assert.equal(now.goals[0].target,5)
 assert.equal(now.finished,0)
 assert.equal(now.all(now.goals[0]),3)
 assert.equal(now.metrics(0)[1],0)
 assert.equal(now.badges[3][2],true)
 assert.equal(overview(edited,w+21).goals[0].target,5)
})
test('undo recalculates awards and map, ratings stay independent',()=>{
 const rated=change(done,{type:'ratings',ratings:[null,8,null,null,null,null,null]},w+6,0)
 const undo=change(rated,{type:'remove',id:91},w+6,0)
 const model=overview(undo,w)
 assert.equal(model.badges[0][2],false)
 assert.equal(model.badges[3][2],false)
 assert.equal(model.metrics(1)[1],0)
 assert.equal(model.metrics(2)[1],8)
 assert.equal(model.metrics(0)[0],null)
 assert.equal(overview(rated,w).metrics(0)[1],100)
})
test('return award requires a 30-day break on the same goal',()=>{
 for(const gap of [29,30]){
   const again=change(done,{type:'log',id:12,value:1,note:''},w+6+gap,92)
   assert.equal(overview(again,w+35).badges[2][2],gap===30)
 }
})
