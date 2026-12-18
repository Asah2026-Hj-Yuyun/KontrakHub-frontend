import { MOCK_UNITS } from '../data/mockData'
const USE_MOCK = false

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
    perlu_konfirmasi: u.perluKonfirmasi,
    nama_penyewa: u.penyewa ? u.penyewa.nama : null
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
    perluKonfirmasi: false,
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
    const res = await request('/unit/' + id, {
      methode: 'DELETE'
    })
    return res.data
  }

  mockUnits = mockUnits.filter(u => u.idUnit !== id)
  return { id_unit: id }
}

let mockKondisi = mockUnits.map(u => ({
  id_kondisi: u.idUnit,
  id_unit: u.idUnit,
  kode_unit: u.kodeUnit,
  kondisi: u.kondisi,
  catatan: '',
  tanggal: null,
  perlu_konfirmasi: u.perluKonfirmasi
}))

export async function getKondisi () {
  if (!USE_MOCK) {
    const res = await request('/dashboard')
    return (res.data?.units || []).map(u => ({
      id_kondisi: u.id_unit,
      id_unit: u.id_unit,
      kode_unit: u.kode_unit,
      kondisi: u.kondisi || 'Belum diperiksa',
      hunian: u.hunian || u.status,
      catatan: u.catatan || '',
      perlu_konfirmasi: Boolean(u.perlu_konfirmasi)
    }))
  }
  return [...mockKondisi]
}

export async function addKondisi (data) {
  if (!USE_MOCK) {
    const unitId = data.id_unit || data.unit_id
    const res = await request('/kondisi-unit/' + unitId, {
      method: 'POST',
      body: JSON.stringify(data)
    })
    return res.data
  }

  const unit = mockUnits.find(u => u.idUnit === Number(data.unit_id))
  if (!unit) {
    throw new Error('Unit tidak ditemukan')
  }

  const sekarang = new Date()
  const bulan = String(sekarang.getMonth() + 1).padStart(2, '0')
  const hari = String(sekarang.getDate()).padStart(2, '0')
  const tanggal = sekarang.getFullYear() + '-' + bulan + '-' + hari
  const baru = {
    id_kondisi: Math.max(...mockKondisi.map(k => k.id_kondisi), 0) + 1,
    id_unit: unit.idUnit,
    kode_unit: unit.kodeUnit,
    kondisi: data.kondisi,
    catatan: data.catatan || '',
    tanggal: data.tanggal || tanggal,
    perlu_konfirmasi: true
  }

  mockKondisi = [baru, ...mockKondisi]
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unit.idUnit) return u
    return { ...u, kondisi: data.kondisi, perluKonfirmasi: true }
  })
  return baru
}

export async function konfirmasiKondisi (id) {
  if (!USE_MOCK) {
    const res = await request('/kondisi-unit/' + id + '/konfimrasi', {
      method: 'PATCH'
    })
    return res.data
  }
  mockKondisi = mockKondisi.map(k => {
    if (k.id_kondisi !== id) return k
    return { ...k, perlu_konfirmasi: false }
  })

  const laporan = mockKondisi.find(k => k.id_kondisi === id)
  if (laporan) {
    const masihPerlu = mockKondisi.some(
      k => k.id_unit === laporan.id_unit && k.perlu_konfirmasi
    )
    mockUnits = mockUnits.map(u => {
      if (u.idUnit !== laporan.id_unit) return u
      return { ...u, perluKonfirmasi: masihPerlu }
    })
  }
  return laporan
}

export async function deleteKondisi (id) {
  if (!USE_MOCK) {
    const res = await request('/kondisi-unit/' + id, {
      method: 'DELETE'
    })
    return res.data
  }
  mockKondisi = mockKondisi.filter(k => k.id_kondisi !== id)
  return { id_kondisi: id }
}

function hitungSisaHari (tanggalSelesai) {
  const selesai = new Date(tanggalSelesai + 'T00:00:00')
  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)
  return Math.round((selesai - hariIni) / 86400000)
}
function buatDaftarPenyewa () {
  return mockUnits
    .filter(u => u.penyewa)
    .map(u => ({
      id_penyewa: u.idUnit,
      kode: u.penyewa.kode,
      nama: u.penyewa.nama || '',
      nomor_hp: u.penyewa.nomorHp || '',
      unit_id: u.idUnit,
      kode_unit: u.kodeUnit,
      status_unit: u.status
    }))
}

