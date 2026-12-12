import { useEffect, useState } from 'react'
import {
  getKondisi,
  addKondisi,
  konfirmasiKondisi,
  deleteKondisi,
  getUnits
} from '@/services/api'

import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function badgeKondisiClass (value) {
  if (value === 'Baik') {
    return 'bg-emerald-600 text-white hover:bg-emerald-600'
  }
  if (value === 'Perlu Cek') {
    return 'bg-amber-500 text-white hoverr:bg-ambel-500'
  }
  if (value === 'Perlu Perbaikan') {
    return 'bg-red-600 text-white hover:bg-red-600'
  }
  return 'bg-slate-200 text-slate-700 hoverLbg-slate-200'
}

function badgeKonfirmasiClass (perluKonfirmasi) {
  if (perluKonfirmasi) {
    return 'bg-red-600 text-white hover:bg-red-600'
  }
  return 'bg-emerald-600 text-white hover:bg-emeral-600'
}

function tanggalHariIni () {
  const sekarang = new Date()
  const bulan = String(sekarang.getMonth() + 1).padStart(2, '0')
  const hari = String(sekarang.getDate()).padStart(2, '0')
  return sekarang.getFullYear() + '-' + bulan + '-' + hari
}

export default function KondisiPemilik () {
  const [kondisiList, setKondisiList] = useState([])
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [pesan, setPesan] = useState('')
  const [form, setForm] = useState({
    unit_id: '',
    kondisi: 'Baik',
    catatan: '',
    tanggal: tanggalHariIni()
  })

  async function muat () {
    setLoading(true)
    try {
      const hasilKondisi = await getKondisi()
      setKondisiList(hasilKondisi)
      const hasilUnit = await getUnits()
      setUnits(hasilUnit)
      if (hasilUnit.length > 0) {
        setForm(sebelum => ({
          ...sebelum,
          unit_id: sebelum.unit_id || hasilUnit[0].id_unit
        }))
      }
    } catch (err) {
      setPesan(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  function handleChange (e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit (e) {
    e.preventDefault()
    if (!form.unit_id) {
      setPesan('Pilih unit dulu')
      return
    }
    if (!form.tanggal) {
      setPesan('Pilih tanggal dulu')
      return
    }
    try {
      await addKondisi({
        unit_id: Number(form.unit_id),
        kondisi: form.kondisi,
        catatan: form.catatan,
        tanggal: form.tanggal
      })
      setPesan('Laporan kondisi berhasil ditambah')
      setForm({
        ...form,
        kondisi: 'Baik',
        catatan: '',
        tanggal: tanggalHariIni()
      })
      await muat()
    } catch (err) {
      setPesan(err.message)
    }
  }

  async function handleKonfirmasi (id) {
    try {
      await konfirmasiKondisi(id)
      setPesan('Kondisi unit berhasil dikonfirmasi')
      await muat()
    } catch (err) {
      setPesan(err.message)
    }
  }

  async function handleHapus (id) {
    if (!confirm('hapus laporan kondisi ini?')) return
    try {
      await deleteKondisi(id)
      setPesan('Laporan kondisi berhasil dihapus')
      await muat()
    } catch (err) {
      setPesan(err.message)
    }
  }

  if (loading) {
    return <div> Memuat.. </div>
  }
  const perluKonfirmasi = kondisiList.filter(k => k.perlu_konfirmasi).length
  const terkonfirmasi = kondisiList.length - perluKonfirmasi

  return (
    <div className='sapce-y-6'>
      <PageHeader
        title='Kondisi Unit'
        subtitle='Monitoring dan konfirmasi kondisi unit kontrakan Hj. Yuyun'
        onReload={muat}
      />
      {pesan && <p>{pesan}</p>}
      <div className='grid grid-cols gap-4'>
        <Card>
          <CardContent className='pt-6'>
            <p className='text-sm text-slate-500'>Total laporan</p>
            <p className='text-2xl font-bold'>{kondisiList.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-6'>
            <p className='text-sm text-slate-500'> Perlu konfirmasi</p>
            <p className='text-2xl font-bold'>{perluKonfirmasi}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-6'>
            <p className='text-sm text-slate-500'>Terkonfirmsi</p>
            <p className='text-2xl font-bold'>{terkonfirmasi}</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Tambah Laporan Kondisi</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='grid grid-cols-4 gap-4'>
              <div>
                <Label>Unit</Label>
                <select
                  name='unit_id'
                  value={form.unit_id}
                  onChange={handleChange}
                  className='w-full border rounded-md h-10 px-3'
                >
                  {units.map(u => (
                    <option key={u.id_unit} value={u.id_unit}>
                      {u.kode_unit}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Kondisi</Label>
                <select
                  name='kondisi'
                  value={form.kondisi}
                  onChange={handleChange}
                  className='w-full border rounded-md h-10 px-3'
                >
                  <option value='Baik'>Baik</option>
                  <option value='Perlu Cek'>Perlu Cek</option>
                  <option value='Perlu Perbaikan'>Perlu Perbaikan</option>
                </select>
              </div>
              <div>
                <Label>Tanggal</Label>
                <Input
                  name='tanggal'
                  type='date'
                  value={form.tanggal}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label>Catatan</Label>
                <Input
                  name='catatan'
                  value={form.catatan}
                  onChange={handleChange}
                  placeholder='Contoh: keran bocor'
                />
              </div>
            </div>

            <Button
              type='submit'
              className='bg-slate-900 text-white hover:bg-slate-800'
            >
              Tambah Laporan
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Daftar Kondisi Unit</CardTitle>
        </CardHeader>
        <CardContent>
          <Table className='text-base'>
            <TableHeader>
              <TableRow className='bg-slate-200 border-b-2 border-slate-400 hover:bg-slate-200'>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Unit
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Kondisi
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Catatan
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Tanggal
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Konfirmasi
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kondisiList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className='text-base'>
                    Belum ada laporan kondisi
                  </TableCell>
                </TableRow>
              )}
              {kondisiList.map((k, i) => (
                <TableRow
                  key={k.id_kondisi}
                  className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                >
                  <TableCell className='font-medium text-base'>
                    {k.kode_unit}
                  </TableCell>
                  <TableCell>
                    <Badge className={badgeKondisiClass(k.kondisi)}>
                      {k.kondisi}
                    </Badge>
                  </TableCell>
                  <TableCell className='text-base'>
                    {k.catatan || '-'}
                  </TableCell>
                  <TableCell className='text-base'>
                    {k.tanggal || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge className={badgeKonfirmasiClass(k.perlu_konfirmasi)}>
                      {k.perlu_konfirmasi
                        ? 'Perlu konfirmasi'
                        : 'Terkonfirmasi'}
                    </Badge>
                  </TableCell>
                  <TableCell className='space-x-2'>
                    {k.perlu_konfirmasi && (
                      <Button
                        size='sm'
                        className='bg-slate-900 text-white hover:bg-slate-800'
                        onClick={() => handleKonfirmasi(k.id_kondisi)}
                      >
                        Konfirmasi
                      </Button>
                    )}
                    <Button
                      size='sm'
                      className='bg-red-600 text-white hover:bg-red-700'
                      onClick={() => handleHapus(k.id_kondisi)}
                    >
                      Hapus
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
