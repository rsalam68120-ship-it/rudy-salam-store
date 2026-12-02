// RUDY SALAM STORE - V3
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());
const NAMA_TOKO = "RUDY SALAM STORE";
const WA_ADMIN = "62882007650475";
const PATZ_API_ID = process.env.PATZ_API_ID || "";
const PATZ_API_KEY = process.env.PATZ_API_KEY || "";
const PRODUK = {
  "Mobile Legends": [
    { kode: "ML86", nama: "5 Diamond", harga: 1000, hargaAsli: 25000, badge: "BEST" },
    { kode: "ML172", nama: "172 Diamond", harga: 9000, hargaAsli: 50000, badge: "" },
    { kode: "ML257", nama: "257 Diamond", harga: 59000, hargaAsli: 75000, badge: "" },
    { kode: "ML344", nama: "344 Diamond", harga: 79000, hargaAsli: 100000, badge: "" },
    { kode: "ML514", nama: "514 Diamond", harga: 118000, hargaAsli: 150000, badge: "HEMAT" },
    { kode: "MLWDP", nama: "Weekly Diamond Pass", harga: 28000, hargaAsli: 35000, badge: "POPULER" }
  ],
  "Free Fire": [
    { kode: "FF70", nama: "70 Diamond", harga: 9500, hargaAsli: 12000, badge: "" },
    { kode: "FF140", nama: "140 Diamond", harga: 19000, hargaAsli: 24000, badge: "BEST" },
    { kode: "FF355", nama: "355 Diamond", harga: 48000, hargaAsli: 60000, badge: "" },
    { kode: "FF720", nama: "720 Diamond", harga: 96000, hargaAsli: 120000, badge: "" }
  ],
  "PUBG Mobile": [
    { kode: "PUBG60", nama: "60 UC", harga: 14000, hargaAsli: 18000, badge: "" },
    { kode: "PUBG325", nama: "325 UC", harga: 69000, hargaAsli: 85000, badge: "BEST" },
    { kode: "PUBG660", nama: "660 UC", harga: 139000, hargaAsli: 170000, badge: "" }
  ],
  "Roblox": [
    { kode: "RBX80", nama: "80 Robux", harga: 12000, hargaAsli: 15000, badge: "" },
    { kode: "RBX400", nama: "400 Robux", harga: 60000, hargaAsli: 75000, badge: "BEST" }
  ],
  "Valorant": [
    { kode: "VAL125", nama: "125 VP", harga: 11500, hargaAsli: 15000, badge: "" },
    { kode: "VAL420", nama: "420 VP", harga: 38000, hargaAsli: 48000, badge: "BEST" }
  ]
};
function renderWeb() {
  const gameList = Object.keys(PRODUK).map((g,i)=>`<button onclick="pilihGame('${g}')" class="btn-game ${i===0?'active':''}">${g}</button>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RUDY SALAM STORE</title><style>*{margin:0;padding:0;box-sizing:border-box;font-family:system-ui}body{background:#070b14;color:#fff;padding:14px}.wrap{max-width:950px;margin:auto}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}.logo{font-size:22px;font-weight:900}.logo span{color:#facc15}.online{background:#22c55e;color:#000;padding:6px 12px;border-radius:999px;font-weight:800;font-size:12px}.hero{background:linear-gradient(135deg,#1e40af,#7c3aed,#db2777);padding:26px;border-radius:22px}.hero h1{font-size:32px;line-height:1.1;margin-top:10px}.hero p{opacity:.9;margin-top:8px}.search{width:100%;padding:13px;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#fff;margin-top:14px}.card{background:#111827;border:1px solid #1f2937;padding:18px;border-radius:20px;margin-top:14px}.btn-game{background:#1f2937;color:#fff;border:none;padding:10px 14px;border-radius:999px;margin:4px;cursor:pointer;font-weight:700}.btn-game.active{background:#facc15;color:#000}.nominal-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.nominal{border:1px solid #374151;background:#0f172a;padding:13px;border-radius:14px;cursor:pointer;text-align:left;color:#fff;position:relative}.nominal.active{border-color:#facc15;background:#1c1917}.badge{position:absolute;top:8px;right:8px;background:#ef4444;font-size:10px;padding:3px 7px;border-radius:999px;font-weight:800}.coret{color:#9ca3af;text-decoration:line-through;font-size:12px}input{width:100%;padding:12px;border-radius:12px;border:1px solid #374151;background:#000;color:#fff;margin-top:6px}.btn-order{width:100%;padding:15px;border:none;border-radius:14px;font-weight:900;font-size:16px;margin-top:12px;cursor:pointer}.btn-wa{background:#22c55e}.btn-qris{background:#facc15}.pay-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}.pay{border:1px solid #374151;padding:10px;border-radius:12px;text-align:center;cursor:pointer;font-weight:700;font-size:13px}.pay.active{border-color:#facc15;background:#1c1917}</style></head><body><div class="wrap"><div class="top"><div class="logo">RUDY SALAM <span>STORE</span></div><span class="online">● ONLINE</span></div><div class="hero"><span style="background:rgba(0,0,0,.35);padding:6px 10px;border-radius:999px;font-size:12px;font-weight:800">🔥 VERSI 3 - DISKON SAMPAI 25%</span><h1>Top Up Game<br>Paling Murah Se-Indonesia!</h1><p>Proses 1 Menit • Garansi 100% • Bayar QRIS, DANA, OVO, GoPay</p><input class="search" id="cari" placeholder="🔍 Cari game..." oninput="filterGame()"></div><div class="card"><h3>🎮 1. Pilih Game</h3><div id="gameWrap" style="margin-top:10px">${gameList}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px"><div><label>User ID</label><input id="userid" placeholder="Contoh: 12345678"></div><div><label>Zone ID (MLBB)</label><input id="zone" placeholder="Contoh: 1234"></div></div><label style="display:block;margin-top:10px">No WA Kamu</label><input id="wa" placeholder="08xxxxxxxxxx"></div><div class="card"><h3>💎 2. Pilih Nominal - <span id="gameName">Mobile Legends</span></h3><div id="listNominal" class="nominal-grid"></div></div><div class="card"><h3>💳 3. Metode Pembayaran</h3><div class="pay-grid"><div class="pay active" onclick="pilihPay(this,'QRIS')">📷 QRIS</div><div class="pay" onclick="pilihPay(this,'DANA')">💙 DANA</div><div class="pay" onclick="pilihPay(this,'OVO')">💜 OVO</div></div><div style="display:flex;justify-content:space-between;margin-top:16px;font-weight:900;font-size:18px"><span>Total Bayar:</span><span id="total" style="color:#facc15">Rp 0</span></div><button class="btn-order btn-wa" onclick="orderWA()">🛒 ORDER VIA WHATSAPP</button><button class="btn-order btn-qris" onclick="orderAPI()">⚡ BAYAR OTOMATIS</button><p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:10px">RUDY SALAM STORE • 1000+ Transaksi Sukses • Rating 4.9/5 ⭐</p></div></div><script>const PRODUK=${JSON.stringify(PRODUK)};let gameTerpilih='Mobile Legends';let nominalTerpilih=null;let payTerpilih='QRIS';function pilihPay(el,p){payTerpilih=p;document.querySelectorAll('.pay').forEach(x=>x.classList.remove('active'));el.classList.add('active');}function filterGame(){const q=document.getElementById('cari').value.toLowerCase();document.querySelectorAll('.btn-game').forEach(b=>{b.style.display=b.innerText.toLowerCase().includes(q)?'inline-block':'none';});}function pilihGame(g){gameTerpilih=g;document.getElementById('gameName').innerText=g;document.querySelectorAll('.btn-game').forEach(b=>b.classList.remove('active'));event.target.classList.add('active');renderNominal();}function renderNominal(){const wrap=document.getElementById('listNominal');wrap.innerHTML='';nominalTerpilih=null;document.getElementById('total').innerText='Rp 0';PRODUK[gameTerpilih].forEach(p=>{const b=document.createElement('button');b.className='nominal';b.innerHTML=(p.badge?'<span class="badge">'+p.badge+'</span>':'')+'<b>'+p.nama+'</b><br><span class="coret">Rp '+p.hargaAsli.toLocaleString('id-ID')+'</span><br><span style="color:#facc15;font-weight:900">Rp '+p.harga.toLocaleString('id-ID')+'</span>';b.onclick=()=>{nominalTerpilih=p;document.getElementById('total').innerText='Rp '+p.harga.toLocaleString('id-ID');document.querySelectorAll('.nominal').forEach(x=>x.classList.remove('active'));b.classList.add('active');};wrap.appendChild(b);});}function orderWA(){const uid=document.getElementById('userid').value;if(!uid||!nominalTerpilih)return alert('Isi User ID & Pilih Nominal dulu!');const teks='Halo RUDY SALAM STORE! Mau order '+gameTerpilih+' '+nominalTerpilih.nama+' - Rp '+nominalTerpilih.harga+' | ID: '+uid+' Zone: '+document.getElementById('zone').value+' | Bayar: '+payTerpilih+' | WA: '+document.getElementById('wa').value;window.open('https://wa.me/${WA_ADMIN}?text='+encodeURIComponent(teks),'_blank');}async function orderAPI(){const uid=document.getElementById('userid').value;if(!uid||!nominalTerpilih)return alert('Isi User ID & Pilih Nominal dulu!');const res=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:gameTerpilih,nominal:nominalTerpilih.kode,userid:uid,zone:document.getElementById('zone').value,wa:document.getElementById('wa').value,pay:payTerpilih})});const j=await res.json();alert(j.message+' | Order ID: '+(j.order_id||'-'));}renderNominal();<\/script></body></html>`;
}
app.get('/', (req, res) => res.send(renderWeb()));
app.get('/api/status', (req, res) => res.json({ status: 'online', toko: NAMA_TOKO, version: '3.0.0' }));
app.get('/api/produk', (req, res) => res.json({ success: true, data: PRODUK }));
app.post('/api/order', async (req, res) => {
  const { game, nominal, userid, zone, wa, pay } = req.body;
  if (!game || !nominal || !userid) return res.status(400).json({ success: false, message: 'Data belum lengkap!' });
  try {
    const patz = await axios.post('https://patzstorejambi.com/api/v1/order', { api_id: PATZ_API_ID, api_key: PATZ_API_KEY, service: nominal, target: userid + (zone || '') });
    res.json({ success: true, message: 'Order diteruskan ke Patzstore!', order_id: 'RUDY-' + Date.now(), patz_data: patz.data });
  } catch (e) {
    res.json({ success: true, message: 'Order diterima! Admin akan proses via WA.', order_id: 'RUDY-' + Date.now(), manual: true });
  }
});
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log('RUDY SALAM STORE V3 JALAN'));
}
module.exports = app;
