// The source recipe is a four-portion batch. Keep the two doses of oil and jerk distinct.
export function rasta(n:number,zh:boolean){
 const t=(en:string,cn:string)=>zh?cn:en
 const q=(amount:number)=>Number((amount*n/4).toFixed(3))
 const tsp=(amount:number)=>q(amount)+t(' tsp',' 茶匙')
 const tbsp=(amount:number)=>q(amount)+t(' tbsp',' 湯匙')
 const ml=(amount:number)=>q(amount)+' ml'
 const grams=(amount:number)=>q(amount)+' g'
 const jerk=tbsp(1)
 const water=ml(700)+'–'+ml(750)
 const equipment=t('5 L IKEA HEMKOMST pot with lid, air fryer, food processor and kettle. Allow 5 minutes for prep and about 22 minutes for cooking.','5 公升 IKEA HEMKOMST 連蓋鍋、氣炸鍋、食物處理器及電熱水壺。準備約五分鐘，烹煮約二十二分鐘。')
 const extra=n>4?t(' Split into batches of up to four servings for the 5 L pot. Divide all amounts accordingly.',' 每鍋最多做四份，按比例分批煮。'):''
 const prep='<h3>'+t('Equipment & timing','用具及時間')+'</h3><p>'+equipment+extra+'</p>'
 const pantry='<h3>'+t('Pantry & swaps','調味及替代選擇')+'</h3><p>'+t(
  `Marinade: ${tsp(1)} black pepper (about ${8*n} grinder turns) and ${tsp(.5)} salt. Instead of salt, use ${q(.5)} crumbled chicken stock cube or ${tbsp(1)} soy sauce. Reduce salt if the jerk blend is salty.`,
  `醃雞用黑胡椒 ${tsp(1)}（約磨 ${8*n} 圈）及鹽 ${tsp(.5)}。可用 ${q(.5)} 粒雞湯粒碎或豉油 ${tbsp(1)} 代替鹽。香料粉已有鹽可減鹽。`)+
  '</p><p>'+t(`Use ${water} hot water. Fusilli or rigatoni also work. For a hotter sauce increase chilli flakes to ${tsp(1)}, or use cayenne to taste. Optional garlic powder and onion powder, ${tsp(1)} each.`,
  `熱水 ${water}。可改用螺絲粉或粗管麵。嗜辣可加至 ${tsp(1)} 辣椒碎，或酌加卡宴辣椒粉。可另加蒜粉和洋葱粉各 ${tsp(1)}。`)+
  '</p><p>'+t(`For a looser finish use ${grams(100)} light cream cheese plus ${ml(100)} cooking cream instead. Substitute ${ml(15)} bottled lemon juice for lime. Shopping uses the main ingredients only. Check Albert Heijn for jerk seasoning. Its pack size and price are estimates.`,
  `較稀身可改用低脂忌廉芝士 ${grams(100)} 加煮食忌廉 ${ml(100)}。可用樽裝檸檬汁 ${ml(15)} 代替青檸。購物清單只計基本配方。牙買加香料粉可在 Albert Heijn 找，包裝及價錢為估算。`)+'</p>'
 const steps=[
 t(`Fill the kettle with about ${ml(800)} (respect its minimum and maximum). Peel and halve ${q(1)} large onion and peel ${q(3)} garlic cloves. Deseed and quarter ${q(1)} bell pepper. Wipe ${grams(250)} chestnut mushrooms clean. Pulse the vegetables 5–6 times in the processor until coarsely chopped.`,
 `水壺加約 ${ml(800)} 水，留意水位上下限。大洋葱 ${q(1)} 個去皮切半，蒜頭 ${q(3)} 瓣去皮，甜椒 ${q(1)} 個去籽切四份。抹淨啡蘑菇 ${grams(250)}。蔬菜放入食物處理器點動五至六次，打成粗粒。`),
 t(`Cut ${grams(800)} boneless skinless chicken thighs into 2 cm chunks. Toss in the basket with ${tsp(1)} olive oil, ${jerk} jerk seasoning, ${tsp(1)} black pepper, ${tsp(.5)} salt and a pinch of smoked paprika. Wash hands, knife and board.`,
 `去皮去骨雞髀肉 ${grams(800)} 切成兩厘米粒。在炸籃內拌橄欖油 ${tsp(1)}、牙買加香料粉 ${jerk}、黑胡椒 ${tsp(1)}、鹽 ${tsp(.5)} 和少許煙燻紅椒粉。洗淨雙手、刀和砧板。`),
 t('Air-fry at 200°C for 12–13 minutes, shaking halfway. Cook in batches if crowded. Start the kettle and move on to the pot while the chicken cooks.','200°C 氣炸十二至十三分鐘，中途搖勻。太滿要分批。立即開水壺，同時開始煮醬汁。'),
 t('Warm the empty pot on medium heat (1,000–1,200 W, no boost) for 60–90 seconds.','空鍋用中火（1,000–1,200 W，不用加速）預熱六十至九十秒。'),
 t(`Add ${tbsp(1)} olive oil and all the chopped vegetables. Cook for 4–5 minutes, stirring occasionally. Shake the chicken basket halfway through its timer.`,
 `加橄欖油 ${tbsp(1)} 和全部蔬菜，煮四至五分鐘，間中攪拌。雞肉氣炸至一半時搖勻炸籃。`),
 t(`Add ${grams(30)} tomato paste (about ${tbsp(1.5)}), ${jerk} jerk seasoning, ${tsp(1)} smoked paprika, ${tsp(.5)} dried thyme and ${tsp(.5)} chilli flakes. Add optional powders now. Stir constantly for 2 minutes until brick red. Loosen with a splash of kettle water if it catches.`,
 `加番茄膏 ${grams(30)}（約 ${tbsp(1.5)}）、牙買加香料粉 ${jerk}、煙燻紅椒粉 ${tsp(1)}、乾百里香 ${tsp(.5)}、辣椒碎 ${tsp(.5)}。可同時加蒜粉及洋葱粉。不停炒兩分鐘至磚紅色，黏底時加少許熱水。`),
 t(`Add ${grams(320)} dry penne, ${water} hot water and ${q(1)} chicken stock cube(s). Scrape the base, stir to dissolve and bring to a boil.`,
 `加入乾長通粉 ${grams(320)}、熱水 ${water} 及雞湯粒 ${q(1)} 粒。刮起鍋底，攪至溶化後煮滾。`),
 t('Cover with the vent open. Simmer on medium-low for 10–11 minutes until al dente and glossy. Scrape the bottom with a wooden spoon every 2–3 minutes. When the fryer finishes, check the thickest chicken pieces reach 75°C. Cook longer if needed.',
 '蓋上鍋蓋，打開排氣孔。中小火煮十至十一分鐘至彈牙、醬汁濃滑。每兩至三分鐘用木匙刮底。氣炸完成時檢查最厚雞肉中心達 75°C，未夠熟就繼續氣炸。'),
 t(`Turn the hob off and move the pot off the heat. Stir in ${grams(150)} light cream cheese, ${grams(50)} grated Grana Padano, ${tbsp(1)} sweet chilli sauce and the juice of ${q(.5)} lime until smooth.`,
 `熄火移鍋。加入低脂忌廉芝士 ${grams(150)}、刨碎的格拉娜帕達諾芝士 ${grams(50)}、甜辣醬 ${tbsp(1)} 及 ${q(.5)} 個青檸的汁，拌至順滑。`),
 t(`Fold in the cooked chicken, leaving pooled fat behind. Divide into ${n} shallow containers. Soak the warm pot in hot soapy water. Refrigerate promptly and freeze extra portions.`,
 `加入熟雞肉，留下炸籃底的油，拌勻分裝至 ${n} 個淺盒。用熱水加洗潔精浸鍋。盡快冷藏，多出的份量冷凍。`)
 ]
 const reheat=t('Per chilled portion, add 1 tsp water and microwave for 2–3 minutes, stirring halfway. Check it is steaming hot throughout (75°C) before serving.','每份冷藏意粉加一茶匙水，微波翻熱兩至三分鐘，中途攪勻。確保中心熱透至 75°C 才享用。')
 return {prep,pantry,steps,reheat}
}
