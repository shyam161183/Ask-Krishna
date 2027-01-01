// A visitor's own choice about saving, and deleting what was saved.
import {guard,json,fail} from './_sarvam.js';
import {on,visitor,account,reply} from './_db.js';
import {setConsent,erase,drop} from './_save.js';
export async function POST(req){const stop=guard(req);if(stop)return stop;if(!on)return json({error:'saving is not set up'},503);
  try{const b=await req.json(),v=await visitor(req);
    if(b.do==='consent'){if(typeof b.yes!=='boolean')return json({error:'unknown request'},400);await setConsent(v,b.yes);if(!b.yes)await erase(v.key)}
    else if(b.do==='drop')await drop(v,b.chat,b.voices);
    else return json({error:'unknown request'},400);
    return reply(await account(v),v)}catch(e){return fail(e)}}
