export type Prompt='flip'|'shake'|'stir'|'check'|'glaze'|'ham'
export type Cue={at:number,task:Prompt}
export type Reminder='none'|'twice'|'flip'|'shake'|'stir'|'check'
export const promptLabels:Record<Prompt,[string,string]>={
 flip:['Flip','反面'],shake:['Shake the basket','搖勻炸籃'],stir:['Stir now','現在攪拌'],
 check:['Check the food','檢查熟度'],glaze:['Brush on the reserved glaze','掃上預留的醬汁'],ham:['Add the diced ham','加入火腿粒']
}
const options:Record<Reminder,[string,string]>={
 none:['No reminder','不提醒'],flip:['Flip halfway','中途反面'],shake:['Shake halfway','中途搖勻'],
 twice:['Shake twice','搖勻兩次'],stir:['Stir halfway','中途攪拌'],check:['Check halfway','中途檢查']
}
export function reminderSelect(mode:Reminder,zh:boolean){
 return Object.entries(options).map(([v,names])=>`<option value="${v}" ${mode===v?'selected':''}>${names[+zh]}</option>`).join('')
}
export function cues(mode:Reminder,seconds:number,id:number,en:string):Cue[]{
 const steps:Cue[]=[]
 if(mode==='twice'){
  for(const factor of [1/3,2/3])steps.push({at:Math.round(seconds*factor),task:'shake'})
 }else if(mode!=='none')steps.push({at:Math.round(seconds/2),task:mode})
 if(id===56&&/air-fry/i.test(en)&&seconds>120)steps.push({at:seconds-120,task:'glaze'})
 if(id===63&&/partly covered/i.test(en)&&seconds>300)steps.push({at:seconds-300,task:'ham'})
 return steps.sort((a,b)=>a.at-b.at)
}
export function reminder(id:number,en:string):Reminder{
 if(/shaking twice/i.test(en))return 'twice'
 if(/shak\w* halfway/i.test(en))return 'shake'
 if(/stir\w* halfway/i.test(en))return 'stir'
 if(/(?:turn|flip)\w* halfway|turning until golden/i.test(en)||id===80&&/Air-fry/.test(en))return 'flip'
 return 'none'
}
// Keys are recipe, cooking step and (when there are alternatives) preset index.
const named:Record<string,[string,string]>={
 '0.4':['Glaze chicken','雞肉收汁'],'1.3':['Soften garlic in butter','牛油炒蒜'],
 '3.3':['Fry carrot with beef','甘筍炒牛肉'],'6.4':['Fry carrot','炒甘筍'],
 '7.1':['Soften onion','炒洋葱'],'7.1.1':['Simmer beans & tomatoes','煮白豆番茄'],
 '9.3':['Toast curry powder','炒香咖喱粉'],'9.3.1':['Simmer lentil curry','煮扁豆咖喱'],
 '11.4':['Fry ginger','炒香薑蓉'],'12.3':['Stir-fry cabbage','炒椰菜'],'13.2':['Cook tomatoes','煮番茄'],
 '15.3':['Fry peppers & onion','炒甜椒洋葱'],'19.3':['Cook beef & cabbage','炒牛肉椰菜'],
 '21.3':['Fry carrot & ginger','炒甘筍薑蓉'],'22.2':['Toast curry powder','炒香咖喱粉'],
 '22.2.1':['Simmer chickpeas','煮鷹嘴豆'],'23.4':['Finish lemon chicken','拌檸檬雞'],
 '24.3':['Brown mushrooms','煎蘑菇'],'24.3.1':['Simmer chicken soup','煮雞湯'],
 '25.3':['Cook carrot & onion','炒甘筍洋葱'],'25.3.1':['Reduce ragù','肉醬收汁'],
 '26.3':['Coat prawns in sambal','參巴醬炒蝦'],'28.3':['Simmer onions','煮洋葱'],
 '30.4':['Reduce soy glaze','蜜糖豉油收汁'],'31.1':['Soften garlic','炒蒜蓉'],'31.1.1':['Toast bread','烘麵包'],
 '32.4':['Fry sambal with beef','參巴醬炒牛肉'],'34.2':['Soften garlic','炒蒜蓉'],'34.2.1':['Simmer tomatoes','煮番茄'],
 '35.3':['Sear mushrooms','煎蘑菇'],'36.3':['Fry cabbage','炒椰菜'],'37.3':['Fry peppers','炒甜椒'],
 '38.2':['Simmer tomatoes & beans','煮番茄白豆'],'43.3':['Brown mushrooms','煎蘑菇'],'45.4':['Toast sesame','炒香芝麻'],
 '46.2':['Fry soup vegetables','炒湯料'],'46.2.1':['Simmer lentil soup','煮扁豆湯'],
 '48.2':['Sear beef · per side','煎牛肉 · 每面'],'49.2':['Brown chicken','煎雞肉'],
 '50.2':['Fry pork & ginger','薑炒豬肉'],'51.2':['Pan-fry tofu','煎豆腐'],'51.2.1':['Simmer tofu','煮豆腐'],
 '52.1':['Brown chicken','煎雞肉'],'52.1.1':['Fry mushrooms','炒蘑菇'],'52.2':['Braise chicken','燜雞'],
 '53.1':['Fry pork','炒豬肉'],'53.2':['Simmer cabbage stew','燉酸菜豬肉'],
 '54.1':['Air-fry potatoes','氣炸薯仔'],'54.1.1':['Cook aubergine & potatoes','氣炸茄子薯仔'],'54.2':['Fry peppers','炒甜椒'],
 '55.1':['Sear pork','煎豬肉'],'55.2':['Braise pork & beans','燉豬肉豆角'],'55.2.1':['Reduce broth','收汁'],
 '56.3':['Air-fry char siu','氣炸叉燒'],'56.3.1':['Rest char siu','靜置叉燒'],'56.3.2':['Blanch bok choy','灼白菜'],
 '57.2':['Simmer soy sauce','煮豉油汁'],'57.3':['Simmer chicken','慢煮雞髀肉'],'57.3.1':['Blanch bok choy','灼白菜'],
 '58.2':['Sear beef','煎牛肉'],'58.3':['Fry onion','炒洋葱'],'58.3.1':['Simmer tomato sauce','煮番茄汁'],
 '59.3':['Steam pork patty','蒸肉餅'],'60.1.1':['Cook cabbage & carrot','炒椰菜甘筍'],'60.2':['Simmer cabbage & rice','燜椰菜飯'],
 '61.1':['Soften leek','炒大葱'],'61.1.1':['Simmer potatoes','煮薯仔'],'61.2':['Poach salmon','煮三文魚'],
 '67.1':['Blend chickpea dip','打鷹嘴豆醬'],'69.2':['Cool chickpeas','放涼鷹嘴豆'],'70.1':['Toast bread','烘麵包'],
 '78.1':['Boil penne','煮長通粉'],'78.3':['Sear chicken','煎雞髀肉'],'78.4':['Fry vegetables','炒蔬菜'],'78.6':['Finish pasta','拌炒長通粉'],
 '81.5':['Fry tomato paste','炒香番茄膏'],'83.1':['Fry garlic & chillies','炒香蒜片和辣椒'],
 '83.2':['Toast spices','炒香香料'],'83.3':['Simmer pepper sauce','慢煮紅椒醬']
}
const actions:[RegExp,string,string][]=[
 [/shaking twice/i,'Crisp chickpeas','氣炸鷹嘴豆'],[/shaking halfway/i,'Air-fry wedges','氣炸薯角'],
 [/broccoli florets/i,'Boil broccoli','烚西蘭花'],[/green beans/i,'Boil green beans','烚四季豆'],
 [/boil.*potato|boil in salted water/i,'Boil potatoes','烚薯仔'],[/rest (at least )?\d/i,'Rest meat','靜置肉類'],
 [/pan-fry in the measured oil/i,'Pan-fry chicken','煎雞肉'],[/brown mince/i,'Brown mince','炒肉碎'],
 [/sear in a hot oiled pan/i,'Sear steak','煎牛扒'],[/sear in oil/i,'Sear prawns','煎蝦'],
 [/stir-fry in hot oil/i,'Stir-fry pork','炒豬肉'],[/thin layer of hot oil/i,'Crisp tofu','煎豆腐'],
 [/180°C for another/i,'Toast apple & oats','氣炸蘋果燕麥'],[/chill the dip/i,'Chill onion dip','冷藏香葱醬'],
 [/partly covered/i,'Simmer pea soup','煮豌豆湯'],[/soak breadcrumbs/i,'Soak breadcrumbs','浸麵包糠'],
 [/blanch halved/i,'Blanch bok choy','灼白菜'],[/stand 10 minutes/i,'Marinate pork','醃豬肉'],
 [/let the topping cool/i,'Cool topping','放涼配料'],[/bubbling slows/i,'Crisp cheddar','煎脆車打芝士']
]
const fryer:Record<number,[string,string]>={
 39:['Meatballs','肉丸'],56:['Char siu','叉燒'],62:['Meatballs','肉丸'],64:['Toast bread','烘麵包'],
 65:['Air-fry apples','氣炸蘋果'],71:['Melt cheese','融化芝士'],79:['Crisp tortillas','氣炸薄餅片'],80:['Air-fry potatoes','氣炸薯片']
}
// For free-form instructions choose the sentence containing this preset, not the prep sentence.
export function taskName(id:number,index:number,en:string,cn:string,seconds:number,zh:boolean,choice=0){
 if(id>=48&&id<=51&&index===1)return zh?'煮壽喜燒蔬菜':'Simmer sukiyaki vegetables'
 if(id>=48&&id<=51&&index===3)return zh?'加熱烏冬':'Heat udon'
 const label=named[[id,index,...(choice?[choice]:[])].join('.')]?.[+zh]
 if(label)return label
 const a=en.split(/(?<=\.)\s+/),b=cn.split(/(?<=。)/).filter(Boolean)
 const offset=a.findIndex(s=>new RegExp('\\b'+(seconds%60?seconds:seconds/60)+'(?:[–-]\\d+)? '+(seconds%60?'second':'minute')).test(s))
 const action=a[offset]||en
 const perSide=/per side|each side/i.test(action)
 const side=perSide?(zh?' · 每面':' · per side'):''
 if(/or pan-fry/.test(action))return (seconds===240?(zh?'煎三文魚':'Pan-fry salmon')+side:(zh?'氣炸三文魚':'Air-fry salmon'))
 if(id===64&&/toast in a dry pan/.test(action))return (zh?'烘麵包':'Toast bread')+(seconds===120?side:'')

 const match=actions.find(([pattern])=>pattern.test(action))
 if(match)return match[zh?2:1]+side
 if(/air-fry/i.test(action)&&fryer[id])return fryer[id][+zh]
 const title=zh?(a.length===b.length&&b[offset]||cn).replace(/[。]$/,''):action.split(/ (?:for |about )?(?:\d+(?:[–-]\d+)?|a) (?:minute|second)/)[0].replace(/[.]$/,'')+side
 return title.length>52?title.slice(0,49)+'…':title
}
