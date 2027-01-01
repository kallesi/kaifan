import {readFileSync,writeFileSync} from 'node:fs'
import {refreshPrices,type Prices} from './prices.ts'
const file='prices.json'
const prices:Prices=JSON.parse(readFileSync(file,'utf8'))
function update(item:any,category:string){
 if(!item||typeof item!=='object')return
 if(item.currentPrice?.priceValue>0&&item.objectID){
  for(const row of Object.values(prices)){
   const a=row[4]
   if(a[5]===category&&a[3]===item.objectID&&a[4]===item.salesUnit&&a[2]===item.name)a[1]=item.currentPrice.priceValue
  }
  return
 }
 for(const v of Object.values(item))update(v,category)
}
async function refresh(){
 for(const category of new Set(Object.values(prices).map(x=>x[4][5]))){
  if(!category)continue
  const page=await fetch('https://www.aldi.nl/producten/'+category.replace('_','/')+'.html')
  const json=(await page.text()).match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)
  if(json)update(JSON.parse(json[1]),category)
  else console.warn('Using snapshot for',category)
 }
 console.log('Checkjebon matches',await refreshPrices(prices))
 writeFileSync(file,JSON.stringify(prices,null,2))
}
refresh()
