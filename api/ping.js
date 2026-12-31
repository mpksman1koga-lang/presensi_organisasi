import {sql,dbUrl,batas} from "./_lib.js";
export default async function handler(req,res){res.setHeader("Access-Control-Allow-Origin","*");
 let database="BELUM terhubung (SUPABASE_DB_URL kosong)",tabel="belum dicek";
 if(dbUrl()){try{await batas(sql`SELECT 1`,8000,"KONEKSI");database="terhubung";
   await batas(sql`SELECT id FROM settings WHERE id=1`,8000,"TABEL");tabel="bisa dibaca"}
  catch(e){const k="GAGAL, kode: "+(e.code||e.name);if(database==="terhubung")tabel=k;else database=k;console.error(e)}}
 res.status(200).json({server:"ok",database,tabel,versi:2})}
