import { MOCK_UNITS } from '../data/mockData'
const USE_MOCK = true

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4000/api/v1'

function getToken () {
  return localStorage.getItem('kontrakhub_token')
}

export function setToken (token) {
  if (token) {
    localStorage.setItem('kontrakhub_token', token)
  } else {
    localStorage.removeItem('kontrakhub_token')
  }
}

async function request (endpoint, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...options.headers
  }

  const response = await fetch(API_BASE_URL + endpoint, {
    ...options,
    headers
  })

  const payload = await response.json()

  if (!response.ok || !payload.sukses) {
    throw new Error(payload.pesan || 'Terjadi kesalahan pada server')
  }

  return payload
}

export async function login (email, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
  setToken(res.data.token)
  return res.data.pengguna
}

export async function getCurrentUser () {
  const token = getToken()
  if (!token) {
    return null
  }

  try {
    const res = await request('/auth/me')
    return res.data
  } catch {
    return null
  }
}

export function logout () {
  setToken(null)
}

export async function getDashboard (periode) {
  if (!USE_MOCK) {
    const res = await request('/dashboard?periode=' + periode)
    return res.data
  }

  const terisi = MOCK_UNITS.filter(u => u.status === 'terisi')
  const kosong = MOCK_UNITS.filter(u => u.status === 'kosong')
  const lunas = MOCK_UNITS.filter(
    u => u.pembayaran && u.pembayaran.status === 'lunas'
  )
  const belum = MOCK_UNITS.filter(
    u => u.pembayaran && u.pembayaran.status === 'belum_bayar'
  )

  const totalTagihan = terisi.reduce(
    (total, u) => total + (u.hargaPerBulan || 0),
    0
  )
  const totalLunas = lunas.reduce(
    (total, u) => total + (u.pembayaran.nominal || 0),
    0
  )
  const totalBelum = belum.reduce(
    (total, u) => total + (u.pembayaran.nominal || 0),
    0
  )

  return {
    total_unit: MOCK_UNITS.length,
    unit_terisi: terisi.length,
    unit_kosong: kosong.length,
    perlu_konfirmasi: MOCK_UNITS.filter(u => u.perluKonfirmasi).length,
    masa_sewa_mendekati_akhir: MOCK_UNITS.filter(
      u => u.sewa && u.sewa.sisaHari <= 10
    ).length,
    total_tagihan: totalTagihan,
    total_lunas: totalLunas,
    total_belum_lunas: totalBelum,
    total_terlambat: 0,
    units: MOCK_UNITS.map(u => ({
      id_unit: u.idUnit,
      kode_unit: u.kodeUnit,
      harga_per_bulan: u.hargaPerBulan,
      status: u.status,
      kondisi: u.kondisi,
      perlu_konfirmasi: u.perluKonfirmasi
    })),
    reminders: belum.map(u => ({
      jenis: 'pembayaran',
      kode_unit: u.kodeUnit,
      nama: u.penyewa.nama,
      tanggal: u.sewa.tanggalSelesai,
      sisa_hari: u.sewa.sisaHari,
      id: u.idUnit
    }))
  }
}

export async function getWhatsapp (jenis, id) {
  const res = await request('/whatsapp/' + jenis + '/' + id)
  return res.data
}

let mockUnits = [...MOCK_UNITS]

export async function getUnits () {
  if (!USE_MOCK) {
    const res = await request('/unit')
    return res.data
  }

  return mockUnits.map(u => ({
    id_unit: u.idUnit,
    kode_unit: u.kodeUnit,
    harga_per_bulan: u.hargaPerBulan,
    lebar_unit: u.lebarUnit,
    status: u.status,
    kondisi: u.kondisi,
    perlu_konfirmasi: u.perluKonfirmasi
  }))
}

export async function addUnit (data) {
  if (!USE_MOCK) {
    const res = await request('/unit', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    return res.data
  }

  const baru = {
    idUnit: Math.max(...mockUnits(u => u.idUnit)) + 1,
    kodeUnit: data.kode_unit,
    hargaPerBulan: Number(data.harga_per_bulan),
    kamarTidur: 1,
    kamarMandi: 1,
    dapur: 1,
    lebarUnit: data.lebar_unit,
    status: data.status,
    kondisi: 'Baik',
    perrluKonfirmasi: false,
    penyewa: null,
    sewa: null,
    pembayaran: null
  }

  mockUnits = [...mockUnits, baru]
  return baru
}

export async function updateUnit (id, data) {
  if (!USE_MOCK) {
    const res = await request('/unit/' + id, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
    return res.data
  }

  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== id) return u
    return {
      ...u,
      kodeUnit: data.kode_unit,
      hargaPerBulan: Number(data.harga_per_bulan),
      lebarUnit: data.lebar_unit,
      status: data.status
    }
  })
  return mockUnits.find(u => u.idUnit === id)
}

export async function deleteUnit (id) {
  if (!MOCK_UNITS) {
    const res = await request('/unit' + id, {
      methode: 'DELETE'
    })
    return res.data
  }

  mockUnits = mockUnits.filter(u => u.idUnit !== id)
  return { id_unit: id }
}
