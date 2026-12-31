'use strict';
const el=id=>document.getElementById(id),artworks=['cloud.webp','atlas.webp'].map(path=>{const im=new Image();im.src=path;return im});
const roll=()=>Math.floor(Math.random()*4294967296);
let pins=[],draft=[],featured=true,theme=0,kind=0,scene=1,ink=0,seed=roll(),rev=0,job,outputURL;
const hues=[['原彩',null],['松烟黑',[19,25,23]],['青竹绿',[11,83,67]],['靛蓝',[29,62,123]],['朱砂红',[151,44,33]],['紫檀',[88,47,100]]];
const buttons=[...document.querySelectorAll('[data-kind]')];
function clearPreview(message,bad=false){
 el('download').disabled=true;el('preview').hidden=true;el('empty').hidden=false;el('empty').textContent=message;
 el('status').className=bad?'bad':'';el('status').textContent=bad?'尚未通过识别检查':'等待生成';
 if(outputURL){URL.revokeObjectURL(outputURL);outputURL=null}
}
function update(wait=50){
 const current=++rev;clearTimeout(job);
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',kind===Number(b.dataset.kind)));
 [...el('inks').children].forEach((b,i)=>b.setAttribute('aria-pressed',ink===i));
 el('tint').textContent=hues[ink][0];el('length').textContent=el('title').value.length+'/18';
 syncChoices();syncScenes();
 const text=el('link').value.trim();
 if(!text)return clearPreview('输入内容后，在这里看成图');
 if(new TextEncoder().encode(text).length>270)return clearPreview('内容过长，请缩短至 270 字节以内。',true);
 clearPreview('正在绘制…');el('status').textContent='正在绘制并检查识别效果…';
 job=setTimeout(async()=>{
  try{
   const themed=kind===0&&scene>0;let im=themed?loadScene(scene):artworks[kind];await im.decode();if(current!==rev)return;
   if(kind===1)im=arrange(im,pickPattern(text,seed,theme,pins,featured));
   let c=draw(text,im,seed%100000,hues[ink][1],themed?3:kind);
   let caption=el('title').value.trim();
   if(caption){
    const frame=sheet(c.width);frame.height+=135;
    const pen=frame.getContext('2d');pen.fillStyle='white';pen.fillRect(0,0,frame.width,frame.height);
    pen.drawImage(c,0,0);pen.fillStyle=ink?'rgb('+hues[ink][1]+')':'#182f28';pen.textAlign='center';pen.font='bold 74px serif';pen.fillText(caption,780,1610,1380);
    if(!verifyFrame(frame,text))throw Error('加上落款后未通过识别，请缩短落款或换一张。');
    c=frame;
   }
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
   if(current!==rev)return;
   outputURL=URL.createObjectURL(blob);el('preview').src=outputURL;el('preview').hidden=false;el('empty').hidden=true;
   el('status').textContent='✓ 已通过扫码验证';el('download').disabled=false;
  }catch(e){if(current===rev){console.warn(e);clearPreview(e.message.includes('识别')?e.message:'暂时无法生成，请重新选图或缩短内容。',true)}}
 },wait)
}
function verifyFrame(c,text){
 return [520,325].every(size=>{
  const t=sheet(size);t.height=Math.round(size*c.height/c.width);let p=t.getContext('2d');p.drawImage(c,0,0,size,t.height);
  return readCode(p.getImageData(0,0,size,t.height).data,size,t.height)?.data===text
 })
}
hues.forEach(([name,rgb],i)=>{
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);
 b.style.background=rgb?'rgb('+rgb+')':'conic-gradient(#f49c68 0 25%,#ffd059 0 50%,#65b6a0 0 75%,#6091d0 0)';
 b.onclick=()=>{ink=i;update()};el('inks').append(b)
});
buttons.forEach(b=>b.onclick=()=>{let i=Number(b.dataset.kind);if(i===2){el('picture').click();return}kind=i;seed=roll();update()});
el('link').oninput=()=>{past.length=0;el('previous').disabled=true;update(400)};el('title').oninput=()=>update(400);
el('clear').onclick=()=>{el('link').value='';update();el('link').focus()};
const past=[];
el('mix').onclick=()=>{past.push({scene,featured,seed,theme,kind,pins:[...pins],ink});if(past.length>30)past.shift();el('previous').disabled=false;if(kind===0)scene=scene===0?1:3*Math.floor((scene-1)/3)+scene%3+1;seed=roll();update()};
el('previous').onclick=()=>{if(!past.length)return;({scene,featured,seed,theme,kind,pins,ink}=past.pop());el('previous').disabled=!past.length;update()};
el('download').onclick=()=>{if(outputURL){const a=document.createElement('a');a.href=outputURL;a.download=kind===0&&scene?'玉瑶司-'+topics[Math.floor((scene-1)/3)][0]+'-'+((scene-1)%3+1)+'.png':'玉瑶司-手绘二维码.png';a.click()}};
el('help').onclick=()=>el('guide').showModal();
el('import').onclick=()=>el('source').click();
for(const id of ['source','picture'])el(id).onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const token=++rev;clearTimeout(job);clearPreview('正在读取图片…');
 const im=new Image();im.src=URL.createObjectURL(file);
 try{
  await im.decode();if(token!==rev)return;
  if(id==='source'){
   let result;
   for(let size of [1050,600,1600]){
    const ratio=Math.min(1,size/Math.max(im.width,im.height)),canvas=sheet(Math.round(im.width*ratio));canvas.height=Math.round(im.height*ratio);
    const p=canvas.getContext('2d');p.fillStyle='white';p.fillRect(0,0,canvas.width,canvas.height);p.drawImage(im,0,0,canvas.width,canvas.height);
    result=readCode(p.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
    if(result?.data)break
   }
   if(!result?.data)throw Error();
   el('link').value=result.data;
  }else{
   if(artworks[2])URL.revokeObjectURL(artworks[2].src);
   artworks[2]=im;kind=2;el('plus').textContent='';el('plus').style.backgroundImage='url('+im.src+')'
  }
  past.length=0;el("previous").disabled=true;seed=roll();update()
 }catch{if(token===rev)clearPreview(id==='source'?'未读出二维码，请换清晰的原图，或直接粘贴链接。':'图片打不开，请换用 PNG 或 JPG。',true)}
 finally{if(artworks[2]!==im)URL.revokeObjectURL(im.src)}
};
themes.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;
 b.onclick=()=>{theme=i;kind=1;seed=roll();update()};el('themes').append(b)
});
el('feature').onclick=()=>{featured=!featured;update()};
function syncChoices(){
 el('feature').setAttribute('aria-pressed',featured);
 el('feature').textContent=featured?'✓ 突出主图':'突出主图';
 el('choices').hidden=kind!==1;
 [...el('themes').children].forEach((b,i)=>b.setAttribute('aria-pressed',theme===i));
 el('pinned').textContent=pins.length?(featured?'主图优先 · ':'已固定 · ')+pins.map(i=>names[i]).join('、'):'';
 el('pinned').hidden=!pins.length
}
pool.forEach(i=>{
 if(i%16===0){
  const h=document.createElement('h3');h.textContent=themes[1+Math.floor(i/16)];el('gallery').append(h)
 }
 const tile=document.createElement('button'),icon=document.createElement('span');
 icon.style.backgroundPosition=(i%11*10)+'% '+(Math.floor(i/11)*10)+'%';
 tile.append(icon,names[i]);tile.onclick=()=>{
  if(draft.includes(i))draft=draft.filter(k=>k!==i);else if(draft.length<6)draft.push(i);
  syncGallery()
 };
 el('gallery').append(tile)
});
function syncGallery(){
 el('gallery').querySelectorAll('button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',draft.includes(i));b.disabled=draft.length>=6&&!draft.includes(i)
 });
 el('applyPins').textContent='确认选择 · '+draft.length+'/6'
}
el('choose').onclick=el('pinned').onclick=()=>{draft=pins.slice();syncGallery();el('picker').showModal()};
el('closePicker').onclick=()=>el('picker').close();
el('resetPins').onclick=()=>{draft=[];syncGallery()};
el('applyPins').onclick=()=>{pins=draft.slice();kind=1;el('picker').close();update()};
initScenes();update()
