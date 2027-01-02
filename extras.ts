import {rasta} from './rasta'
import {zh,dishes} from './zh'
import type {meals} from './meals'
type Meal=typeof meals[number]
const categories:[string,string,number[]][]=[
 ['Caribbean','加勒比海菜',[78,83]],
 ['Japanese','日式',[0,2,10,16,24,27,30,35,66,48,49,50,51]],
 ['Hong Kong','港式',[6,13,15,56,57,58,59]],
 ['Dongbei','東北菜',[52,53,54,55]],
 ['Chinese','中式',[3,8,11,12,19,21,28,36,37,41,43,45,6,13,15,52,53,54,55,56,57,58,59]],
 ['Finnish','芬蘭菜',[18,60,61,62,63]],
 ['Dutch','荷蘭菜',[39,44,75,77]],
 ['Italian','意式',[14,20,25,34,40,38,64]],
 ['Indian','印度菜',[9,22,46]],
 ['Indonesian','印尼風味',[17,32,47]],
 ['Mediterranean','地中海風味',[1,5,7,23,29,31,33,42]],
 ['Tex-Mex','墨西哥風味',[71,79,81]],
 ['Asian fusion','亞洲融合菜',[4,26]]
]
export const cuisines=categories.map(([en,cn,ids])=>({name:zh?cn:en,ids,search:en+' '+cn}))
export const lazy:Record<number,string[]>={
 0:['Use diced chicken and frozen broccoli with cooked rice. Mix glaze while the chicken browns.','用雞肉粒、冷凍西蘭花和熟飯。煎雞時拌醬。'],
 8:['Use pre-cut pork strips, trimmed green beans and ready rice. Mix the sauce in one cup.','買豬肉絲、已去頭尾的四季豆和熟飯。用杯拌好醬汁。'],
 19:['Use bagged shredded cabbage, minced garlic and ready rice. Brown the mince and stir everything together.','用袋裝椰菜絲、蒜蓉和熟飯。炒熟免治牛肉再拌勻。'],
 57:['Use boneless thighs and ready rice. Start the sauce while you rinse the greens.','用去骨雞髀和熟飯，煮汁時洗菜。'],
 7:['Use frozen diced onion and garlic. Simmer the tins together and crack the eggs straight on top.','用急凍洋葱粒和蒜蓉。罐頭材料同煮，直接在上面打蛋。'],
 10:['Use ready rice. Slice cucumber with kitchen scissors or eat it on the side. Mix in your serving bowl.','用即食飯，青瓜用廚剪剪片或直接伴吃。在飯碗拌勻。'],
 13:['Use cooked rice. Cut each tomato into six wedges and beat the eggs in the bowl you will eat from.','用熟飯，番茄切六瓣，用飯碗打蛋，少洗一隻碗。'],
 20:['Use cherry tomatoes whole and tear parsley by hand. Drain both tins and mix in the serving bowl. No cooking.','用原粒車厘茄，手撕番茜。兩罐食材瀝乾，用餐碗拌勻，免開火。'],
 31:['Use washed spinach and ready-minced garlic. Everything cooks in one lidded pan.','使用已洗菠菜和現成蒜蓉，一個有蓋平底鑊便夠。'],
 34:['Use ready-minced garlic. Drain the pasta and warm the sauce in the same pot before returning the pasta.','用現成蒜蓉。意粉瀝乾後用同一鍋煮汁，再放回意粉。']
}
for(const id of [64,66,68,69,70])lazy[id]=['Prepare directly in the serving dish to save washing up.','直接用餐碟準備，減少清洗。']
lazy[82]=['Blend the dip first, then slice the cucumber while it chills.','先打好蘸醬，冷藏時才切青瓜。']
lazy[65]=['Use a shallow air-fryer-safe dish for the apple topping. Keep the kwark out of the air fryer.','用氣炸鍋適用的淺盤做蘋果燕麥配料。低脂凝乳不用加熱。']
export const creamiIds=[72,73,74,75,76,77]
const freezes:[number[],string,string][]=[
 [[83],'Cool promptly. Refrigerate up to 2 days or freeze in 100 ml portions for up to 3 months.','快速冷卻，冷藏最多2天，或每100毫升分裝冷凍最多3個月。'],
 [[78],'Freeze in portions. '+rasta(4,false).reheat,'分份冷凍。'+rasta(4,true).reheat],
 [creamiIds,'Freeze level for at least 24 hours.','放平冷凍至少 24 小時。'],
 [[48,49,50,51],'Freeze the cooked broth, vegetables and protein only. Keep the udon and spring onion separate.','只冷凍煮好的湯底、蔬菜和肉或豆腐。烏冬和葱分開存放。'],
 [[3,21,24,25,32,34,37,52,53],'Freeze the cooked sauce or soup with the protein. Cook noodles or pasta fresh when serving.','冷凍煮好的肉和醬汁或湯底，食用時才煮麵。'],
 [[0,8,12,19,36,45,56,57,58],'Freeze the cooked meat and sauce together. Prepare rice and any crisp greens fresh.','熟肉連汁冷凍，食用時另煮飯和新鮮蔬菜。'],
 [[9,22,46],'Freeze the curry or soup before adding any yogurt. Add fresh toppings after reheating.','咖喱或湯在加乳酪前冷凍，翻熱後才加配料。'],
 [[39,62],'Freeze cooked meatballs flat, then bag. Prepare sauce and sides fresh.','熟肉丸平鋪冷凍後入袋，另煮醬汁和配菜。'],
 [[60,63],'Freeze in individual portions. Add 30 ml water per serving when reheating.','分份冷凍，翻熱時每份加 30 毫升水。']
]
export const freeze=(id:number)=>freezes.find(([ids])=>ids.includes(id))?.[zh?2:1]
const t=(en:string,cn:string)=>zh?cn:en
export function notes(id:number){
 if(id===81)return '<p>'+t('Try Cathedral City Mature Cheddar at Jumbo. The cart estimates regular cheddar, which tastes milder. Avoid processed slices. If the cooled cheese bends, crisp it a little longer before crushing.','可選 Jumbo 的 Cathedral City Mature Cheddar。購物車按味道較淡的普通車打芝士估價。避免加工芝士片。放涼後若仍可屈曲，再煎脆一點才壓粉。')+'</p>'
 if(id===79)return '<p>'+t('Look for edelgistvlokken at AH or Jumbo. Use mild paprika for sweetness and colour. Smoked paprika will overpower the cheese.','可在 AH 或 Jumbo 找到營養酵母片（edelgistvlokken）。用甜紅椒粉提甜和增色，煙燻紅椒粉會蓋過芝士味。')+'</p>'
 if(id===83)return '<p>'+freeze(id)+'</p>'
 if(id===78)return '<h3>'+t('Meal prep & reheating','備餐及翻熱')+'</h3><p>'+freeze(id)+'</p>'
 if(creamiIds.includes(id))return '<h3>Ninja CREAMi</h3><p>'+t('10 minutes active + 24 hours freezing. Two servings make one small batch for a 473 ml standard or 709 ml Deluxe tub. Use the tub made for your model. Add chunks only after spinning.','動手十分鐘，另加冷凍 24 小時。兩份為一小批，適用於 473 毫升標準杯或 709 毫升 Deluxe 杯。使用對應型號的杯，打好後才加配料。')+'</p>'
 const tip=freeze(id)
 return (lazy[id]?'<h3>'+t('Extremely lazy · ~5 min hands-on','極懶料理 · 動手約五分鐘')+'</h3><p>'+lazy[id][+zh]+'</p>':'')+
 (tip?'<h3>'+t('Freezer friendly','適合冷凍')+'</h3><p>'+tip+t(' Cool in shallow containers within one hour and freeze at −18°C. Thaw in the fridge. Reheat once to 75°C.',' 一小時內分裝淺盒放涼，放入 −18°C 冰格。冷藏解凍，翻熱一次至 75°C。')+'</p>':'')
}
export function extraSteps(m:Meal,n:number,zh:boolean){
 const t=(en:string,cn:string)=>zh?cn:en
 const id=m.id,g=m.ingredients,finish=zh?dishes[id][1]:m.finish
 if(id===78||id===83)return rasta(n,zh,id===83).steps
 if(m.flags.includes('K')){
  const [mix,serve]=finish.split('~')
  const tubs=Math.ceil(n/2)
  // Keep the freeze and resume steps at their existing indices for saved batches.
  const gum=Number((Number(g.xanthan)*n/2).toFixed(2))
  const steps=[mix+t(` With the food processor running, slowly sprinkle ${gum} g xanthan gum into the moving base. Blend for 20 seconds until smooth and lump-free.`,`開動食物處理器，邊攪拌邊慢慢撒入 ${gum} 克黃原膠。攪打二十秒至順滑無結塊。`),
   t(`${tubs===1?'Pour the smooth base into one Creami tub':'Divide the smooth base between '+tubs+' Creami tubs'}. Stay below MAX FILL. Leave space for the chunks. Fit lids and freeze upright on a level shelf for at least 24 hours.`,`將幼滑基底分入 ${tubs} 個適用的 Creami 杯，低於 MAX FILL 線，預留配料空間。蓋好放平直立冷凍至少 24 小時。`),
   t('Check the frozen surface is flat. If tilted or uneven, thaw in the fridge, stir and refreeze level for 24 hours before spinning.','確認冰面平坦。若傾斜或凹凸不平，放雪櫃冷藏解凍，攪勻再放平冷凍 24 小時才打。'),
   t('Remove the storage lid and assemble the tub, outer bowl and paddle per your manual. On Deluxe, choose FULL. Run LITE ICE CREAM. If powdery, RE-SPIN once before adding chunks.','取下儲存蓋，按說明書裝好杯、外碗及攪拌刀。選 LITE ICE CREAM（Deluxe 選 FULL）。如呈粉狀，加配料前先 RE-SPIN 一次。')]
  if(serve.includes('MIX-IN'))steps.push(t('Make a 4 cm wide hole in the centre all the way to the bottom. Put the chocolate or nuts in this hole in the next step.','在中心挖一個約 4 厘米闊、深至杯底的洞。下一步將朱古力或果仁放入洞內。'))
  steps.push(serve)
  return steps
 }
 const s:string[]=[]
 if(g.rice&&id!==60)s.push(t('Start with cooked rice or allow 15–30 minutes extra. Rinse the dry rice and follow the rice cooker markings.','使用熟飯或另預留十五至三十分鐘。生米洗淨後按電飯煲刻度加水。'))
 if(g.udon){
  s.push(t('Slice the onion, mushrooms, cabbage and any carrot thinly. Simmer them in a pot with the soy, honey and '+180*n+' ml water for 6 minutes.','洋葱、蘑菇、紹菜和配方中的甘筍切薄片，加豉油、蜜糖和 '+180*n+' 毫升水煮六分鐘。'))
  s.push(finish)
  s.push(t('Stop here to freeze. For serving, cook '+70*n+' g dry udon separately as directed, or use '+180*n+' g ready-cooked udon. Add to the steaming broth for the last minute, then top with sliced spring onion.','如要冷凍，在這裏停下。食用前按包裝另煮 '+70*n+' 克乾烏冬，或用 '+180*n+' 克熟烏冬，最後一分鐘才放入熱湯，撒葱花。'))
 }else{
  const ml=({52:220,53:300,55:160,57:120,60:125,61:250,63:450} as Record<number,number>)[id]
  s.push(...finish.replace('WATER',n*ml+(zh?' 毫升':' ml')).split('~'))
 }
 return s
}
export function pantry(m:Meal,n:number){
 const g=m.ingredients,id=m.id
 if(id===82)return '<div class="line"><span>'+t('Fine salt','幼鹽')+'</span><strong>'+n*0.375+' g ≈ '+n/16+t(' tsp',' 茶匙')+'</strong></div>'
 if(id===78||id===83)return rasta(n,zh,id===83).pantry
 if(m.flags.includes('N')||m.flags.includes('K')||id===65||id===66||id===71)return ""
 const noSalt=g.cottage||g.soy||g.ham||g.tuna||g.sour
 const salt=noSalt?0:(g.can||g.beans||id>=64?1:2)*n
 const pepper=([15,23].includes(id)?6:2)*n
 const oil=(id>=64||[56,57,59,63].includes(id)?0:[1,54,39].includes(id)?1.5:1)*n
 const fluid=[3,4,8,11,14,16,17,19,27,28,31,36,40,43,47,54,58,59,62].includes(id)
 const measure=(v:number)=>Number(v.toFixed(3))
 const line=(label:string,value:string)=>'<div class="line"><span>'+label+'</span><strong>'+value+'</strong></div>'
 const tsp=t(' tsp',' 茶匙'),turns=t(' turns',' 圈')
 return '<h3>'+t('Pantry amounts · '+n+' servings','調味份量 · '+n+' 人份')+'</h3>'+
 line(t('Fine salt','幼鹽'),salt?measure(salt/16)+tsp+' ≈ '+salt+turns:t('0 · no added salt','0 · 不用加鹽'))+
 line(t('Black pepper','黑胡椒'),measure(pepper/32)+tsp+' ≈ '+pepper+turns)+
 (oil?line(t('Cooking oil','食油'),oil*5+' ml · '+oil+tsp):'')+
 (fluid?line(t('Water for sauce','醬汁用水'),(id===62?40:15)*n+' ml'):'')+
 '<p>'+t('Total for the whole recipe. Divide oil between cooking steps. Stir seasoning in before serving. Grinder output varies, so use the spoon measure when possible.','以上為全份用量。食油分次使用，上桌前拌入調味料。研磨器出量不一，建議以量匙為準。')+'</p>'
}
export function workflow(m:Meal,n:number){
 const g=m.ingredients,id=m.id
 if(id===78||id===83)return rasta(n,zh,id===83).prep
 if(id>=64)return ''
 const tips:string[]=[]
 if(g.rice&&id!==60&&id!==56) tips.push(t('Start the rice cooker first or use cooked rice. Make the topping while the rice cooks.','先用電飯煲煮飯或用熟飯。煮飯時同步做配菜。'))
 if(g.potato&&id<48&&id!==44&&id!==39)tips.push(t('Start the wedges first. Cook the protein in a pan during the last 10 minutes.','先氣炸薯角，最後十分鐘用平底鑊煮肉或魚。'))
 if(id===39)tips.push(t('Run one air-fryer basket for meatballs. Boil potato chunks 15 minutes instead of air-frying wedges.','氣炸鍋只做肉丸，同時薯仔切塊烚十五分鐘，不用氣炸。'))
 if(g.noodle||g.pasta||g.mac||g.vermicelli)tips.push(t('Heat noodle water first. Prep the sauce while it heats and time the noodles to finish with the sauce.','先煲水，等水滾時準備醬汁，按包裝時間倒推下麵時間，與醬汁同時完成。'))
 if(id===59)tips.push(t('Pulse mushrooms and ginger first, then pulse cold diced pork in the food processor to mince. Wash all parts after raw meat.','攪拌機先切碎蘑菇和薑，再用點動模式攪碎冷豬肉粒。接觸生肉後徹底清洗。'))
 else if(g.cabbage||g.white||g.onion&&g.carrot||id===62)tips.push(t('Use the food processor to shred or pulse the vegetables before cooking. Keep ingredients with different cooking times separate.','用食物處理器切絲或點動切碎蔬菜，煮食時間不同的材料分開放。'))
 if(g.udon)tips.push(t('Use a pot for the broth and a pan for the protein at the same time. Skip noodles entirely on freezer prep day.','湯鍋煮湯同時用平底鑊煎主料。冷凍備餐當天不用煮烏冬。'))
 if(id===56)tips.push(t('Marinate first. Start rice during the marinade and blanch the greens while the pork rests.','先醃肉，醃肉時開始煮飯，肉靜置時烚菜。'))
 if(id===62)tips.push(t('Boil potatoes while the meatballs air-fry. Add peas to the same pot for the pack cooking time.','氣炸肉丸時同步烚薯仔，按青豆包裝時間加入同一鍋煮。'))
 if(id===44||g.egg&&g.beans)tips.push(t('Use one pot and mix the remaining ingredients while it cooks.','只用一個鍋，等候時準備其餘材料。'))
 if(!tips.length)tips.push(g.tuna?t('Mix in the serving bowl. Drain tins directly over the sink.','直接用餐碗拌勻，罐頭在水槽上瀝乾。'):t('Use one pan. Cut vegetables first and meat last on a separate board. Measure seasonings while the pan heats.','只用一個鍋。先切菜，最後另用生肉砧板切肉。熱鑊時量好調味料。'))
 if(n>3)tips.push(t('Use a large pot or cook in batches. Allow extra time.','大份量請用大鍋或分批煮，預留額外時間。'))
 return '<h3>'+t('Fastest order','省時順序')+'</h3><p>'+tips.join(' ')+'</p>'
}
