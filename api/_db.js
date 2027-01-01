// Who is asking, what they have used today, and the limits. All of it lives in your Neon database.
// With no database connected, `on` is false and the app runs as before, without login or limits.
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {json} from './_sarvam.js';
const DB=process.env.DATABASE_URL||process.env.POSTGRES_URL||'';
export const on=!!DB;
export const DEFAULTS={free:3,freePuja:1,voice:5,text:10,puja:1,budget:100,freePerIp:20,listenMin:10,otpDay:200,pauseVoice:false,pauseApp:false,save:true,saveVoice:true,keepDays:90};
const SECRET=process.env.SESSION_SECRET||createHash('sha256').update('sannidhi'+DB).digest('hex');
export const hmac=s=>createHmac('sha256',SECRET).update(s).digest('base64url');
export const sha=s=>createHash('sha256').update(s).digest('hex');
export const rand=(n=24)=>randomBytes(n).toString('base64url');
export const today=(back=0)=>new Date(Date.now()+5.5*36e5-back*864e5).toISOString().slice(0,10); // India time

let client,ready;
async function raw(t,p=[]){if(!client){const {neon}=await import('@neondatabase/serverless');client=neon(DB)}return client.query(t,p)}
const TABLES=`DO $$ BEGIN PERFORM pg_advisory_xact_lock(7261);
CREATE TABLE IF NOT EXISTS settings(id int PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS users(id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,phone text UNIQUE NOT NULL,created timestamptz NOT NULL DEFAULT now(),seen timestamptz NOT NULL DEFAULT now(),blocked boolean NOT NULL DEFAULT false,extra int NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(hash text PRIMARY KEY,user_id int NOT NULL REFERENCES users ON DELETE CASCADE,expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS usage(who text,day text,voice int NOT NULL DEFAULT 0,text int NOT NULL DEFAULT 0,puja int NOT NULL DEFAULT 0,sec int NOT NULL DEFAULT 0,names int NOT NULL DEFAULT 0,care int NOT NULL DEFAULT 0,otp int NOT NULL DEFAULT 0,at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(who,day));
CREATE TABLE IF NOT EXISTS totals(day text PRIMARY KEY,voice int NOT NULL DEFAULT 0,text int NOT NULL DEFAULT 0,puja int NOT NULL DEFAULT 0,sec int NOT NULL DEFAULT 0,chars int NOT NULL DEFAULT 0,tokens int NOT NULL DEFAULT 0,otp int NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS otps(id text PRIMARY KEY,phone text NOT NULL,ref text NOT NULL,tries int NOT NULL DEFAULT 0,used boolean NOT NULL DEFAULT false,created timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS tickets(id text PRIMARY KEY,who text NOT NULL,budget int NOT NULL,created timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS consents(who text PRIMARY KEY,yes boolean NOT NULL,voice boolean NOT NULL,days int NOT NULL,at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS chats(id text PRIMARY KEY,who text NOT NULL,lang text NOT NULL,created timestamptz NOT NULL DEFAULT now(),expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS messages(id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,chat text NOT NULL REFERENCES chats ON DELETE CASCADE,role text NOT NULL,body text NOT NULL,verse text NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS voices(id text PRIMARY KEY,who text NOT NULL,chat text REFERENCES chats ON DELETE CASCADE,msg int,sec int NOT NULL,data bytea NOT NULL,created timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS chats_who ON chats(who);CREATE INDEX IF NOT EXISTS chats_created ON chats(created);CREATE INDEX IF NOT EXISTS messages_chat ON messages(chat);CREATE INDEX IF NOT EXISTS voices_chat ON voices(chat);CREATE INDEX IF NOT EXISTS voices_who ON voices(who);
END $$`;
export async function q(t,p){
  try{ready??=raw(TABLES).catch(e=>{ready=undefined;throw e});await ready;return await raw(t,p)}
  catch(e){console.error('database',e.message);throw Object.assign(new Error('the app is resting for a moment, please try again'),{status:503})}
}
// Expired conversations and old counts are cleared every day, and whenever someone logs in.
export const tidy=()=>Promise.all([q('DELETE FROM chats WHERE expires<now()'),q(`DELETE FROM voices WHERE chat IS NULL AND created<now()-interval '1 hour'`),q(`DELETE FROM consents WHERE who LIKE 'g:%' AND at<now()-interval '400 days'`),q(`DELETE FROM otps WHERE created<now()-interval '2 days'`),q(`DELETE FROM tickets WHERE created<now()-interval '1 day'`),q(`DELETE FROM sessions WHERE expires<now()`),q(`DELETE FROM usage WHERE at<now()-CASE WHEN day='ever' THEN interval '180 days' ELSE interval '30 days' END`)]).catch(()=>{});