export async function getPenyewa () {
  if (!USE_MOCK) {
    const res = await request('/penyewa')
    return res.data.map(p => ({
      id_penyewa: p.id_penyewa ?? p.id,
      kode: p.kode,
      nama: p.nama || '',
      nomor_hp: p.nomor_hp || '',
      unit_id: p.unit_id,
      kode_unit: p.kode_unit || '',
      status_unit: p.status_unit || ''
    }))
  }
  return buatDaftarPenyewa()
}

export async function addPenyewa (data) {
  if (!USE_MOCK) {
    const res = await request('/penyewa', {
      method: 'POST',
      body: JSON.stringify({
        kode: data.kode,
        nama: data.nama || null,
        nomor_hp: data.nomor_hp || null,
        unit_id: Number(data.unit_id)
      })
    })
    return res.data
  }
  const kodeSudahAda = mockUnits.some(
    u => u.penyewa && u.penyewa.kode === data.kode
  )
  if (kodeSudahAda) {
    throw new Error('Kode penyewa sudah dipakai')
  }
  const unitTujuan = mockUnits.find(u => u.idUnit === Number(data.unit_id))
  if (!unitTujuan) {
    throw new Error('Unit tidak ditemukan')
  }
  if (unitTujuan.status === 'terisi' || unitTujuan.penyewa) {
    throw new Error('Unit sudah terisi')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unitTujuan.idUnit) {
      return u
    }
    return {
      ...u,
      status: 'terisi',
      penyewa: {
        kode: data.kode,
        nama: data.nama || '',
        nomorHp: data.nomor_hp || ''
      }
    }
  })
  return buatDaftarPenyewa().find(p => p.kode === data.kode)
}

export async function updatePenyewa (id, data) {
  if (!USE_MOCK) {
    const res = await request('/penyewa/' + id, {
      method: 'PUT',
      body: JSON.stringify({
        kode: data.kode,
        nama: data.nama || null,
        nomor_hp: data.nomor_hp || null,
        unit_id: Number(data.unit_id)
      })
    })
    return res.data
  }
  const unitLama = mockUnits.find(u => u.idUnit === Number(id) && u.penyewa)
  if (!unitLama) {
    throw new Error('Penyewa tidak ditemukan')
  }
  const kodeSudahAda = mockUnits.some(
    u =>
      u.idUnit !== unitLama.idUnit && u.penyewa && u.penyewa.kode === data.kode
  )
  if (kodeSudahAda) {
    throw new Error('Kode penyewa sudah dipakai')
  }
  const unitTujuan = mockUnits.find(u => u.idUnit === Number(data.unit_id))
  if (!unitTujuan) {
    throw new Error('Unit tidak ditemukan')
  }
  if (unitTujuan.idUnit !== unitLama.idUnit && unitTujuan.penyewa) {
    throw new Error('Unit tujuan sudah terisi')
  }
  const penyewaBaru = {
    kode: data.kode,
    nama: data.nama || '',
    nomorHp: data.nomor_hp || ''
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit === unitLama.idUnit && u.idUnit !== unitTujuan.idUnit) {
      return {
        ...u,
        status: 'kosong',
        penyewa: null,
        sewa: null,
        pembayaran: null
      }
    }
    if (u.idUnit === unitTujuan.idUnit) {
      return {
        ...u,
        status: 'terisi',
        penyewa: penyewaBaru,
        sewa: u.idUnit === unitLama.idUnit ? u.sewa : unitLama.sewa,
        pembayaran:
          u.idUnit === unitLama.idUnit ? u.pembayaran : unitLama.pembayaran
      }
    }
    return u
  })
  return buatDaftarPenyewa().find(p => p.kode === data.kode)
}

