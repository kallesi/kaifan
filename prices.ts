export type Pack=[number,number,string,string?,string?,string?]
export type Prices=Record<string,[string,string,number,string,Pack,Pack,Pack,Pack,Pack]>
type Feed={n:string,d:{n:string,l:string,s:string,p:number}[]}[]
export const stores=['Best mix','ALDI','Lidl','Jumbo','Dirk','Albert Heijn']
export const storeIds=[1,2,3,4,5] as const
export function getPack(row:Prices[string],store:number):Pack {
 return row[store+3] as Pack
}
export async function refreshPrices(prices:Prices){
 const r=await fetch('https://raw.githubusercontent.com/supermarkt/checkjebon/main/data/supermarkets.json',{signal:AbortSignal.timeout(25000)})
 if(!r.ok)throw Error('Feed unavailable')
 const feed:Feed=await r.json()
 let count=0
 for(const [index,name] of ['lidl','jumbo','dirk','ah'].entries()){
  const offers=new Map(feed.find(x=>x.n===name)?.d.map(item=>[item.l,item]))
  for(const row of Object.values(prices)){
   const pack=getPack(row,index+2)
   const item=pack[3]&&offers.get(pack[3])
   if(item&&item.s===pack[4]&&item.n===pack[2]&&Number.isFinite(item.p)&&item.p>0){
    pack[1]=item.p
    count++
   }
  }
 }
 if(!count)throw Error('No matching packs')
 return count
}
