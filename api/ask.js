import {sarvam,guard,json,fail} from './_sarvam.js';
import {on,q,visitor,account,reply,takeAnswer,take,open,gate,add,rand,hmac} from './_db.js';
import {keepTurn,drop} from './_save.js';
import {namesPrompt,okName} from '../puja-data.js';
import {systemPrompt,SCHEMA,finish,looksRisky,CARE,LANGS,guessLang,pieces} from '../guide.js';
export async function POST(req){
  const no=guard(req); if(no) return no;
  let undo=null;
  try{
    const b=await req.json(),said=Array.isArray(b.messages)?String(b.messages.at(-1)?.content||''):'';
    // Checked before anything else, so the helpline reply works even if the database is down.
    if(!b.names&&!b.care&&looksRisky(said)){const g=Object.hasOwn(LANGS,b.lang)?b.lang:guessLang(said,b.heard);if(on&&(b.chat||b.voices?.length))await visitor(req).then(v=>drop(v,b.chat,b.voices)).catch(()=>{});return json({risk:true,verse:'',lang:g,reply:CARE[g]})}
    const v=on?await visitor(req):null;
    if(Array.isArray(b.names)){ // puja: names typed in any script, returned in Devanagari
      if(v){open(v);if(!await take(v.key,v.day,'names',v.user?30:10)||(!v.user&&!await take(v.ip,v.day,'names',60)))throw gate(v.user?'limit':'login')}
      const list=b.names.slice(0,2).map(s=>String(s).slice(0,60));
      const r=await sarvam('/v1/chat/completions',{model:'sarvam-105b',reasoning_effort:null,temperature:0,max_tokens:300,messages:[{role:'user',content:namesPrompt(list)}],response_format:{type:'json_object'}});
      if(v)await add({tokens:r.usage?.total_tokens||0});
      const got=JSON.parse(r.choices[0].message.content.match(/\{[\s\S]*\}/)[0]).names;
      return reply({names:list.map((_,i)=>okName(got?.[i])?got[i]:'')},v);
    }
    const lang=Object.hasOwn(LANGS,b.lang)?b.lang:'auto',heard=Object.hasOwn(LANGS,b.heard||'')?b.heard:'';
    const messages=(Array.isArray(b.messages)?b.messages:[]).slice(-9).filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,v?4000:12000)}));
    while(messages[0]?.role==='assistant') messages.shift();
    if(messages.at(-1)?.role!=='user') return json({error:'nothing to answer'},400);
    const last=messages.at(-1).content,guess=lang==='auto'?guessLang(last,heard):lang,help=()=>reply({risk:true,verse:'',lang:guess,reply:CARE[guess]},v);
    // Someone in distress is never turned away: past any limit they still get the helpline reply, which costs nothing.
    let voice=false;
    if(v){
      if(b.care){if(!await take(v.key,v.day,'care',10))return help();voice=true}
      else{const a=await takeAnswer(v,b.voice!==false);undo=a.undo;voice=a.voice}
    }
    const r=await sarvam('/v1/chat/completions',{model:'sarvam-105b',reasoning_effort:null,temperature:0.7,max_tokens:2000,
      messages:[{role:'system',content:systemPrompt(lang,!!b.care,heard)},...messages],
      response_format:{type:'json_schema',json_schema:{name:'guidance',strict:true,schema:SCHEMA}}});
    const tokens=r.usage?.total_tokens||0,a=finish(r.choices[0].message.content,lang,!!b.care,guess);
    if(!v) return json({...a,tokens});
    if(a.risk&&!b.care){await undo();undo=null;await add({tokens});await drop(v,b.chat,b.voices).catch(()=>{});return reply({...a,tokens,me:await account(v)},v)}
    undo=null;await add(b.care?{tokens}:{tokens,[voice?'voice':'text']:1});
    const out={...a,tokens};
    // The voice will only speak the pieces signed here, once each, for this person.
    if(voice){const id=rand(18);await q('INSERT INTO tickets(id,who,budget) VALUES($1,$2,$3::int)',[id,v.key,a.reply.length+20]);out.ticket=id;out.sigs=pieces(a.reply).map(p=>hmac(id+'|'+a.lang+'|'+p))}
    if(b.care)await drop(v,b.chat,b.voices).catch(()=>{});else out.chat=await keepTurn(v,{chat:b.chat,ask:last,a,voices:b.voices,id:rand(18)}).catch(()=>'');
    return reply({...out,me:await account(v)},v);
  }catch(e){await undo?.().catch?.(()=>{});return fail(e)}
}
