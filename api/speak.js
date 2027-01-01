import {voice,guard,json,fail} from './_sarvam.js';
import {on,q,visitor,takePuja,add,hmac} from './_db.js';
import {FIXED} from '../content.js';
import {LANGS,CARE,AUDIO_V} from '../guide.js';
import {PUJA_FIXED,GODS,archana,okName} from '../puja-data.js';
const ALL={...FIXED,...PUJA_FIXED},HELP=Object.fromEntries(Object.entries(CARE).map(([l,t])=>['care-'+l,t]));
const mp3=(b,cache)=>new Response(b,{headers:{'content-type':'audio/mpeg','cache-control':cache}});
// Verses, mantras and the helpline reply: made once, then served from Vercel's cache to everyone.
// The address must match exactly, so nobody can force new recordings by adding to it.
export async function GET(req){
  const u=new URL(req.url,'http://x'),k=u.searchParams.get('k'),help=Object.hasOwn(HELP,k);
  if(!help&&!Object.hasOwn(ALL,k)) return json({error:'unknown mantra'},404);
  if(u.search!==`?k=${k}&v=${AUDIO_V}`) return json({error:'please close and reopen the app'},400);
  const no=guard(req); if(no) return no;
  try{const text=help?HELP[k]:ALL[k],b=await voice(text,help?LANGS[k.slice(5)][1]:'sa');if(on)await add({chars:text.length}).catch(()=>{});return mp3(b,'public, max-age=604800, s-maxage=31536000')}catch(e){return fail(e)}
}
// Replies and names: personal, so sent in the body and never cached.
export async function POST(req){
  const no=guard(req); if(no) return no;
  let undo=null;
  try{
    const b=await req.json(),v=on?await visitor(req):null;let text=b.text,lang=Object.hasOwn(LANGS,b.lang)?b.lang:'en',sa=false;
    if(b.puja){const fam=Array.isArray(b.puja.fam)?b.puja.fam.slice(0,8).map(p=>({sa:p?.sa,g:p?.g,f:!!p?.f})):[];
      if(!fam.length||!Object.hasOwn(GODS,b.puja.god)||fam.some(p=>!okName(p.sa)||!okName(p.g))) return json({error:'please check the names'},400);
      text=archana(fam,b.puja.god);sa=true}
    if(typeof text!=='string'||!text.trim()||text.length>2400) return json({error:'text is empty or too long'},400);
    if(v&&sa)undo=await takePuja(v);
    if(v&&!sa){const n=text.length,id=String(b.ticket||'');
      if(b.sig!==hmac(id+'|'+lang+'|'+text)||!(await q(`UPDATE tickets SET budget=budget-$3::int WHERE id=$1 AND who=$2 AND budget>=$3::int AND created>now()-interval '2 hours' RETURNING id`,[id,v.key,n])).length) return json({error:'please close and reopen the app'},400);
      undo=()=>q('UPDATE tickets SET budget=budget+$2::int WHERE id=$1',[id,n])}
    const a=await voice(text,sa?'sa':LANGS[lang][1]);undo=null;
    if(v)await add({chars:text.length,...(sa?{puja:1}:{})});
    const out=mp3(a,'no-store');for(const c of v?.cookies||[])out.headers.append('set-cookie',c);return out;
  }catch(e){await undo?.().catch?.(()=>{});return fail(e)}
}
