import {VOICE,PACE,VERSE_PACE} from '../guide.js';
// Shared helpers. The Sarvam key stays on the server.
const BASE=process.env.SARVAM_BASE||'https://api.sarvam.ai';
export const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});

export async function sarvam(path,body,form){
  if(!process.env.SARVAM_API_KEY) throw Object.assign(new Error('SARVAM_API_KEY is not set in Vercel'),{status:503});
  const r=await fetch(BASE+path,{method:'POST',signal:AbortSignal.timeout(57000),
    headers:{'api-subscription-key':process.env.SARVAM_API_KEY,...(form?{}:{'content-type':'application/json'})},
    body:form||JSON.stringify(body)});
  if(!r.ok){const why=(await r.text()).slice(0,400);console.error(path,r.status,why);throw Object.assign(new Error(r.status===403||r.status===401?'Sarvam did not accept the API key':r.status===402||(r.status===429&&/insufficient_quota/.test(why))?'Sarvam credits have run out, please top up':r.status===429?'Sarvam is busy, please try again in a minute':r.status===400||r.status===422?'Sarvam rejected the request (check the voice name)':'Sarvam returned '+r.status),{status:502});}
  return r.json();
}

// A light brake on misuse: per connection, per day, per server instance. It resets when Vercel recycles the instance.
// The real limits are in _db.js, once the database is connected.
const seen=new Map(), LIMIT=+process.env.DAILY_LIMIT||1000;
export function guard(req){
  const o=req.headers.get('origin'),h=req.headers.get('x-forwarded-host')||req.headers.get('host');
  if(o){let host='';try{host=new URL(o).host}catch{} if(host!==h) return json({error:'not allowed'},403);}
  const k=(req.headers.get('x-forwarded-for')||'local').split(',')[0]+new Date().toISOString().slice(0,10);
  const n=(seen.get(k)||0)+1; if(seen.size>5000) seen.clear(); seen.set(k,n);
  return n>LIMIT?json({error:'daily limit reached'},429):null;
}
export const fail=e=>{if(!e.status)console.error(e);return json({error:e.status?e.message:'something went wrong, please try again',...(e.gate?{gate:e.gate}:{})},e.status||500)};

export async function voice(text,lang){
  const sa=lang==='sa';
  const r=await sarvam('/text-to-speech',{text,language_code:sa?'hi-IN':lang,model:'bulbul:v4-flash',speaker:VOICE,pace:sa?VERSE_PACE:PACE,output_audio_codec:'mp3'});
  return Buffer.from(r.audios[0],'base64');
}
