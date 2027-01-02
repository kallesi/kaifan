// Small pantry illustrations in a shared 64-unit view box.
const path=(fill:string,d:string)=>`<path fill="${fill}" d="${d}"/>`
const oval=(fill:string,x:number,y:number,a:number,b=a)=>`<ellipse fill="${fill}" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`
const box=(fill:string,x:number,y:number,w:number,h:number,r=4)=>`<rect fill="${fill}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const tilt=(angle:number,shape:string)=>`<g transform="rotate(${angle} 32 32)">${shape}</g>`
const milk='#fff9e5',leaf='#419554',lime='#93c745',gold='#ffb12f',pink='#fb907b',red='#dd493c',brown='#884826',cream='#f3cd8c'
const gleam=oval('#ffffff88',23,26,3,5)
const fruit=(c:string,stem:string)=>oval(c,32,36,23,20)+stem+gleam
const greens=(c:string,stalk:string)=>[-38,0,38].map(a=>tilt(a,oval(c,32,22,12,17)+box(stalk,29,21,6,36))).join('')
const pieces=(c:string,r=6)=>[24,38,17,31,45,24,38].map((x,i)=>oval(c,x,20+Math.floor((i+1)/3)*13,r,r*.9)+oval('#fff8',x-2,18+Math.floor((i+1)/3)*13,2)).join('')
const jar=(c:string,lid:string,symbol:string)=>box(c,14,14,36,42,8)+box(lid,13,8,38,10)+box(milk,14,25,36,21,1)+oval(symbol,32,35,8)+box('#fff6',17,19,4,30)
const bottle=(c:string,label:string)=>box(c,25,9,14,18)+box(c,18,20,28,38,7)+box(label,18,30,28,18,1)+oval(c,32,39,6)+box(brown,23,5,18,8)+box('#fff5',21,24,4,28)
const tub=(c:string)=>path(c,'M10 19H54L49 53Q32 59 15 53Z')+oval(milk,32,19,23,8)+oval('#e2e8de',32,18,19,5)+oval(milk,32,20,16,4)+oval(milk,32,39,10)+oval(c,32,39,5)
const bowl=(c:string,fill:string)=>oval(fill,32,29,21,16)+pieces(fill)+path(c,'M6 30H58Q55 50 39 52V56H25V52Q9 48 6 30')+box(milk,7,32,50,3)
const can=(c:string)=>box(c,12,15,40,38,5)+oval('#b4baba',32,15,20,7)+oval('#ecefe7',32,15,16,4)+oval('#879694',37,15,6,2)+box(milk,12,31,40,10,1)+box('#acbdb9',12,51,40,4)
const pod=(c:string)=>tilt(42,oval(c,32,32,11,30)+[17,31,45].map(y=>oval('#fff4',32,y,7)).join(''))
const loaf=(c:string)=>tilt(38,box(c,21,2,22,60,11)+[14,27,40].map(y=>path(milk,`M22 ${y}l17 7q-17 0 -17 -7`)).join(''))
const cut=(c:string,fat:string)=>tilt(-23,path(fat,'M6 32Q8 10 34 12Q58 13 58 38Q55 57 38 51L14 47Q4 44 6 32')+oval(c,31,31,23,15)+path(fat,'M28 15Q22 28 46 43Q19 35 28 15'))
const head=(c:string,vein:string)=>oval(c,32,32,24)+path(vein,'M10 21Q30 28 37 53L32 54Q26 31 10 21M53 20Q35 28 33 42Q28 29 53 20M21 15Q34 17 35 29Z')
const art:Record<string,string>={
 roasted:jar(red,brown,red),
 sunflower:bottle(gold,leaf),
 rawit:tilt(28,oval(red,32,34,8,24)+box(leaf,28,4,8,14)),
 vinegar:bottle(cream,leaf),
 cumin:jar(brown,leaf,gold),
 allspice:jar(brown,brown,gold),
 msg:jar(milk,red,milk),
 sugar:bowl(leaf,milk),
 redpepper:fruit(red,box(leaf,28,5,9,18)),
 greenpepper:fruit(leaf,box(leaf,28,5,9,18)),
 peri:jar(red,leaf,gold),
 microwave:bowl(red,milk),
 yeast:bowl(leaf,gold),onionpowder:jar('#eadfc5',brown,gold),garlicpowder:jar(milk,leaf,brown),
 popcorn:bowl(red,gold),
 xanthan:jar('#eadfc5','#327d76','#327d76')+path(milk,'M28 31L36 39H33L26 31ZM36 31L29 39H26L33 31Z'),
 penne:tilt(28,box(gold,10,9,12,40)+box(cream,25,17,12,40)+box(gold,40,6,12,40)),
 chestnut:box(cream,24,23,16,32)+path(brown,'M7 34C7 0 57 0 57 34Q31 45 7 34')+gleam,
 paste:can('#aa2421'),smoked:jar(red,brown,red),thyme:jar('#75884b',leaf,leaf),
 stockcube:tilt(-15,box(gold,12,14,40,40)+box(cream,12,10,40,28)+oval(brown,32,24,8)),
 spread:tub('#4895ad'),sweetchili:bottle(red,leaf),jerk:jar(brown,leaf,gold),
 milk:bottle('#ede7d3','#65b3dc'),cocoa:jar('#60331d',brown,brown),brownie:tilt(-12,box('#653121',9,16,46,34)+box('#894b2c',9,12,46,21)+oval('#4a2012',21,22,4)+oval('#4a2012',40,19,3)),
 banana:tilt(-28,path(gold,'M9 10Q19 52 54 28L57 34Q8 79 9 10')+box(brown,7,6,6,8)),
 choc:tilt(28,box('#562719',13,6,38,52)+[10,26,42].map(y=>box(brown,16,y,14,13)+box(brown,33,y,14,13)).join('')),
 walnut:pieces('#ab723b',8),coffee:jar('#573221','#431f0e','#693925'),
 biscuit:tilt(26,box('#b26b35',15,6,34,52)+box(cream,18,9,28,46)+box('#c98140',20,11,24,42)),
 cherry:oval('#c42746',20,43,13)+oval('#9c2141',45,43,13)+path(leaf,'M19 32L31 5L46 32L40 32L31 11L23 32'),
 waffle:tilt(36,oval('#bd672e',32,32,25)+[18,25,32,39,46].map(v=>box('#e9a850',v,13,2,38)+box('#e9a850',13,v,38,2)).join('')),
 chips:tilt(-12,path('#ea9034','M4 23L37 6L41 49Z')+path('#ffc443','M10 50L42 11L60 55Z')+oval(brown,38,34,1.4)+oval(brown,29,44,1)+oval(brown,46,46,1.5)),
 cheddar:tilt(-10,box('#eb8726',9,23,46,26)+path(gold,'M9 23L37 10L55 23Z')+oval('#ffc461',21,33,5)+oval('#ffc461',42,40,4)),
 avocado:tilt(28,oval('#3e713e',32,32,20,29)+oval('#bedb58',32,32,17,26)+oval('#f5ed9c',32,37,14,18)+oval(brown,32,40,10)),
 salsa:jar(red,leaf,red),sourcream:tub('#3979a3'),
 grana:tilt(-12,path('#f4ba4e','M6 32L42 9L58 23V49L6 53Z')+path('#ffe1a0','M6 32L42 9L58 23L6 39Z')+box('#d9923d',7,47,51,5)+oval('#dc9837',38,35,3)),
 nuts:pieces('#cf9149',8),cilantro:greens('#278944','#9bc359'),lettuce:head('#8ccf47','#d6f1a3'),
 kidney:pieces('#932c39',8),redonion:fruit('#933775',path('#933775','M18 22L32 5L47 23Z'))+oval('#bc6699',32,36,10,19),
 capers:jar('#818345',leaf,'#54622b'),celery:tilt(26,greens('#72a239','#b4d966')),
 berries:pieces('#bd183a',7)+oval(leaf,26,10,10,4),
 butter:tilt(-15,box('#edbc47',7,21,50,27)+box('#ffe791',7,15,50,20)+box(milk,11,18,42,3)),
 redchili:tilt(35,path(red,'M21 18Q31 6 43 18Q44 54 18 59Q27 48 21 18')+box(leaf,28,4,8,14)+gleam),
 flakes:jar(red,red,brown),mac:bowl('#ef8151',gold),lime:tilt(49,oval('#99ce33',32,32,18,25)+gleam),
 chicken:tilt(32,oval('#f5ab8e',32,30,17,25)+oval('#ffcab0',29,28,14,23)+gleam),
 steak:cut('#ce3941','#ffb9a1'),pork:cut(pink,milk),beef:pieces('#ce5150',9),ham:pieces('#e68986',8),
 salmon:cut('#f87945',milk)+path(milk,'M26 17L39 44L33 41ZM38 13L50 37L43 31Z'),
 thigh:tilt(43,box(milk,28,31,8,25)+oval(milk,28,55,5)+oval(milk,36,55,5)+oval('#db753a',32,23,17,20)+gleam),
 shrimp:path(pink,'M47 48C-3 72 -4 5 35 7Q63 10 50 34L43 29C44 9 10 28 35 41L42 34Z')+oval(brown,42,16,2),
 tofu:tilt(18,box(cream,11,18,42,36)+box(milk,11,10,42,34)+oval('#eed9aa',23,22,3)+oval('#eed9aa',34,32,2)),
 tuna:can('#4386b6'),can:can(red),egg:tilt(23,oval('#da874b',32,32,18,25)+gleam),
 beans:pieces('#ebc18f'),chickpeas:pieces('#eead50'),lentils:bowl('#e4673c','#ab6836'),split:bowl('#6d9354','#cccc51'),
 broccoli:greens(leaf,lime)+oval('#267442',31,20,15)+oval(leaf,25,16,9),
 cucumber:tilt(40,box('#35844a',22,4,20,56,10)+oval('#b9de79',32,13,10,8)+oval(milk,32,13,6,5)),
 edamame:pod(lime),green:pod(leaf)+tilt(30,pod('#72b947')),peas:pieces(lime),
 cabbage:head('#8a4788','#e6aad2'),white:head('#a5ce64',milk),napa:greens(lime,milk),bok:greens(leaf,'#d7e88b'),
 carrot:tilt(37,path('#ff8027','M20 20Q31 13 44 20L33 61Q26 55 20 20')+path(leaf,'M31 19L16 9L29 12L33 1L36 12L46 8L36 19')+gleam),
 tomato:fruit(red,path(leaf,'M32 6L36 16L48 18L36 22L33 29L28 21L17 20L28 16Z')),
 apple:fruit('#ef533b',path(leaf,'M31 20Q29 3 48 6Q45 18 31 16Z')+box(brown,29,7,4,14)),
 spinach:greens('#287751',leaf),rocket:greens('#588e35',lime),parsley:greens(leaf,'#86b847'),dill:greens('#72ae44','#377d43'),
 pepper:fruit('#ff9931',box(leaf,28,5,9,18))+oval('#ffbf36',33,37,10,19),
 mush:box(cream,24,23,16,32)+path('#ae6f46','M7 34C7 0 57 0 57 34Q31 45 7 34')+gleam,
 corn:tilt(26,oval(gold,32,30,14,26)+path(leaf,'M32 60Q11 54 11 22L32 44L53 24Q52 52 32 60')+gleam),
 scallion:tilt(34,greens(leaf,'#aac954')+box(milk,26,38,12,23)),leek:tilt(32,box(leaf,23,4,18,42)+box('#deebaa',23,25,18,36)),
 garlic:oval('#dbb9a5',32,38,23,16)+oval(milk,32,35,14,20)+box(milk,28,7,8,26),
 onion:fruit('#d69246',path('#d69246','M18 22L32 5L47 23Z'))+oval('#efb665',32,36,10,19),
 potato:tilt(35,oval('#d89e53',32,32,18,25)+oval(brown,22,29,2)+oval(brown,36,44,2)+gleam),
 rice:bowl('#588abb',milk),oats:bowl('#ab6246',cream),noodle:bowl(red,'#f1cc59'),udon:bowl('#313f53',milk),vermicelli:bowl(leaf,milk),
 pasta:tilt(33,box(gold,21,3,22,58)+box(red,19,25,26,16)+box(milk,23,30,18,5)),
 wrap:oval('#e8b878',32,35,24)+oval(milk,32,30,24)+oval(cream,24,24,4)+oval(cream,43,33,3),
 yogurt:tub('#59abc9'),kwark:tub(leaf),cottage:tub('#7372ae'),cream:tub(gold),
 peanut:jar('#ca7a39',red,brown),soy:bottle('#493023',red),honey:jar(gold,brown,gold),olive:bottle('#687930','#f4cf58'),
 juice:bottle('#ffda34',leaf),ginger:tilt(35,box('#d59853',22,7,17,50,8)+box(cream,10,16,44,15,7)+box(cream,32,29,14,17)),
 curry:jar(gold,leaf,gold),chili:jar(red,red,red),sesame:jar(cream,brown,cream),hoisin:bottle(brown,gold),
 sour:jar('#f6df98',leaf,lime),aub:tilt(37,oval('#673872',32,35,14,24)+box(leaf,28,4,8,12)+oval(leaf,32,15,11,5)+gleam),
 crumb:bowl(brown,'#e5af60'),baguette:loaf('#de9139'),wholebread:loaf(brown),
 oregano:jar(leaf,brown,leaf),cinnamon:jar(brown,brown,brown),paprika:jar('#d04a26',brown,red)
}
export const picture=(k:string)=>`<svg class="groceryArt" aria-hidden="true" viewBox="0 0 64 64">${oval('#83421b15',32,55,21,4)}${art[k]}</svg>`
