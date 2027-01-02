import assert from 'node:assert/strict'
import {meals} from './meals.ts'
import {picture} from './art.ts'
import prices from './prices.json' with {type:'json'}
globalThis.localStorage={}
const {foods,dishes}=await import('./zh.ts')

assert.equal(meals.length,dishes.length)
for(const m of meals){
  if(m.flags.includes('K'))assert.equal(m.ingredients.xanthan,'0.4',m.name)
  const text=m.finish.toLowerCase()
  for(const [key,amount] of Object.entries(m.ingredients)){
    const row=prices[key]
    assert.ok(row&&+amount>0,m.name+' quantity or missing grocery '+key)
    assert.ok(foods[row[0]],'Missing translation for '+key)
    assert.ok(!picture(key).includes('undefined'),'Missing illustration for '+key)
    assert.ok(row[7],key)
    for(const pack of row.slice(4,8).filter(Boolean))assert.ok(pack[0]>0&&pack[1]>0,'Missing pack for '+key)
  }
  for(const [term,key] of Object.entries({
    'grana padano':'grana','parsley':'parsley','spring onion':'scallion','sesame':'sesame',
    'coriander':'cilantro','peanuts':'nuts','peanut butter':'peanut','red onion':'redonion',
    'lemon juice':'juice','chilli flakes':'flakes','macaroni':'mac','celery':'celery',
    'wholegrain bread':'wholebread','dill':'dill','capers':'capers','lettuce':'lettuce',
    'kidney beans':'kidney','measured butter':'butter','redcurrants':'berries'
  })){
    if(text.includes(term))assert.ok(m.ingredients[key],m.name+' missing '+term)
  }
}
for(const id of [25,40]){
  assert.equal(meals[id].ingredients.grana,'20')
  assert.match(dishes[id][1],/芝士/)
}
assert.equal(meals[31].ingredients.wholebread,'80')
console.log('Checked',meals.length,'recipes and their grocery listings')

const {rasta}=await import('./rasta.ts')
const {cues,reminder,taskName}=await import('./timerTasks.ts')
const sauce=rasta(6,false,true),pasta=rasta(2,false)
assert.equal(+meals[83].ingredients.roasted*3,370)
assert.equal(Math.ceil(370/prices.roasted[7][0]),2)
assert.equal(+meals[78].ingredients.thigh,300)
assert.equal(+meals[78].ingredients.penne,250)
assert.match(pasta.pantry,/200 ml/)
assert.match(sauce.prep,/550 ml/)
assert.deepEqual(cues(reminder(78,pasta.steps[2]),480,78,pasta.steps[2]),[{at:240,task:'flip'}])
assert.deepEqual(cues(reminder(83,sauce.steps[2]),300,83,sauce.steps[2]),[{at:150,task:'stir'}])
assert.deepEqual(cues('twice',720,69,''),[{at:240,task:'shake'},{at:480,task:'shake'}])
assert.deepEqual(cues('flip',720,56,'Air-fry'),[{at:360,task:'flip'},{at:600,task:'glaze'}])
assert.equal(taskName(51,2,'','',420,false),'Pan-fry tofu')
assert.equal(taskName(78,3,'','',480,true),'煎雞髀肉')
