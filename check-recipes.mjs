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
