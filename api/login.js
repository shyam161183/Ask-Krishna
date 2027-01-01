import {guard,json,fail} from './_sarvam.js';
import {on,q,visitor,account,reply,phoneOf,rand,sha,hmac,take,giveBack,add,tidy,sessionCookie} from './_db.js';
import {mode,send,check} from './_otp.js';
import {adopt,erase} from './_save.js';
const no=(m,s=400)=>Object.assign(new Error(m),{status:s});
// Who am I, and how many answers are left?
export async function GET(req){if(!on)return json({on:false});try{const v=await visitor(req);return reply(await account(v),v)}catch(e){return fail(e)}}
export async function POST(req){
  const stop=guard(req);if(stop)return stop;if(!on)return json({error:'login is not set up yet'},503);
  try{const b=await req.json(),v=await visitor(req);
    if(b.do==='send'){if(mode==='off')throw no('login is not set up yet',503);const phone=phoneOf(b.phone);if(!phone)throw no('Please enter a 10 digit Indian mobile number.');
      const [last]=await q(`SELECT id,created>now()-interval '45 seconds' soon FROM otps WHERE phone=$1 AND NOT used AND created>now()-interval '10 minutes' ORDER BY created DESC LIMIT 1`,[phone]);
      if(last?.soon)return reply({id:last.id,test:mode==='test'},v); // a double tap must not send two
      const p='o:'+hmac('o'+phone).slice(0,22);
      if(!await take(v.ip,v.day,'otp',30))throw no('Too many codes were asked for from this connection. Please try tomorrow.',429);
      if(!await take(p,v.day,'otp',5)){await giveBack(v.ip,v.day,'otp');throw no('Too many codes were sent to this number today. Please try tomorrow.',429)}
      if(!await take('o:all',v.day,'otp',v.cfg.otpDay))throw no('Login is busy today. Please try tomorrow.',429);
      const s=await send(phone);if(s.pending){if(last)return reply({id:last.id},v);throw no('A code was sent a moment ago. Please wait a minute and try again.',429)}
      const id=rand();await q('INSERT INTO otps(id,phone,ref) VALUES($1,$2,$3)',[id,phone,s.ref]);if(mode==='sms')await add({otp:1});return reply({id,test:mode==='test'},v)}
    if(b.do==='verify'){const code=String(b.code||'').replace(/\D/g,'');if(code.length!==6)throw no('Please enter the 6 digit code.');
      const [o]=await q(`UPDATE otps SET tries=tries+1 WHERE id=$1 AND NOT used AND tries<5 AND created>now()-interval '10 minutes' RETURNING phone,ref`,[String(b.id||'')]);if(!o)throw no('This code has expired. Please ask for a new one.',410);
      const r=await check(o.ref,code);if(r==='expired')throw no('This code has expired. Please ask for a new one.',410);if(r!=='ok')throw no('That code is not right. Please check it and try again.');
      if(!(await q('UPDATE otps SET used=true WHERE id=$1 AND NOT used RETURNING id',[b.id])).length)throw no('This code was already used. Please ask for a new one.',410);
      const [u]=await q('INSERT INTO users(phone) VALUES($1) ON CONFLICT(phone) DO UPDATE SET seen=now() RETURNING *',[o.phone]),t=rand(32);
      await q(`INSERT INTO sessions(hash,user_id,expires) VALUES($1,$2,now()+interval '90 days')`,[sha(t),u.id]);await tidy();const key='u:'+hmac('u'+u.phone).slice(0,22);if(!v.user)await adopt(v.key,key);
      return reply(await account({...v,user:u,key,span:v.day}),null,200,[sessionCookie(t)])}
    if(b.do==='logout'||b.do==='delete'){if(!v.user)return json({on:true,in:false});
      if(b.do==='delete'){if(v.user.blocked)throw no('This account cannot be deleted from here.');await erase(v.key);await q('DELETE FROM consents WHERE who=$1',[v.key]);await q('DELETE FROM otps WHERE phone=$1',[v.user.phone]);await q('DELETE FROM users WHERE id=$1',[v.user.id])}else await q('DELETE FROM sessions WHERE hash=$1',[sha(v.sid)]);
      const r=json({done:true});r.headers.append('set-cookie',sessionCookie('',0));return r}
    throw no('unknown request')}catch(e){return fail(e)}
}
