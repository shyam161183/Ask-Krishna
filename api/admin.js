// The owner's page talks to this. Only numbers listed in ADMIN_PHONE get in.
import {guard,json,fail} from './_sarvam.js';
import {on,q,visitor,isAdmin,phoneOf,hmac,today,rupees,DEFAULTS} from './_db.js';
import {mode} from './_otp.js';
import {list,read,sound,room,removeChat,erase} from './_save.js';
const MAX={free:50,freePuja:20,voice:200,text:500,puja:50,budget:100000,freePerIp:1000,listenMin:240,otpDay:20000,keepDays:365};
async function boss(req){if(!on)throw Object.assign(new Error('Connect the Neon database in Vercel first, then redeploy.'),{status:503});const v=await visitor(req);if(!v.user)throw Object.assign(new Error('Please log in.'),{status:401});
  if(!isAdmin(v.user))throw Object.assign(new Error(process.env.ADMIN_PHONE?'This number is not an admin.':'ADMIN_PHONE is not set in Vercel.'),{status:403});return v}
async function person(where,val){const [u]=await q(`SELECT id,phone,blocked,extra,to_char(created AT TIME ZONE 'Asia/Kolkata','DD Mon YYYY') AS since FROM users WHERE ${where==='id'?'id=$1::int':'phone=$1'}`,[val]);if(!u)return null;
  const [d={}]=await q('SELECT voice,text,puja FROM usage WHERE who=$1 AND day=$2',['u:'+hmac('u'+u.phone).slice(0,22),today()]);const [s]=await q('SELECT count(*)::int n FROM chats WHERE who=$1 AND expires>now()',['u:'+hmac('u'+u.phone).slice(0,22)]);return{...u,chats:s.n,voice:d.voice||0,text:d.text||0,puja:d.puja||0}}
export async function GET(req){try{const v=await boss(req),voice=new URL(req.url,'http://x').searchParams.get('voice');
  if(voice){const b=await sound(voice);return b?new Response(b,{headers:{'content-type':'audio/wav','cache-control':'private, no-store'}}):json({error:'This recording is no longer here.'},404)}
  const days=await q('SELECT * FROM totals WHERE day>=$1 ORDER BY day DESC',[today(6)]);
  const [n]=await q(`SELECT (SELECT count(*)::int FROM users) users,(SELECT count(*)::int FROM usage WHERE day=$1 AND who LIKE 'u:%') active,(SELECT count(*)::int FROM usage WHERE day='ever' AND (at AT TIME ZONE 'Asia/Kolkata')::date=$1::date) guests`,[today()]);
  return json({cfg:v.cfg,room:await room(),sms:mode,...n,today:today(),days:days.map(d=>({...d,cost:rupees(d)}))})}catch(e){return fail(e)}}
export async function POST(req){const stop=guard(req);if(stop)return stop;
  try{await boss(req);const b=await req.json();
    if(b.set&&typeof b.set==='object'){const o={};for(const [k,x] of Object.entries(b.set)){if(!Object.hasOwn(DEFAULTS,k))continue;if(typeof DEFAULTS[k]==='boolean')o[k]=x===true;else{if(!Number.isInteger(x)||x<(k==='keepDays'?1:0)||x>MAX[k])throw Object.assign(new Error(`Please use a whole number from ${k==='keepDays'?1:0} to ${MAX[k].toLocaleString('en-IN')}.`),{status:400});o[k]=x}}
      const [r]=await q('INSERT INTO settings(id,data) VALUES(1,$1::jsonb) ON CONFLICT(id) DO UPDATE SET data=settings.data||$1::jsonb RETURNING data',[JSON.stringify(o)]);return json({cfg:{...DEFAULTS,...r.data}})}
    if(b.chats)return json(await list(typeof b.chats.before==='string'?b.chats.before:''));
    if(typeof b.chat==='string')return json({messages:await read(b.chat)});
    if(typeof b.remove==='string'){await removeChat(b.remove);return json({done:true})}
    if(b.find!==undefined){const p=phoneOf(b.find);if(!p)throw Object.assign(new Error('Please enter a 10 digit mobile number.'),{status:400});return json({user:await person('phone',p)})}
    if(Number.isInteger(b.user)){if(b.erase===true){const u=await person('id',b.user);if(u)await erase('u:'+hmac('u'+u.phone).slice(0,22))}if(Number.isInteger(b.extra)&&b.extra>=0&&b.extra<=500)await q('UPDATE users SET extra=$2::int WHERE id=$1::int',[b.user,b.extra]);if(typeof b.blocked==='boolean')await q('UPDATE users SET blocked=$2::boolean WHERE id=$1::int',[b.user,b.blocked]);return json({user:await person('id',b.user)})}
    return json({error:'unknown request'},400)}catch(e){return fail(e)}}
