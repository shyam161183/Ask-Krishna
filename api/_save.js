// Saved conversations: only for people who said yes, only for the number of days they were told, and never in a crisis.
// Everything sits in the same Neon database, recordings included.
import {q,hmac} from './_db.js';
const ID=/^[\w-]{20,40}$/,VOICE_ROOM=100_000,TEXT_ROOM=100_000; // seconds of speech (about 800 MB) and messages, so the free 1 GB never fills up
export const consentOf=async v=>(await q('SELECT yes,voice,days FROM consents WHERE who=$1',[v.key]))[0]||null;
export const allowed=async(v,voice)=>{if(!v?.cfg.save||(voice&&!v.cfg.saveVoice))return null;const c=await consentOf(v);return c?.yes&&(!voice||c.voice)?c:null};
export const setConsent=(v,yes)=>q(`INSERT INTO consents(who,yes,voice,days) VALUES($1,$2::boolean,$3::boolean,$4::int) ON CONFLICT(who) DO UPDATE SET yes=$2::boolean,voice=$3::boolean,days=$4::int,at=now()`,[v.key,yes,v.cfg.saveVoice,v.cfg.keepDays]);
export const erase=async who=>{await q('DELETE FROM chats WHERE who=$1',[who]);await q('DELETE FROM voices WHERE who=$1',[who])};
const ids=a=>(Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&ID.test(x)).slice(0,12);
export async function drop(v,chat,voices){if(typeof chat==='string'&&ID.test(chat))await q('DELETE FROM chats WHERE id=$1 AND who=$2',[chat,v.key]);for(const i of ids(voices))await q('DELETE FROM voices WHERE id=$1 AND who=$2',[i,v.key])}

// Recordings are kept at telephone quality (8 kHz mu-law), a quarter of the size that arrives.
const BIAS=132;
function mu(s){const sign=s<0?128:0;s=Math.min(32635,Math.abs(s))+BIAS;const e=31-Math.clz32(s)-7;return~(sign|e<<4|s>>e+3&15)&255}
function linear(b){b=~b&255;const e=b>>4&7,s=((b&15)<<3)+BIAS<<e;return b&128?BIAS-s:s-BIAS}
export function pack(wav){const d=new DataView(wav),n=Math.floor((wav.byteLength-44)/4),o=Buffer.alloc(n);for(let i=0;i<n;i++)o[i]=mu((d.getInt16(44+i*4,true)+d.getInt16(46+i*4,true))/2|0);return o}
export function unpack(m){const b=Buffer.alloc(44+m.length*2);b.write('RIFF');b.writeUInt32LE(36+m.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(m.length*2,40);for(let i=0;i<m.length;i++)b.writeInt16LE(linear(m[i]),44+i*2);return b}
export async function keepVoice(v,wav,sec,id){if(!await allowed(v,true))return'';const [r]=await q('SELECT coalesce(sum(sec),0)::int s FROM voices');if(r.s+sec>VOICE_ROOM)return'';
  await q(`INSERT INTO voices(id,who,sec,data) VALUES($1,$2,$3::int,decode($4,'base64'))`,[id,v.key,sec,pack(wav).toString('base64')]);return id}
// Saves one question and its answer. Returns the chat id, or '' when nothing is kept.
export async function keepTurn(v,{chat,ask,a,voices,id}){const c=await allowed(v);if(!c){await drop(v,'',voices);return''}
  if((await q('SELECT count(*)::int n FROM messages'))[0].n>=TEXT_ROOM)return'';
  let to=typeof chat==='string'&&ID.test(chat)?(await q('UPDATE chats SET lang=$3 WHERE id=$1 AND who=$2 AND expires>now() RETURNING id',[chat,v.key,a.lang]))[0]?.id:'';
  if(!to){to=id;await q(`INSERT INTO chats(id,who,lang,expires) VALUES($1,$2,$3,now()+$4::int*interval '1 day')`,[to,v.key,a.lang,Math.min(c.days,v.cfg.keepDays)])}
  const [m]=await q(`INSERT INTO messages(chat,role,body) VALUES($1,'user',$2) RETURNING id`,[to,ask]);await q(`INSERT INTO messages(chat,role,body,verse) VALUES($1,'krishna',$2,$3)`,[to,a.reply,a.verse||'']);
  for(const i of ids(voices))await q('UPDATE voices SET chat=$1,msg=$2::int WHERE id=$3 AND who=$4 AND chat IS NULL',[to,m.id,i,v.key]);return to}
// On login, what a guest agreed to and said moves to their account.
export async function adopt(guest,user){await q('INSERT INTO consents(who,yes,voice,days) SELECT $2,yes,voice,days FROM consents WHERE who=$1 ON CONFLICT DO NOTHING',[guest,user]);
  if((await q('SELECT yes FROM consents WHERE who=$1',[user]))[0]?.yes===false)return erase(guest);
  await q('UPDATE chats SET who=$2 WHERE who=$1',[guest,user]);await q('UPDATE voices SET who=$2 WHERE who=$1',[guest,user])}
/* ---------- for the owner page ---------- */
const label=who=>(who[0]==='u'?'Member ':'Guest ')+hmac('name'+who).replace(/[^a-z0-9]/gi,'').slice(0,4).toUpperCase();
export async function list(before){const r=await q(`SELECT c.id,c.who,c.lang,c.created,to_char(c.created AT TIME ZONE 'Asia/Kolkata','DD Mon, HH12:MI AM') AS at,(SELECT left(body,140) FROM messages WHERE chat=c.id ORDER BY id LIMIT 1) first,(SELECT count(*)::int FROM messages WHERE chat=c.id AND role='user') n,(SELECT count(*)::int FROM voices WHERE chat=c.id) v FROM chats c WHERE c.expires>now() AND c.created<coalesce($1::timestamptz,now()+interval '1 minute') ORDER BY c.created DESC LIMIT 21`,[before||null]);
  return{chats:r.slice(0,20).map(({who,...c})=>({...c,name:label(who)})),more:r.length>20}}
export async function read(id){const m=await q('SELECT id,role,body,verse FROM messages WHERE chat=$1 ORDER BY id',[id]),v=await q('SELECT id,msg,sec FROM voices WHERE chat=$1 ORDER BY created',[id]);return m.map(x=>({...x,voices:v.filter(y=>y.msg===x.id).map(y=>({id:y.id,sec:y.sec}))}))}
export const sound=async id=>{const [r]=await q(`SELECT encode(data,'base64') d FROM voices WHERE id=$1 AND chat IS NOT NULL`,[id]);return r?unpack(Buffer.from(r.d,'base64')):null};
export const room=async()=>{const [r]=await q('SELECT (SELECT count(*)::int FROM chats WHERE expires>now()) chats,(SELECT coalesce(sum(sec),0)::int FROM voices) sec');return{...r,full:Math.min(100,Math.round(r.sec/VOICE_ROOM*100))}};
export const removeChat=id=>q('DELETE FROM chats WHERE id=$1',[id]);
