'use strict';
const themes=['全部混搭','瑞羊驮宝','花间福禄','醒狮牡丹','道门法器','灵兽百相','山川花木','雅趣人间','经典九图'];
const groups=[
 '瑞羊驮宝 福羊 云上羊 铜钱羊 聚宝盆 福袋 元宝 钱串 如意 金蝠 喜鹊 双橘 香囊 摇钱树 跃鲤 云带',
 '牡丹葫芦 太极葫芦 莲纹葫芦 藤蔓葫芦 花坠 长命锁 双环 花穗 瓶花 莲香炉 梅花扇 绸结 药篮 花瓠 丹炉 星葫芦',
 '牡丹醒狮 红狮 金狮 戏球狮 石狮 采青 绣球 鼓童 丹花 秋菊 红梅 蝶恋花 旌旗 铜钹 爆竹 云亭',
 '葫芦 八卦 宝剑 法铃 香炉 拂尘 折扇 卷轴 灯笼 铜钱 道观 道童 如意结 玉佩 灵符 铜镜',
 '仙鹤 锦鲤 青龙 玉兔 灵狐 熊猫 神鹿 凤凰 橘猫 燕子 蝴蝶 灵龟 小虎 小羊 猫头鹰 松鼠',
 '莲花 仙桃 牡丹 樱花 青松 翠竹 山水 星月 海浪 祥云 石榴 灵芝 银杏 梅花 柿子 荷塘',
 '茶壶 茶杯 笔筒 古琴 纸伞 纸鸢 帆船 拱桥 竹笛 棋盘 书卷 小鼓 蒸笼 屏风 烛台 风车',
 '福禄 太极 云鹤 山门 静坐 金铃 如意云 松山 红莲'
].map(s=>s.split(' '));
const names=groups.flat(),pool=names.map((_,i)=>i);
function pickPattern(text,seed,theme,pins,focus=false){
 let state=2166136261;
 for(const c of text+'|'+seed+'|'+theme)state=Math.imul(state^c.codePointAt(0),16777619);
 function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const sizes=theme===8?[[3,3,3],[3,4,2]]:[[3,4,4,3],[4,3,4,3],[3,4,3,4],[4,4,4,4],[3,3,3,3],[3,4,4,4]];
 const rows=sizes[Math.floor(random()*sizes.length)],slots=[];
 let top=0;
 const heights=rows.length===3?[16,21,20]:[13,15,15,14];
 rows.forEach((count,i)=>{
  const margin=i===0||i===rows.length-1?8:0;
  const width=(57-2*margin)/count;
  for(let j=0;j<count;j++){
   const h=heights[i],size=Math.min(width,h)*(.91+random()*.085);
   slots.push({x:margin+width*(j+.5),y:top+h/2,w:size,angle:(random()-.5)*.21})
  }
  top+=heights[i]
 });
 if(focus){
  slots.length=0;
  const featured=[[15,6,12],[28.5,6,11],[42,6,12],[4,17,8],[5,36,10],[37,18,13],[50,18,13],[36,34,14],[50,34,13],[18,39,12],[15,51,11],[27.5,50,13],[41,49,13]];
  if(random()<.5)for(let spot of featured)if(spot[1]===6)spot[0]+=random()-.5;
  const hero={x:19,y:22,w:22,angle:(random()-.5)*.095};
  slots.push(hero);
  if(theme===8)featured.splice(0,featured.length,[15,6,12],[30,6,12],[43,6,12],[43,22,22],[8,38,15],[24,44,19],[41,42,15],[53,36,8]);
  for(const [x,y,w] of featured)slots.push({x,y,w:w*(.94+random()*.06),angle:(random()-.5)*.16})
 }
 const choices=shuffle(pool.filter(k=>(theme===0||Math.floor(k/16)===theme-1)&&!pins.includes(k)));
 const leading=pins[0]??(theme>=1&&theme<=3?(theme-1)*16+Math.floor(random()*4):choices[0]);
 const candidates=[...pins,...choices];
 const selected=focus?[leading,...shuffle(candidates.filter(id=>id!==leading).slice(0,slots.length-1))]:shuffle(candidates.slice(0,slots.length));
 return slots.map((s,i)=>({...s,id:selected[i]}))
}
function arrange(atlas,pattern){
 const c=sheet(1368),p=c.getContext('2d');p.fillStyle='white';p.fillRect(0,0,c.width,c.height);
 p.scale(24,24);p.globalCompositeOperation='multiply';
 for(const {x,y,w,id,angle} of pattern){
  p.save();p.translate(x,y);p.rotate(angle);
  p.drawImage(atlas,id%11*256,Math.floor(id/11)*256,256,256,-w/2,-w/2,w,w);p.restore()
 }
 return c
}
