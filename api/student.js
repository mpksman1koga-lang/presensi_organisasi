import {sql,db,getSet,wrap,fail,ORGS} from "./_lib.js";

// Jadwal absen (WIB). 0=Minggu ... 6=Sabtu
const JADWAL={1:["16:00","17:00"],2:["16:00","17:00"],3:["13:30","17:00"],4:["16:00","17:00"],5:["13:30","17:00"],6:["08:00","11:00"]};
function cekJadwal(){
 const d=new Date(Date.now()+7*36e5),j=JADWAL[d.getUTCDay()],t=d.toISOString().slice(11,16);
 if(!j)fail("Hari Minggu tidak ada absen.",403);
 if(t<j[0]||t>j[1])fail(`Di luar jam absen. Hari ini ${j[0]} - ${j[1]} WIB.`,403);
}

const dist=(a,b,c,d)=>{const R=6371000,r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const corr=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return s/Math.sqrt(x*y||1)};
const vecOk=v=>Array.isArray(v)&&v.length===576&&v.every(Number.isFinite)&&Math.sqrt(v.reduce((p,q)=>p+q*q,0)/v.length)>=15;

const BATAS=100; // meter dari titik lokasi
let kolom;
const siapkanKolom=()=>kolom??=sql`ALTER TABLE att ADD COLUMN IF NOT EXISTS ket text`;

export default wrap(async(b,req,res)=>{
 const st=await getSet();
 if(b.action==="info"){
  const n=await sql`SELECT count(*)::int AS n FROM students`,h=await sql`SELECT count(*)::int AS n FROM att WHERE (to_timestamp(ts/1000.0) AT TIME ZONE 'Asia/Jakarta')::date=(now() AT TIME ZONE 'Asia/Jakarta')::date`;
  return res.json({sekolah:st.sekolah,logo:st.logo,siswa:n[0].n,hadir:h[0].n});
 }
 const id=String(b.id||"").trim();if(!id)fail("NIS/NISN kosong");
 const r=await sql`SELECT nis,nama,kelas,face FROM students WHERE nis=${id} OR nisn=${id} LIMIT 1`;
 if(!r.length)fail("NIS/NISN tidak ditemukan",404);
 const s=r[0];
 if(b.action==="login")return res.json({nis:s.nis,nama:s.nama,kelas:s.kelas,face:!!s.face});
 if(b.action!=="absen")fail("Aksi tidak dikenal");

 cekJadwal();
 const{org,lat,lng,vec}=b;
 if(!ORGS.includes(org))fail("Organisasi tidak valid");
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)fail("Lokasi tidak valid");
 if(!Number(st.lat)&&!Number(st.lng))fail("Titik lokasi sekolah belum diatur admin.",409);
 const ket=dist(lat,lng,Number(st.lat),Number(st.lng))<=BATAS?"Dalam Sekolah":"Luar Sekolah";
 aw
