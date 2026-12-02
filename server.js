const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const app = express();
app.use(express.json());

const PATZ_API_ID = process.env.PATZ_API_ID;
const PATZ_API_KEY = process.env.PATZ_API_KEY;

function getSignature() {
  return crypto.createHash('md5').update(PATZ_API_ID + PATZ_API_KEY).digest('hex');
}

// 1. AMBIL HARGA LANGSUNG DARI PATZSTORE - SAMAIN PERSIS
app.get('/api/produk', async (req, res) => {
  try {
    const patz = await axios.post('https://patzstorejambi.com/api/service', {
      api_id: PATZ_API_ID,
      api_key: PATZ_API_KEY,
      signature: getSignature()
    });
    // Harga di sini PERSIS sama kayak Patzstore, gak ada markup
    res.json({ success: true, produk: patz.data.data });
  } catch (e) {
    console.log('GAGAL AMBIL PRODUK:', e.message);
    res.json({ success: false, message: 'Gagal ambil harga dari Patzstore' });
  }
});

// 2. ORDER KE PATZSTORE - UDAH DIBENERIN BUG-NYA
app.post('/api/order', async (req, res) => {
  const { service_id, target_id, target_server } = req.body;
  const order_id = 'RS' + Date.now();

  try {
    const patz = await axios.post('https://patzstorejambi.com/api/order', {
      api_id: PATZ_API_ID,
      api_key: PATZ_API_KEY,
      order_id: order_id,
      service_id: service_id,
      target_id: target_id,
      target_server: target_server,
      signature: getSignature()
    });

    console.log('Hasil Patzstore:', patz.data);

    // Kalau Patzstore bilang gagal, kita juga bilang gagal
    if (patz.data.status === false || patz.data.status === 'gagal') {
      return res.json({ success: false, message: patz.data.message || 'Gagal order ke Patzstore' });
    }

    res.json({ success: true, message: 'Order berhasil diteruskan ke Patzstore!', order_id, data: patz.data });

  } catch (e) {
    // INI YANG UDAH DIBENERIN - TADINYA success: true, SEKARANG success: false
    console.log('GAGAL KE PATZSTORE:', e.response?.data || e.message);
    res.json({ success: false, message: 'Gagal order ke Patzstore, cek saldo / kode lagi!' });
  }
});

// 3. CEK STATUS ORDER
app.post('/api/status', async (req, res) => {
  const { order_id } = req.body;
  try {
    const patz = await axios.post('https://patzstorejambi.com/api/status', {
      api_id: PATZ_API_ID,
      api_key: PATZ_API_KEY,
      order_id: order_id,
      signature: getSignature()
    });
    res.json({ success: true, data: patz.data });
  } catch (e) {
    res.json({ success: false, message: 'Gagal cek status' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server jalan di port ' + PORT));
