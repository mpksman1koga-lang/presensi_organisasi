import postgres from "postgres";
import {createHash} from "crypto";
export const dbUrl=()=>process.env.SUPABASE_DB_URL||process.env.POSTGRES_URL||process.env.DATABASE_URL||"";
let _q;export const db=()=>{if(!_q){const u=new URL(dbUrl());u.search="";
 _q=postgres(u.toString(),{ssl:"require",prepare:false,max:1,idle_timeout:20,connect_timeout:8,fetch_types:false})}return _q};
export const sql=(...a)=>db()(...a);
export const batas=(p,ms,nama)=>{let t;return Promise.race([p,new Promise((_,j)=>{t=setTimeout(()=>{const q=_q;_q=null;q&&q.end({timeout:1}).catch(()=>{});j(Object.assign(new Error(nama),{code:"TIMEOUT_"+nama}))},ms)})]).finally(()=>clearTimeout(t))};
export const hash=p=>createHash("sha256").update(String(p)).digest("hex");
const DEF={sekolah:"SMA Negeri 1 Kotagajah",kepsek:"",nipKepsek:"",pembina:"",nipPembina:"",logo:"",lat:-4.9833294,lng:105.3296201,rad:120,passHash:hash(process.env.ADMIN_PASSWORD||"admin123")};
export const ORGS=["MPK","OSIS","PIK-R","ROHIS","ROHIN","ROKRIS","ROKAT","DIKSI","ENGLISH CLUB","KIR","MUNSSAGA","OLIMPIADE","PASKIB","PKS","PMR","PRAMUKA","ROBOTIK","SNIKERS","SULAM TAPIS"];
let ready=false;
async function init(){if(ready)return;
 // buat tabel hanya jika belum ada, agar tidak mengunci tabel di setiap start server
 const[t]=await sql`SELECT to_regclass('public.students') AS a,to_regclass('public.att') AS b,to_regclass('public.settings') AS c`;
 if(!(t.a&&t.b&&t.c)){
 await sql`CREATE TABLE IF NOT EXISTS students(nis text PRIMARY KEY,nisn text,nama text,kelas text,face jsonb)`;
 await sql`CREATE TABLE IF NOT EXISTS att(id serial PRIMARY KEY,nis text,nama text,kelas text,org text,ts bigint)`;
 await sql`CREATE TABLE IF NOT EXISTS settings(id int PRIMARY KEY,data jsonb)`;
 // RLS tanpa policy: tabel tertutup untuk API publik (anon) Supabase
 await sql`ALTER TABLE students ENABLE ROW LEVEL SECURITY`;
 await sql`ALTER TABLE att ENABLE ROW LEVEL SECURITY`;
 await sql`ALTER TABLE settings ENABLE ROW LEVEL SECURITY`;
 }
 await sql`INSERT INTO settings VALUES(1,${db().json(DEF)}) ON CONFLICT DO NOTHING`;ready=true}
export async function getSet(){const r=await sql`SELECT data FROM settings WHERE id=1`;return{...DEF,...r[0].data}}
export const fail=(m,c=400)=>{const e=new Error(m);e.code=c;throw e};
export const wrap=f=>async(req,res)=>{try{res.setHeader("Access-Control-Allow-Origin","*");res.setHeader("Access-Control-Allow-Headers","content-type,x-admin-user,x-admin-pass");res.setHeader("Access-Control-Allow-Methods","POST,OPTIONS");if(req.method==="OPTIONS")return res.status(204).end();if(req.method!=="POST")fail("Gunakan POST",405);if(!dbUrl())fail("Database belum terhubung. Di Vercel: Storage > Supabase > Connect, lalu Redeploy.",500);await batas(init(),10000,"INIT");await batas(f(req.body||{},req,res),15000,"QUERY")}catch(e){console.error(e);const ok=Number.isInteger(e.code);res.status(ok?e.code:500).json({error:ok?e.message:"Database error ("+(e.code||e.name)+"). Buka /api/ping."})}};
