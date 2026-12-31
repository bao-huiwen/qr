'use strict';
const topics=[
 ['云游小道童','携鹤行山','乘鹤入云','松下吹笛'],
 ['仙人指路','青牛读卷','遥指青峰','一叶扁舟'],
 ['太极乾坤','日月同辉','双鱼回旋','浪托阴阳'],
 ['瑞羊纳福','踏云驮宝','怀抱元宝','云上小憩'],
 ['醒狮送福','花间青狮','跃起采青','金狮戏球'],
 ['白鹤问道','松边独立','飞越群峰','双鹤相依'],
 ['九尾灵狐','云间展尾','踏花而行','抱珠入梦'],
 ['龙游四海','腾云逐珠','破浪而出','盘龙抱日'],
 ['玄武镇山','负山而行','玄武守望','龟蛇回环'],
 ['童子炼丹','摇扇看火','投药入炉','丹成欢喜'],
 ['御剑乘风','踏剑穿云','凌空舞剑','月下飞行'],
 ['山居清修','松瀑茅庐','竹院品茗','小桥人家'],
 ['月下悟道','莲台静坐','临崖望月','花前观水'],
 ['锦鲤跃龙门','凌波跃门','双鲤争游','飞瀑迎阳'],
 ['天官赐福','如意迎福','展卷送福','骑鹿撒钱']
];
const scenePath=n=>'scenes/'+n+'.webp';
const insets={15:2.25};
function loadScene(n){const img=new Image();img.artInset=insets[n];img.src=scenePath(n);return img}
function showScene(n){
 if(kind===0&&scene===n)return;
 past.push({scene,featured,seed,theme,kind,pins:[...pins],ink});
 if(past.length>30)past.shift();el('previous').disabled=false;
 scene=n;kind=0;seed=roll();update()
}
function sceneButton(n,album){
 const tile=document.createElement('button'),img=new Image();
 img.alt='';img.loading=album?'lazy':'eager';img.src=scenePath(n);
 tile.dataset.scene=n;
 const label=topics[Math.floor((n-1)/3)][1+(n-1)%3];
 tile.append(img,label);
 tile.onclick=()=>{if(album)el('album').close();showScene(n)};
 return tile
}
function initScenes(){
 elArtSetup();
 topics.forEach(([name],i)=>el('topic').add(new Option(name,i)));
 el('topic').onchange=e=>showScene(3*Number(e.target.value)+1);
 el('catalog').onclick=()=>{
  const list=el('collection');
  if(!list.childElementCount)topics.forEach(([title],i)=>{
   const h=document.createElement('h3');h.textContent=title;list.append(h);
   for(let j=1;j<=3;j++)list.append(sceneButton(i*3+j,true))
  });
  syncScenes();el('album').showModal();
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'})
 };
 el('closeAlbum').onclick=()=>el('album').close();
 el('classic').onclick=()=>showScene(0)
}
function syncScenes(){
 el('scenes').hidden=kind!==0;
 if(kind!==0)return;
 const idx=Math.floor((Math.max(1,scene)-1)/3);
 el('topic').value=idx;
 const row=el('variants');
 if(row.dataset.group!==String(idx)){
  row.dataset.group=idx;
  row.replaceChildren(...[1,2,3].map(k=>sceneButton(3*idx+k,false)))
 }
 document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.scene)===scene));
 el('classic').textContent=scene?'使用初版小道童':'✓ 已选初版小道童'
}
// Set up the optional unencoded PNG export.
function elArtSetup(){
 const b=document.getElementById('saveArt');
 b.onclick=async()=>{
  const n=scene,im=n?loadScene(n):artworks[0];
  try{
   await im.decode();
   const canvas=sheet(im.naturalWidth);canvas.height=im.naturalHeight;
   canvas.getContext('2d').drawImage(im,0,0);
   const a=document.createElement('a');
   const row=topics[Math.floor((n-1)/3)];
   a.download=(n?row[0]+'-'+row[1+(n-1)%3]:'云游小道童-初版')+'.png';
   a.href=canvas.toDataURL('image/png');a.click()
  }catch{b.textContent='请重试保存原画'}
 }
}