export async function deletePenyewa (id) {
  if (!USE_MOCK) {
    const res = await request('/penyewa/' + id, {
      method: 'DELETE'
    })
    return res.data
  }
  const unitLama = mockUnits.find(u => u.idUnit === Number(id) && u.penyewa)
  if (!unitLama) {
    throw new Error('Penyewa tidak ditemukan')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unitLama.idUnit) {
      return u
    }
    return {
      ...u,
      status: 'kosong',
      penyewa: null,
      sewa: null,
      pembayaran: null
    }
  })
  return { id_penyewa: Number(id) }
}

function buatDaftarMasaSewa () {
  return mockUnits
    .filter(u => u.sewa)
    .map(u => ({
      id_masa_sewa: u.idUnit,
      penyewa_id: u.idUnit,
      unit_id: u.idUnit,
      kode_penyewa: u.penyewa ? u.penyewa.kode : '-',
      nama_penyewa: u.penyewa ? u.penyewa.nama || '' : '',
      kode_unit: u.kodeUnit,
      tanggal_mulai: u.sewa.tanggalMulai,
      tanggal_selesai: u.sewa.tanggalSelesai,
      hari_jatuh_tempo:
        u.sewa.hariJatuhTempo || Number(u.sewa.tanggalMulai.slice(8, 10)),
      status: u.sewa.status || 'aktif'
    }))
}

export async function getMasaSewa () {
  return buatDaftarMasaSewa()
}

export async function getPilihanMasaSewa () {
  const penyewa = mockUnits
    .filter(u => u.penyewa)
    .map(u => ({
      id_penyewa: u.idUnit,
      kode: u.penyewa.kode,
      nama: u.penyewa.nama || '',
      nomor_hp: u.penyewa.nomorHp || '',
      unit_id: u.idUnit
    }))
  const unit = mockUnits.map(u => ({
    id_unit: u.idUnit,
    kode_unit: u.kodeUnit,
    harga_per_bulan: u.hargaPerBulan,
    lebar_unit: u.lebarUnit,
    status: u.status
  }))
  return {
    penyewa,
    unit,
    sewa: buatDaftarMasaSewa()
  }
}

export async function addMasaSewa (data) {
  const unitTujuan = mockUnits.find(u => u.idUnit === Number(data.unit_id))
  if (!unitTujuan) {
    throw new Error('Unit tidak ditemukan')
  }
  if (!unitTujuan.penyewa) {
    throw new Error('Unit belum punya penyewa')
  }
  if (unitTujuan.sewa && (unitTujuan.sewa.status || 'aktif') === 'aktif') {
    throw new Error('Unit sudah punya masa sewa aktif')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unitTujuan.idUnit) {
      return u
    }
    return {
      ...u,
      status: 'terisi',
      sewa: {
        tanggalMulai: data.tanggal_mulai,
        tanggalSelesai: data.tanggal_selesai,
        hariJatuhTempo: Number(data.hari_jatuh_tempo),
        sisaHari: hitungSisaHari(data.tanggal_selesai),
        status: 'aktif'
      }
    }
  })
  return buatDaftarMasaSewa().find(s => s.unit_id === unitTujuan.idUnit)
}

export async function updateMasaSewa (id, data) {
  const unitLama = mockUnits.find(u => u.idUnit === Number(id) && u.sewa)
  if (!unitLama) {
    throw new Error('Masa sewa tidak ditemukan')
  }
  const unitTujuan = mockUnits.find(u => u.idUnit === Number(data.unit_id))
  if (!unitTujuan) {
    throw new Error('Unit tidak ditemukan')
  }
  if (
    unitTujuan.idUnit !== unitLama.idUnit &&
    unitTujuan.sewa &&
    (unitTujuan.sewa.status || 'aktif') === 'aktif'
  ) {
    throw new Error('Unit sudah punya masa sewa aktif')
  }
  const sewaBaru = {
    tanggalMulai: data.tanggal_mulai,
    tanggalSelesai: data.tanggal_selesai,
    hariJatuhTempo: Number(data.hari_jatuh_tempo),
    sisaHari: hitungSisaHari(data.tanggal_selesai),
    status: data.status || 'aktif'
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit === unitLama.idUnit && u.idUnit !== unitTujuan.idUnit) {
      return {
        ...u,
        sewa: null,
        pembayaran: null
      }
    }
    if (u.idUnit === unitTujuan.idUnit) {
      return {
        ...u,
        status: sewaBaru.status === 'aktif' ? 'terisi' : u.status,
        sewa: sewaBaru
      }
    }
    return u
  })
  return buatDaftarMasaSewa().find(s => s.unit_id === unitTujuan.idUnit)
}

