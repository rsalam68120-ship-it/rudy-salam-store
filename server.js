const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const app = express();
app.use(express.json());

const PATZ_API_ID = process.env.PATZ_API_ID;
const PATZ_API_KEY = process.env.PATZ_API_KEY;
function getSignature(){ return crypto.createHash('md5').update(PATZ_API_ID + PATZ_API_KEY).digest('hex'); }

// === TAMPILAN TOKO ===
app.get('/', (req,res)=>{
res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RUDY SALAM STORE</title><style>body{font-family:sans-serif;background:#0f172a;color:#fff;margin:0;padding:16px}h1{text-align:center;color:#facc15}h1 small{display:block;color:#fff;font-size:14px}.card{background:#1e293b;padding:14px;border-radius:12px;margin:10px 0}.card h3{margin:0 0 8px}.price{color:#4ade80;font-weight:bold}button{background:#facc15;border:0;padding:10px 14px;border-radius:8px;font-weight:bold;width:100%;margin-top:8px}input{width:100%;padding:10px;border-radius:8px;border:0;margin:6px 0;box-sizing:border-box}select{width:100%;padding:10px;border-radius:8px;margin:6px 0}</style></head><body><h1>RUDY SALAM STORE<small>Top Up Game Murah & Cepat - Harga Langsung Patzstore</small></h1><div style="background:#1e293b;padding:14px;border-radius:12px"><b>Cari Game:</b><input id="cari" placeholder="Ketik: Mobile Legends / Free Fire..." oninput="filter()"><br><label>Game:</label><select id="game" onchange="tampil()"></select><label>ID Game:</label><input id="uid" placeholder="Masukkan ID Game"><label>Server (khusus ML, kosongkan jika tidak ada):</label><input id="server" placeholder="Contoh: 1234"></div><div id="list">Loading harga dari Patzstore...</div><script>let all=[];async function load(){try{let r=await fetch('/api/produk');let j=await r.json();all=j.produk||[];let games=[...new Set(all.map(p=>(p.category||p.game||p.nama||'Game').toString()))];let sel=document.getElementById('game');sel.innerHTML=games.map(g=>'<option>'+g+'</option>').join('');tampil();}catch(e){document.getElementById('list').innerHTML='Gagal load harga. Cek API Key di Vercel.'}}function tampil(){let g=document.getElementById('game').value;let q=(document.getElementById('cari').value||'').toLowerCase();let f=all.filter(p=>((p.category||p.game||'')==g)&&((p.nama||p.name||'').toLowerCase().includes(q)));document.getElementById('list').innerHTML=f.length?f.map((p,i)=>'<div class="card"><h3>'+(p.nama||p.name)+'</h3><div class="price">Rp '+(p.harga||p.price||0).toLocaleString('id-ID')+'</div><button onclick="order(\\''+(p.id||p.service_id)+'\\')">BELI SEKARANG</button></div>').join(''):'Tidak ada produk.'}function filter(){tampil()}async function order(id){let uid=document.getElementById('uid').value;if(!uid)return alert('Isi ID Game dulu!');let sv=document.getElementById('server').value;let r=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:id,target_id:uid,target_server:sv})});let j=await r.json();alert(j.message||'Order diproses!')}load();</script></body></html>`);
});

// === API HARGA ===
app.get('/api/produk', async (req,res)=>{
  try{
    const patz = await axios.post('https://patzstorejambi.com/api/service',{api_id:PATZ_API_ID,api_key:PATZ_API_KEY,signature:getSignature()});
    res.json({success:true, produk: patz.data.data});
  }catch(e){ res.json({success:false, message:'Gagal ambil harga'}); }
});

// === API ORDER ===
app.post('/api/order', async (req,res)=>{
  const {service_id,target_id,target_server}=req.body;
  const order_id='RS'+Date.now();
  try{
    const patz = await axios.post('https://patzstorejambi.com/api/order',{api_id:PATZ_API_ID,api_key:PATZ_API_KEY,order_id,service_id,target_id,target_server,signature:getSignature()});
    if(patz.data.status===false) return res.json({success:false,message:patz.data.message});
    res.json({success:true,message:'Order berhasil! ID: '+order_id, data:patz.data});
  }catch(e){ res.json({success:false,message:'Gagal order, cek saldo Patzstore!'}); }
});

if(require.main===module){ const PORT=process.env.PORT||3000; app.listen(PORT,()=>console.log('Jalan '+PORT)); }
module.exports=app;
