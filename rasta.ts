// The pepper sauce is a separate batch. Its yield varies with drainage and reduction.
export function rasta(n:number,zh:boolean,sauce=false){
 const t=(en:string,cn:string)=>zh?cn:en
 const scale=n/(sauce?6:2)
 const q=(v:number)=>Number((v*scale).toFixed(3))
 const line=(name:string,amount:string)=>'<div class="line"><span>'+name+'</span><strong>'+amount+'</strong></div>'
 const tsp=t(' tsp',' 茶匙')
 const salt=line(t('Fine salt · start with','幼鹽 · 先用'),q(0.125)+tsp+' ≈ '+q(2)+t(' turns',' 圈'))
 if(sauce)return {
  prep:'<p>'+t(`Makes about ${q(550)} ml. Six servings make the full 550 ml batch. Weigh after draining. Each AH 295 g jar gives 185 g drained. Use a tall pot and stick blender, or cool before using a food processor.`,`約製成 ${q(550)} 毫升。六份為一整批約550毫升。紅椒瀝乾後才稱重，AH每瓶295克瀝乾後有185克。用深鍋及手提攪拌棒，或放涼後才用食物處理器。`)+'</p>',
  pantry:salt,
  steps:[
   t(`Drain and roughly chop the roasted peppers. Slice the garlic and red rawit chillies. Warm ${q(30)} ml of the measured sunflower oil in a deep pot and gently fry the garlic and chillies for 1 minute.`,`烤紅椒瀝乾切塊，蒜頭和指天椒切片。深鍋加熱量好的葵花籽油中的 ${q(30)} 毫升，慢火炒香蒜片和辣椒1分鐘。`),
   t('Stir in both paprikas, cumin, onion powder and allspice. Fry for 20 seconds over low heat, stirring constantly.','加入甜紅椒粉、煙燻紅椒粉、孜然粉、洋葱粉及多香果粉。小火炒20秒，不停攪拌。'),
   t('Add roasted peppers, white wine vinegar, lemon juice, Kikkoman soy sauce, MSG, sugar and breadcrumbs. Simmer gently for 5 minutes, stirring halfway.','加入烤紅椒、白酒醋、檸檬汁、萬字豉油、味精、糖及麵包糠。小火煮5分鐘，中途攪拌。'),
   t(`Take off the heat. Keep the stick blender head submerged and blend until smooth. Slowly drizzle in the remaining ${q(70)} ml oil while blending until glossy orange. For a food processor, cool first and use the feed tube.`,`離火。攪拌棒刀頭保持浸在醬中，打至幼滑。邊打邊慢慢加入餘下的 ${q(70)} 毫升油，至橙色有光澤。用食物處理器須先放涼，再從入料口加油。`),
   t('Taste before adding the measured salt a little at a time. Use 100 ml per pasta serving. Cool leftovers promptly in shallow containers. Chill at 4°C for up to 2 days or freeze in 100 ml portions for up to 3 months.','先試味，逐少加入量好的鹽。每份長通粉用100毫升。剩醬放淺盒快速冷卻，4°C冷藏最多2天，或每100毫升一份冷凍最多3個月。')
  ],reheat:''
 }
 return {
  prep:'<p>'+t(`Have ${q(200)} ml homemade pepper sauce ready. The 20 minutes and grocery estimate cover the pasta only. Boil the kettle while you slice the vegetables.`,`先備好 ${q(200)} 毫升自製紅椒醬。20分鐘及食材估價只計長通粉部分。切菜時用電熱水壺煲水。`)+'</p>',
  pantry:line(t('Homemade Manjaros sauce','自製 Manjaros 紅椒醬'),q(200)+' ml')+line(t('Reserved pasta water','煮麵水'),q(50)+' ml')+line(t('Black pepper','黑胡椒'),q(.5)+tsp+' ≈ '+q(16)+t(' turns',' 圈'))+salt,
  steps:[
   t(`Boil penne until al dente. Adjust the 10 minute timer to the pack time. Start the next step while it cooks. Before draining, save ${q(50)} ml of starchy pasta water.`,`煮長通粉至有嚼勁，按包裝指示調整10分鐘計時器。煮麵時同步做下一步。瀝乾前留起 ${q(50)} 毫升煮麵水。`),
   t(`Slice the red onion, red and green peppers and mushrooms. Mince the garlic. Flatten the chicken thighs to 1.5 cm thick and season with ${q(.5)} tsp peri-peri and the measured salt.`,`紅洋葱、紅椒、青椒和蘑菇切片，蒜頭切蓉。雞髀肉拍至1.5厘米厚，用 ${q(.5)} 茶匙葡式辣椒調味粉及量好的鹽調味。`),
   t('Heat the sunflower oil in a wide pan over medium-high heat. Sear chicken for 8–10 minutes, flipping halfway. Check the centre reaches 75°C, then transfer to a clean board and slice.','大平底鍋中大火燒熱葵花籽油。雞髀肉煎8至10分鐘，中途反面。中心達75°C才移到乾淨砧板切片。'),
   t('Stir-fry the onion, both peppers and mushrooms in the same pan over high heat for 3–4 minutes, stirring halfway.','原鍋大火炒洋葱、紅椒、青椒和蘑菇3至4分鐘，中途翻炒。'),
   t(`Return the chicken and drained penne. Add ${q(200)} ml pepper sauce and gradually stir in up to ${q(50)} ml pasta water. Add the remaining ${q(.5)} tsp peri-peri and the black pepper.`,`雞肉和瀝乾的長通粉回鍋。加入 ${q(200)} 毫升紅椒醬，再逐少拌入最多 ${q(50)} 毫升煮麵水。加入餘下 ${q(.5)} 茶匙辣椒調味粉和黑胡椒。`),
   t('Add butter and minced garlic. Toss over medium heat for 1–2 minutes until glossy, thick and piping hot. Taste before adding more salt. Optional sides for two are 2 slices of garlic bread, 1 sliced chilli and 2 lemon wedges.','加入牛油和蒜蓉。中火拌炒1至2分鐘至醬汁濃亮、整鍋熱透。試味後才決定是否補鹽。兩人可另配蒜蓉包2片、辣椒1條切片及檸檬2角。')
  ],
  reheat:t('Thaw in the fridge. Reheat once with a splash of water until steaming throughout (75°C).','在雪櫃解凍，加少量水翻熱一次至中心75°C。')
 }
}
