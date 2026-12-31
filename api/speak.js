import {voice,guard,json,fail} from './_sarvam.js';
import {FIXED} from '../content.js';
import {LANGS} from '../guide.js';
import {PUJA_FIXED} from '../puja-data.js';
const ALL={...FIXED,...PUJA_FIXED};
const mp3=(b,cache)=>new Response(b,{headers:{'content-type':'audio/mpeg','cache-control':cache}});
// Verses and mantras: made once, then served from Vercel's cache to everyone.
// Change the v= number in index.html after you change a voice or a mantra.
export async function GET(req){
  const k=new URL(req.url,'http://x').searchParams.get('k');
  if(!Object.hasOwn(ALL,k)) return json({error:'unknown mantra'},404);
  const no=guard(req); if(no) return no;
  try{return mp3(await voice(ALL[k],'sa'),'public, max-age=604800, s-maxage=31536000')}catch(e){return fail(e)}
}
// Names and replies: personal, so sent in the body and never cached.
export async function POST(req){
  const no=guard(req); if(no) return no;
  try{
    const {text,lang}=await req.json();
    if(typeof text!=='string'||!text.trim()||text.length>2400) return json({error:'text is empty or too long'},400);
    return mp3(await voice(text,lang==='sa'?'sa':(LANGS[lang]||LANGS.en)[1]),'no-store');
  }catch(e){return fail(e)}
}