export async function deleteMasaSewa (id) {
  const unitLama = mockUnits.find(u => u.idUnit === Number(id) && u.sewa)
  if (!unitLama) {
    throw new Error('Masa sewa tidak ditemukan')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unitLama.idUnit) {
      return u
    }
    return {
      ...u,
      sewa: null,
      pembayaran: null
    }
  })
  return { id_masa_sewa: Number(id) }
}

function statusPembayaranMock (pembayaran) {
  if (!pembayaran) {
    return 'belum_ditagih'
  }
  if (pembayaran.status === 'lunas') {
    return 'lunas'
  }
  if (pembayaran.status === 'menunggu_verifikasi') {
    return 'menunggu_verifikasi'
  }
  if (pembayaran.metode === 'transfer' && !pembayaran.sudahDiverifikasi) {
    return 'menunggu_verifikasi'
  }
  return 'belum_ditagih'
}

function buatDaftarPembayaran () {
  return mockUnits
    .filter(u => u.sewa && u.pembayaran)
    .map(u => ({
      id_pembayaran: u.idUnit,
      masa_sewa_id: u.idUnit,
      kode_penyewa: u.penyewa ? u.penyewa.kode : '-',
      nama_penyewa: u.penyewa ? u.penyewa.nama || '' : '',
      kode_unit: u.kodeUnit,
      periode: u.pembayaran.periode || u.sewa.tanggalMulai.slice(0, 7),
      jumlah: u.pembayaran.nominal ?? u.hargaPerBulan ?? 0,
      metode: u.pembayaran.metode || 'tunai',
      tanggal_bayar: u.pembayaran.tanggalBayar || null,
      status: statusPembayaranMock(u.pembayaran),
      sudah_diverifikasi:
        u.pembayaran.sudahDiverifikasi ??
        statusPembayaranMock(u.pembayaran) === 'lunas'
    }))
}

export async function getPembayaran () {
  return buatDaftarPembayaran()
}

export async function getPilihanPembayaran () {
  const sewa = mockUnits
    .filter(u => u.sewa && u.penyewa)
    .map(u => ({
      id_masa_sewa: u.idUnit,
      kode_penyewa: u.penyewa.kode,
      nama_penyewa: u.penyewa.nama || '',
      kode_unit: u.kodeUnit,
      harga_per_bulan: u.hargaPerBulan,
      tanggal_mulai: u.sewa.tanggalMulai,
      tanggal_selesai: u.sewa.tanggalSelesai,
      status: u.sewa.status || 'aktif'
    }))
  return {
    sewa,
    pembayaran: buatDaftarPembayaran()
  }
}

function pembayaranDariForm (data, pembayaranLama) {
  const metode = data.metode || 'tunai'
  const lunas = metode === 'tunai'
  return {
    periode: data.periode,
    nominal: Number(data.jumlah),
    metode,
    tanggalBayar: data.tanggal_bayar || null,
    status: lunas ? 'lunas' : 'menunggu_verifikasi',
    sudahDiverifikasi: lunas
      ? true
      : pembayaranLama
      ? pembayaranLama.sudahDiverifikasi || false
      : false
  }
}

export async function addPembayaran (data) {
  const unit = mockUnits.find(u => u.idUnit === Number(data.masa_sewa_id))
  if (!unit || !unit.sewa) {
    throw new Error('Masa sewa tidak ditemukan')
  }
  if (!data.periode || !/^\d{4}-\d{2}$/.test(data.periode)) {
    throw new Error('Periode harus format YYYY-MM')
  }
  if (!data.jumlah || Number(data.jumlah) <= 0) {
    throw new Error('Jumlah harus lebih dari 0')
  }
  if (unit.pembayaran) {
    const periodeLama =
      unit.pembayaran.periode || unit.sewa.tanggalMulai.slice(0, 7)
    if (periodeLama === data.periode) {
      throw new Error('Pembayaran periode ini sudah ada')
    }
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unit.idUnit) {
      return u
    }
    return {
      ...u,
      pembayaran: pembayaranDariForm(data, u.pembayaran)
    }
  })
  return buatDaftarPembayaran().find(p => p.masa_sewa_id === unit.idUnit)
}

