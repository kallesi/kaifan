import {readFileSync,writeFileSync} from 'node:fs'
import {refreshPrices,type Prices} from './prices.ts'
const file='prices.json'
const prices:Prices=JSON.parse(readFileSync(file,'utf8'))
console.log('Checkjebon matches',await refreshPrices(prices))
writeFileSync(file,JSON.stringify(prices,null,2))
