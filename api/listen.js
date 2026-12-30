import {sarvam,guard,json,fail} from './_sarvam.js';
// Up to 30 seconds of WAV in, words out. The page splits longer recordings.
export async function POST(req){
  const no=guard(req); if(no) return no;
  try{
    const buf=await req.arrayBuffer();
    if(buf.byteLength<2000||buf.byteLength>1_200_000) return json({error:'recording is too short or too long'},400);
    const f=new FormData();
    f.append('file',new Blob([buf],{type:'audio/wav'}),'voice.wav');
    f.append('model','saaras:v4'); f.append('mode','transcribe'); f.append('language_code','unknown');
    const r=await sarvam('/speech-to-text',null,f);
    return json({text:r.transcript||'',lang:(r.language_code||'').slice(0,2)});
  }catch(e){return fail(e)}
}
