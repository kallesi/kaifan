export type Pack=[number,number,string,string?,string?,string?]
export type Prices=Record<string,[string,string,number,string,Pack,Pack]>
type Feed={n:string,d:{n:string,l:string,s:string,p:number}[]}[]
export async function refreshLidl(prices:Prices){
 const r=await fetch('https://raw.githubusercontent.com/supermarkt/checkjebon/main/data/supermarkets.json',{signal:AbortSignal.timeout(25000)})
 if(!r.ok)throw Error('Feed unavailable')
 const feed:Feed=await r.json()
 const offers=new Map(feed.find(x=>x.n==='lidl')?.d.map(item=>[item.l,item]))
 let count=0
 for(const row of Object.values(prices)){
  const pack=row[5]
  const item=pack[3]&&offers.get(pack[3])
  if(item&&item.s===pack[4]&&item.n===pack[2]&&Number.isFinite(item.p)&&item.p>0){
   pack[1]=item.p
   count++
  }
 }
 if(!count)throw Error('No matching packs')
 return count
}