/* ---------- what it costs ---------- */
// Rupees, before GST: voice per character, listening per second, AI text per token, one OTP. Change these if the price lists change.
const PRICE={chars:.002,sec:.49/60,tokens:.000015,otp:.2};
export const rupees=t=>Object.entries(PRICE).reduce((s,[k,v])=>s+(t?.[k]||0)*v,0);
export const add=(o,day=today())=>{const k=Object.keys(o);return q(`INSERT INTO totals(day,${k}) VALUES($1,${k.map((_,i)=>`$${i+2}::int`)}) ON CONFLICT(day) DO UPDATE SET ${k.map((c,i)=>`${c}=totals.${c}+$${i+2}::int`)}`,[day,...k.map(c=>Math.ceil(o[c]))])};

/* ---------- who is asking ---------- */
const cookie=(n,v,days)=>`${n}=${v}; Path=/; Max-Age=${Math.round(days*86400)}; HttpOnly; SameSite=Lax${process.env.VERCEL?'; Secure':''}`;
export const sessionCookie=(t,days=90)=>cookie('sid',t,days);
export async function visitor(req){
  const c=Object.fromEntries((req.headers.get('cookie')||'').split(/;\s*/).map(x=>x.split(/=(.*)/s).slice(0,2))),day=today();
  const sid=/^[\w-]{20,60}$/.test(c.sid||'')?c.sid:'',had=/^[\w-]{20,40}$/.test(c.gid||'');
  const [r]=await q(`SELECT (SELECT data FROM settings WHERE id=1) cfg,(SELECT row_to_json(t) FROM totals t WHERE day=$1) tot,(SELECT row_to_json(u) FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.hash=$2 AND s.expires>now()) usr`,[day,sha(sid||'none')]);
  const gid=had?c.gid:rand(18),user=r.usr||null;
  return{user,sid,day,cfg:{...DEFAULTS,...r.cfg},tot:r.tot,ip:'i:'+hmac('ip'+(req.headers.get('x-forwarded-for')||'local').split(',')[0].trim()).slice(0,22),
    key:user?'u:'+hmac('u'+user.phone).slice(0,22):'g:'+gid,span:user?day:'ever',cookies:had||user?[]:[cookie('gid',gid,365)]}}
export const isAdmin=u=>!!u&&(process.env.ADMIN_PHONE||'').split(',').map(p=>phoneOf(p)).filter(Boolean).includes(u.phone);
export const phoneOf=s=>{const d=String(s||'').replace(/\D/g,'').replace(/^(?:0+|91(?=\d{10}$))/,'');return /^[6-9]\d{9}$/.test(d)?d:''};
export const reply=(o,v,status=200,more=[])=>{const r=json(o,status);for(const c of [...(v?.cookies||[]),...more])r.headers.append('set-cookie',c);return r};

/* ---------- limits ---------- */
const SAY={login:'Log in with your mobile number to go on. It is free.',limit:'Krishna has given you all of today\'s answers. Sit with what he said, and come back tomorrow.',
  full:'Krishna has finished his answers for today. Please come back tomorrow.',paused:'Sannidhi is resting for a little while. Please come back soon.',blocked:'This number cannot use Sannidhi right now.',
  puja:'Today\'s puja is complete. You can play the same one again, or come back tomorrow for a new one.',listen:'You have spoken for as long as today allows. You can still type to Krishna.'};
