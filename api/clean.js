// Vercel calls this once a day (see vercel.json). It only removes what has already expired, so it is safe if anyone else opens it.
import {guard,json,fail} from './_sarvam.js';
import {on,take,today,tidy} from './_db.js';
export async function GET(req){const stop=guard(req);if(stop)return stop;try{if(on&&await take('o:clean',today(),'care',3))await tidy();return json({ok:true})}catch(e){return fail(e)}}