export async function updatePembayaran (id, data) {
  const unitLama = mockUnits.find(u => u.idUnit === Number(id) && u.pembayaran)
  if (!unitLama) {
    throw new Error('Pembayaran tidak ditemukan')
  }
  if (!data.periode || !/^\d{4}-\d{2}$/.test(data.periode)) {
    throw new Error('Periode harus format YYYY-MM')
  }
  if (!data.jumlah || Number(data.jumlah) <= 0) {
    throw new Error('Jumlah harus lebih dari 0')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unitLama.idUnit) {
      return u
    }
    return {
      ...u,
      pembayaran: pembayaranDariForm(data, u.pembayaran)
    }
  })
  return buatDaftarPembayaran().find(p => p.id_pembayaran === unitLama.idUnit)
}

export async function verifikasiPembayaran (id) {
  const unit = mockUnits.find(u => u.idUnit === Number(id) && u.pembayaran)
  if (!unit) {
    throw new Error('Pembayaran tidak ditemukan')
  }
  if (statusPembayaranMock(unit.pembayaran) !== 'menunggu_verifikasi') {
    throw new Error('Pembayaran ini tidak menunggu verifikasi')
  }
  const sekarang = new Date()
  const bulan = String(sekarang.getMonth() + 1).padStart(2, '0')
  const hari = String(sekarang.getDate()).padStart(2, '0')
  const hariIni = sekarang.getFullYear() + '-' + bulan + '-' + hari
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unit.idUnit) {
      return u
    }
    return {
      ...u,
      pembayaran: {
        ...u.pembayaran,
        status: 'lunas',
        sudahDiverifikasi: true,
        tanggalBayar: u.pembayaran.tanggalBayar || hariIni
      }
    }
  })
  return buatDaftarPembayaran().find(p => p.id_pembayaran === unit.idUnit)
}

export async function deletePembayaran (id) {
  const unit = mockUnits.find(u => u.idUnit === Number(id) && u.pembayaran)
  if (!unit) {
    throw new Error('Pembayaran tidak ditemukan')
  }
  mockUnits = mockUnits.map(u => {
    if (u.idUnit !== unit.idUnit) {
      return u
    }
    return {
      ...u,
      pembayaran: null
    }
  })
  return { id_pembayaran: Number(id) }
}

function tanggalDariString (teks) {
  const bagian = teks.split('-')
  return new Date(Number(bagian[0]), Number(bagian[1]) - 1, Number(bagian[2]))
}

function stringDariTanggal (tanggal) {
  const tahun = tanggal.getFullYear()
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0')
  const hari = String(tanggal.getDate()).padStart(2, '0')
  return `${tahun}-${bulan}-${hari}`
}

function jatuhTempoPada (unit, tanggalAcuan) {
  const hariJatuhTempo =
    unit.sewa.hariJatuhTempo || Number(unit.sewa.tanggalMulai.slice(8, 10))
  function tanggalJatuhTempo (tahun, bulan) {
    const hariTerakhir = new Date(tahun, bulan + 1, 0).getDate()
    const hari = Math.min(hariJatuhTempo, hariTerakhir)
    return new Date(tahun, bulan, hari)
  }
  const bulanIni = tanggalJatuhTempo(
    tanggalAcuan.getFullYear(),
    tanggalAcuan.getMonth()
  )
  if (bulanIni >= tanggalAcuan) {
    return bulanIni
  }
  return tanggalJatuhTempo(
    tanggalAcuan.getFullYear(),
    tanggalAcuan.getMonth() + 1
  )
}

function statusPembayaranPeriode (unit, periode) {
  if (!unit.pembayaran) {
    return 'belum_ditagih'
  }
  const periodePembayaran =
    unit.pembayaran.periode || unit.sewa.tanggalMulai.slice(0, 7)
  if (periodePembayaran !== periode) {
    return 'belum_ditagih'
  }
  return statusPembayaranMock(unit.pembayaran)
}

