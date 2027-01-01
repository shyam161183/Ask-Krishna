import {sarvam,guard,json,fail} from './_sarvam.js';
import {on,visitor,account,reply,take,giveBack,open,gate,add,rand} from './_db.js';
import {keepVoice} from './_save.js';
import {looksRisky} from '../guide.js';
// Up to 30 seconds of WAV in, words out. The page splits longer recordings.
export async function POST(req){
  const no=guard(req); if(no) return no;
  let undo=null;
  try{
    const buf=await req.arrayBuffer(),d=new DataView(buf);
    if(buf.byteLength<2000||buf.byteLength>1_200_000) return json({error:'recording is too short or too long'},400);
    if(d.getUint32(0)!==0x52494646||d.getUint16(20,true)!==1||d.getUint16(22,true)!==1||d.getUint32(24,true)!==16000||d.getUint16(34,true)!==16) return json({error:'that recording format is not supported'},400);
    let v=null;const sec=Math.ceil((buf.byteLength-44)/32000);
    if(on){v=await visitor(req);open(v);const a=await account(v),n=a.left.voice+a.left.text;if(n<=0)throw gate(v.user?'limit':'login');
      const cap=v.cfg.listenMin*60;if(!await take(v.key,v.span,'sec',v.user?cap:Math.min(cap,300),sec))throw gate(v.user?'listen':'login');undo=()=>giveBack(v.key,v.span,'sec',sec);
      if(!v.user&&!await take(v.ip,v.day,'sec',Math.max(cap,v.cfg.freePerIp*60),sec))throw gate('login')}
    const f=new FormData();
    f.append('file',new Blob([buf],{type:'audio/wav'}),'voice.wav');
    f.append('model','saaras:v4'); f.append('mode','transcribe'); f.append('language_code','unknown');
    const r=await sarvam('/speech-to-text',null,f);undo=null;
    let vid='';const text=r.transcript||'';
    // Kept only with permission, and never when the person may be in crisis. A failure to save never spoils the answer.
    if(v){await add({sec});if(text.trim()&&!looksRisky(text)&&!new URL(req.url,'http://x').searchParams.has('care'))vid=await keepVoice(v,buf,sec,rand(18)).catch(()=>'')}
    return reply({text,vid,lang:(r.language_code||'').slice(0,2)},v);
  }catch(e){await undo?.().catch?.(()=>{});return fail(e)}
}
