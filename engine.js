'use strict';
// Version 10-L. Keep the byte segment, terminator and all reserved symbols intact.
// Fit the remaining bits to the drawing while retaining valid parity.
const dims=[68,68,69,69],side=57,rs=new RS(18),table=new Map();
function influence(d){
 if(table.has(d))return table.get(d);
 const rows=Array((d+18)*8).fill(0n);
 for(let k=0;k<d*8;k++){
  const input=new Uint8Array(d),bit=1n<<BigInt(k);
  input[k>>3]=128>>(k%8);rows[k]=bit;
  const parity=rs.encode(input);
  for(let i=0;i<144;i++)if(parity[i>>3]&(128>>(i%8)))rows[d*8+i]|=bit;
 }
 table.set(d,rows);return rows;
}
function placement(matrix){
 const list=[],blocks=dims.map(()=>[]);
 for(let x=56,up=true;x>0;x-=2,up=!up){
  if(x===6)x--;
  for(let j=0;j<57;j++)for(let c=x;c>=x-1;c--){
   let y=up?56-j:j;
   if(!matrix.isReserved(y,c))list.push(y*57+c)
  }
 }
 let p=0;
 for(const ec of [false,true])for(let i=0;i<(ec?18:69);i++)dims.forEach((d,b)=>{
  if(ec||i<d)for(let k=0;k<8;k++)blocks[b].push(list[p++])
 });
 return blocks
}
function fit(text,samples,seed){
 let start=new TextEncoder().encode(text).length+4;
 const encode=maskPattern=>Q.create([{data:text,mode:'byte'}],{version:10,errorCorrectionLevel:'L',maskPattern}).modules;
 window.drawPad=a=>a.fill(0,start);
 try{
 const masks=Array.from({length:8},(_,i)=>encode(i)),pos=placement(masks[0]);
 const weight=samples.map((g,i)=>Math.min(1,Math.abs(g-140)/105)+1+(g<214?2:0)+(Math.abs(i%57-28)<9&&Math.abs(Math.floor(i/57)-26)<10?1:0));
 let mask=0,best=Infinity;
 masks.forEach(({data},i)=>{
  let score=0,offset=0;
  pos.forEach((cells,b)=>{cells.forEach((v,k)=>{if(offset+(k>>3)<start&&data[v]!==+(samples[v]<145))score+=weight[v]});offset+=dims[b]});
  if(score<best){mask=i;best=score}
 });
 mask=(mask+seed)%8;
 const base=masks[mask].data,bytes=new Uint8Array(274);
 let off=0;
 for(let b=0;b<4;b++){
  const d=dims[b],skip=Math.min(d,Math.max(0,start-off)),rows=influence(d);
  const keep=~((1n<<BigInt(skip*8))-1n),basis=new Map();
  let order=pos[b].map((v,k)=>({k,v,w:weight[v]+((v*7919+seed*101)%631)/590})).sort((a,b)=>b.w-a.w);
  for(const {v,k} of order){
   let bits=rows[k]&keep,rhs=base[v]^+(samples[v]<145);
   while(bits){
    let pivot=bits&-bits,old=basis.get(pivot);
    if(!old){basis.set(pivot,[bits,rhs]);break}
    bits^=old[0];rhs^=old[1]
   }
  }
  let delta=0n;
  for(let k=d*8-1;k>=skip*8;k--){
   const pivot=1n<<BigInt(k),row=basis.get(pivot);if(!row)continue;
   let val=row[0]&delta,r=row[1];while(val){val&=val-1n;r^=1}
   if(r){delta|=pivot;bytes[off+(k>>3)]|=128>>(k%8)}
  }
  off+=d
 }
 window.drawPad=a=>{for(let i=start;i<274;i++)a[i]=bytes[i]};
 return encode(mask).data
 }finally{window.drawPad=null}
}
function sheet(w){let c=document.createElement('canvas');c.width=c.height=w;return c}
function draw(text,img,seed,color,kind){
 const S=24,N=57*S,output=sheet(S*65),ctx=output.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='white';ctx.fillRect(0,0,output.width,output.height);ctx.translate(4*S,4*S);
 if(kind===3){
  const edge=(img.artInset??1.65)*S;ctx.drawImage(img,edge,edge,N-2*edge,N-2*edge)
 }else if(kind===0){
  let cut=img.height*.51;
  ctx.drawImage(img,0,0,img.width,cut,0,0,N,N*.44);
  ctx.drawImage(img,0,cut,img.width,img.height-cut,0,N*.44,N,N*.56);
 }else{
  let s=Math.min(img.width,img.height);
  ctx.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,N,N)
 }
 const art=ctx.getImageData(4*S,4*S,N,N),raw=art.data;
 const samples=Array.from({length:3249},(_,i)=>{
  let z=0;
  for(let y=6;y<18;y++)for(let x=6;x<18;x++){
   let k=((Math.floor(i/57)*S+y)*N+(i%57)*S+x)*4;
   z+=.30*raw[k]+.59*raw[k+1]+.11*raw[k+2]
  }
  return z/144
 });
 const bits=fit(text,samples,seed);
 const finder=(x,y)=>x<8&&y<8||x<8&&y>=49||x>=49&&y<8;
 const extra=(x,y)=>!(kind===3&&Math.abs(x-28)<=2&&Math.abs(y-28)<=2)&&x>=0&&x<57&&y>=0&&y<57&&bits[y*57+x]&&!finder(x,y)&&samples[y*57+x]>150;
 ctx.save();ctx.scale(S,S);ctx.lineWidth=.53;ctx.strokeStyle='#131313';ctx.lineCap='round';ctx.beginPath();
 for(let y=0;y<57;y++)for(let x=0;x<57;x++)if(extra(x,y)){
  for(const [i,j] of [[1,0],[0,1],[1,1],[-1,1]])if(extra(x+i,y+j)&&(!i||!j||(!bits[y*57+x+i]&&!bits[(y+j)*57+x]))){
   let X=x+.5,Y=y+.5;ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+i*.5+.15*j,Y+j*.5-.15*i,X+i,Y+j)
  }
 }
 ctx.stroke();ctx.restore();
 const source=ctx.getImageData(4*S,4*S,N,N);
 function paint(radius){
  let data=new ImageData(new Uint8ClampedArray(source.data),N,N),p=data.data;
  for(let y=0;y<57;y++)for(let x=0;x<57;x++){
   const idx=y*57+x,dark=bits[idx],g=samples[idx],blank=finder(x,y);
   const star=extra(x,y)&&!extra(x+1,y)&&!extra(x-1,y)&&!extra(x,y+1)&&!extra(x,y-1);
   let lim=(dark?radius:radius-.025)*(dark===(+(g<145))&&radius<.42?((kind===1||kind===3)?.90:.74):1);
   for(let j=0;j<S;j++)for(let i=0;i<S;i++){
    let k=((y*S+j)*N+x*S+i)*4,dx=(i+.5)/S-.5,dy=(j+.5)/S-.5;
    let r=Math.sqrt(dx*dx+dy*dy),l=lim+(star?.19*Math.cos(2*Math.atan2(dy,dx))**8:0);
    let a=blank?1:Math.max(0,Math.min(1,(l-r)*22+.5));
    if(!dark&&!blank&&((radius<.4&&p[k+1]>155)||((kind===1||kind===3)&&radius<.42&&p[k]*.3+p[k+1]*.59+p[k+2]*.11>173)))a=0;
    if((kind===1||kind===3)&&radius<.42&&!blank&&dark===(+(g<145)))a*=.95;if(kind===3&&radius<.42){if(dark===(+(g<145)))a*=.94;if(Math.abs(x-28)<=2&&Math.abs(y-28)<=2)a*=.14}let val=blank?255:dark?16:255;
    for(let c=k;c<k+3;c++)p[c]=p[c]*(1-a)+val*a;
    if(color){
     const shade=Math.max(0,Math.min(1,(p[k]*.3+p[k+1]*.59+p[k+2]*.11-35)/135));
     for(let c=0;c<3;c++)p[k+c]=color[c]*(1-shade)+255*shade
    }
   }
  }
  ctx.putImageData(data,4*S,4*S);
  ctx.save();ctx.scale(S,S);
  for(let [x,y] of [[0,0],[50,0],[0,50]])for(let i=0;i<3;i++){
   ctx.fillStyle=i===1?'white':color?'rgb('+color.join(',')+')':'#121212';
   ctx.beginPath();ctx.roundRect(x+i,y+i,7-i*2,7-i*2,[.86,.6,.42][i]);ctx.fill()
  }
  for(let x of [6,28,50])for(let y of [6,28,50])if(x===50&&y===50){for(let i=0;i<3;i++){ctx.fillStyle=i===1?"white":color?"rgb("+color.join(",")+")":"#111";ctx.fillRect(x-2+i,y-2+i,5-2*i,5-2*i)}}
  ctx.restore()
 }
 for(let radius of (kind===3?[.417,.44,.475,.53]:kind===1?[.417,.44,.48,.53]:[.335,.39,.45,.53])){
  paint(radius);
  if([520,325].every(size=>scan(output,size)===text))return output
 }
 throw Error('这幅图暂时无法通过识别，请换一张或缩短链接。')
}
function scan(img,size){
 const c=sheet(size),ctx=c.getContext('2d');ctx.drawImage(img,0,0,size,size);
 return readCode(ctx.getImageData(0,0,size,size).data,size,size,{inversionAttempts:'dontInvert'})?.data
}