function jumlahPeriode (unit, periode) {
  if (unit.pembayaran) {
    const periodePembayaran =
      unit.pembayaran.periode || unit.sewa.tanggalMulai.slice(0, 7)
    if (periodePembayaran === periode && unit.pembayaran.nominal) {
      return unit.pembayaran.nominal
    }
  }
  return unit.hargaPerBulan || 0
}

export async function getPengingat (tanggal) {
  const acuan = tanggal ? tanggalDariString(tanggal) : new Date()
  acuan.setHours(0, 0, 0, 0)
  const periode = stringDariTanggal(acuan).slice(0, 7)
  const pengingat = mockUnits
    .filter(u => u.sewa && u.penyewa && (u.sewa.status || 'aktif') === 'aktif')
    .map(u => {
      const jatuhTempo = jatuhTempoPada(u, acuan)
      const sisaHari = Math.round((jatuhTempo - acuan) / 86400000)
      const periodeItem = stringDariTanggal(jatuhTempo).slice(0, 7)
      const status = statusPembayaranPeriode(u, periodeItem)
      return {
        id_masa_sewa: u.idUnit,
        kode_penyewa: u.penyewa.kode,
        nama_penyewa: u.penyewa.nama || '',
        kode_unit: u.kodeUnit,
        nomor_hp: u.penyewa.nomorHp || '',
        tanggal_jatuh_tempo: stringDariTanggal(jatuhTempo),
        sisa_hari: sisaHari,
        jumlah: jumlahPeriode(u, periodeItem),
        status_pembayaran: status,
        perlu_tindak_lanjut: sisaHari <= 3
      }
    })
    .filter(p => p.sisa_hari >= 0 && p.sisa_hari <= 7)
    .filter(p => p.status_pembayaran !== 'lunas')
    .sort((a, b) => a.sisa_hari - b.sisa_hari)
  return {
    tanggal: stringDariTanggal(acuan),
    periode,
    pengingat
  }
}

function nomorWhatsappMock (nomorHp) {
  const digit = String(nomorHp || '').replace(/\D/g, '')
  if (!digit) {
    return ''
  }
  if (digit.startsWith('62')) {
    return digit
  }
  if (digit.startsWith('0')) {
    return '62' + digit.slice(1)
  }
  return digit
}

function formatRupiahMock (nilai) {
  return 'Rp' + Number(nilai || 0).toLocaleString('id-ID')
}

export async function getWhatsappPreview (idMasaSewa, tanggal) {
  const unit = mockUnits.find(
    u => u.idUnit === Number(idMasaSewa) && u.sewa && u.penyewa
  )
  if (!unit) {
    throw new Error('Masa sewa tidak ditemukan')
  }
  const nomor = nomorWhatsappMock(unit.penyewa.nomorHp)
  if (!nomor) {
    throw new Error('Nomor HP penyewa ini belum diisi')
  }
  const acuan = tanggal ? tanggalDariString(tanggal) : new Date()
  acuan.setHours(0, 0, 0, 0)
  const jatuhTempo = jatuhTempoPada(unit, acuan)
  const periode = stringDariTanggal(jatuhTempo).slice(0, 7)
  const jumlah = jumlahPeriode(unit, periode)
  const sapaan = unit.penyewa.nama ? `Halo ${unit.penyewa.nama},` : 'Halo,'
  const template =
    `${sapaan} kami dari Kontrakan Hj. Yuyun. ` +
    `Mengingatkan pembayaran sewa unit ${unit.kodeUnit} ` +
    `periode ${periode} sebesar ${formatRupiahMock(jumlah)} ` +
    `jatuh tempo ${stringDariTanggal(jatuhTempo)}. ` +
    'Mohon konfirmasi pembayarannya. Terima kasih.'
  return {
    url: `https://wa.me/${nomor}?text=${encodeURIComponent(template)}`,
    template,
    kode_penyewa: unit.penyewa.kode,
    kode_unit: unit.kodeUnit,
    jumlah,
    periode,
    nomor_tujuan: nomor
  }
}

export async function monitoringRequest(path, method='GET', body) {
  const result = await request(path,{method,body:body===undefined?undefined:JSON.stringify(body)})
  return result.data
}
