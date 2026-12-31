// Optional rebuild only. The checked-in browser bundle is ready to deploy.
const {buildSync}=require('esbuild');
const fs=require('node:fs'),path=require('node:path');
const core=require.resolve('qrcode/lib/core/qrcode.js');
const hook='  return createCodewords(buffer, version, errorCorrectionLevel)';
const src=fs.readFileSync(core,'utf8');
if(!src.includes(hook))throw Error('Unexpected qrcode version');
const modified=src.includes('globalThis.drawPad')?src:src.replace(hook,'  if(globalThis.drawPad) globalThis.drawPad(buffer.buffer)\n'+hook);
const dir=path.dirname(core);
const tmp=path.join(dir,'yuyaosi-core.js');
fs.writeFileSync(tmp,modified,{flag:'wx'});
try{
 buildSync({entryPoints:[path.join(__dirname,'entry.cjs')],alias:{'qrcode/lib/core/qrcode':tmp},bundle:true,minify:true,outfile:path.resolve(__dirname,'../lib.js')})
}finally{fs.unlinkSync(tmp)}