export const gate=code=>Object.assign(new Error(SAY[code]),{gate:code,status:code==='login'?401:429});
const COLS=new Set(['voice','text','puja','sec','names','care','otp']);
// Adds n only if the result stays within the limit. One statement, so two taps at once cannot both slip through.
export async function take(who,day,col,limit,n=1){if(!COLS.has(col))throw new Error('bad column');if(limit<n)return false;
  return(await q(`INSERT INTO usage(who,day,${col}) VALUES($1,$2,$3::int) ON CONFLICT(who,day) DO UPDATE SET ${col}=usage.${col}+$3::int,at=now() WHERE usage.${col}+$3::int<=$4::int RETURNING who`,[who,day,n,limit])).length>0}
export const giveBack=(who,day,col,n=1)=>COLS.has(col)&&q(`UPDATE usage SET ${col}=greatest(0,${col}-$3::int) WHERE who=$1 AND day=$2`,[who,day,n]);
export function open(v){if(v.cfg.pauseApp)throw gate('paused');if(v.user?.blocked)throw gate('blocked');if(rupees(v.tot)>=v.cfg.budget)throw gate('full')}
// Takes one answer. Returns how Krishna replies (voice or text) and a way to hand the answer back if it fails.
export async function takeAnswer(v,wantVoice){open(v);const c=v.cfg,speak=wantVoice&&!c.pauseVoice,back=(...a)=>()=>giveBack(...a);
  if(!v.user){if(!await take(v.key,'ever','voice',c.free))throw gate('login');
    if(!await take(v.ip,v.day,'voice',c.freePerIp)){await giveBack(v.key,'ever','voice');throw gate('login')}
    return{voice:speak,undo:()=>Promise.all([giveBack(v.key,'ever','voice'),giveBack(v.ip,v.day,'voice')])}}
  if(speak){if(await take(v.key,v.day,'voice',c.voice))return{voice:true,undo:back(v.key,v.day,'voice')};
    if(v.user.extra>0&&(await q('UPDATE users SET extra=extra-1 WHERE id=$1 AND extra>0 RETURNING id',[v.user.id])).length)return{voice:true,undo:()=>q('UPDATE users SET extra=extra+1 WHERE id=$1',[v.user.id])}}
  if(await take(v.key,v.day,'text',c.text+(c.pauseVoice?c.voice:0)))return{voice:false,undo:back(v.key,v.day,'text')};
  throw gate('limit')}
export async function takePuja(v){open(v);if(v.cfg.pauseVoice)throw gate('paused');const c=v.cfg;
  if(v.user){if(!await take(v.key,v.day,'puja',c.puja))throw gate('puja');return()=>giveBack(v.key,v.day,'puja')}
  if(!await take(v.key,'ever','puja',c.freePuja))throw gate('login');
  if(!await take(v.ip,v.day,'puja',c.freePerIp)){await giveBack(v.key,'ever','puja');throw gate('login')}
  return()=>Promise.all([giveBack(v.key,'ever','puja'),giveBack(v.ip,v.day,'puja')])}
// What the app shows about this person. Never includes the full number.
export async function account(v){const c=v.cfg,[u={}]=await q('SELECT * FROM usage WHERE who=$1 AND day=$2',[v.key,v.span]),[x]=v.user?await q('SELECT extra FROM users WHERE id=$1',[v.user.id]):[],[s]=await q('SELECT yes FROM consents WHERE who=$1',[v.key]),n=(a,b)=>Math.max(0,a-(b||0));
  return{on:true,in:!!v.user,phone:v.user?'••••••'+v.user.phone.slice(-4):'',admin:isAdmin(v.user),sec:u.sec||0,save:{on:c.save,voice:c.saveVoice,days:c.keepDays,yes:s?s.yes:null},left:v.user?{voice:(c.pauseVoice?0:n(c.voice,u.voice))+(x?.extra||0),text:n(c.text+(c.pauseVoice?c.voice:0),u.text),puja:n(c.puja,u.puja)}:{voice:n(c.free,u.voice),text:0,puja:n(c.freePuja,u.puja)}}}
