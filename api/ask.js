import {sarvam,guard,json,fail} from './_sarvam.js';
import {namesPrompt,okName} from '../puja-data.js';
import {systemPrompt,SCHEMA,finish,looksRisky,CARE,LANGS,guessLang} from '../guide.js';
export async function POST(req){
  const no=guard(req); if(no) return no;
  try{
    const b=await req.json();
    if(Array.isArray(b.names)){ // puja: names typed in any script, returned in Devanagari
      const list=b.names.slice(0,2).map(s=>String(s).slice(0,60));
      const r=await sarvam('/v1/chat/completions',{model:'sarvam-105b',reasoning_effort:null,temperature:0,max_tokens:300,messages:[{role:'user',content:namesPrompt(list)}],response_format:{type:'json_object'}});
      const got=JSON.parse(r.choices[0].message.content.match(/\{[\s\S]*\}/)[0]).names;
      return json({names:list.map((_,i)=>okName(got?.[i])?got[i]:'')});
    }
    const lang=Object.hasOwn(LANGS,b.lang)?b.lang:'auto',heard=Object.hasOwn(LANGS,b.heard||'')?b.heard:'';
    const messages=(Array.isArray(b.messages)?b.messages:[]).slice(-9).filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,12000)}));
    while(messages[0]?.role==='assistant') messages.shift();
    if(messages.at(-1)?.role!=='user') return json({error:'nothing to answer'},400);
    const guess=lang==='auto'?guessLang(messages.at(-1).content,heard):lang;
    if(!b.care&&looksRisky(messages.at(-1).content)) return json({risk:true,verse:'',lang:guess,reply:CARE[guess]});
    const r=await sarvam('/v1/chat/completions',{model:'sarvam-105b',reasoning_effort:null,temperature:0.7,max_tokens:2000,
      messages:[{role:'system',content:systemPrompt(lang,!!b.care,heard)},...messages],
      response_format:{type:'json_schema',json_schema:{name:'guidance',strict:true,schema:SCHEMA}}});
    return json({...finish(r.choices[0].message.content,lang,!!b.care,guess),tokens:r.usage?.total_tokens||0});
  }catch(e){return fail(e)}
}
