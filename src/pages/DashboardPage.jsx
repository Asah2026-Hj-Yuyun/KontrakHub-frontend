import { useEffect, useState } from 'react'
import { getDashboard, getWhatsapp } from '@/services/api'
import { rupiah } from '../utils/format'
import PageHeader from '@/components/layout/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/table'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'

function labelStatus (value) {
  if (value === 'lunas') return 'Lunas'
  if (value === 'belum_lunas') return 'Belum lunas'
  if (value === 'terlambat') return 'Terlambat'
  if (value === 'terisi') return 'Terisi'
  if (value === 'kosong') return 'Kosong'
  if (value === 'aktif') return 'Aktif'
  if (value === 'baik') return 'Baik'
  if (value === 'perlu_perbaikan') return 'Perlu Perbaikan'
  return value
}

function badgeClass (value) {
  if (value === 'terisi')
    return 'bg-emerald-600 text-white hover:bg-emerald-600'
  if (value === 'kosong') return 'bg-red-600 text-white hover:bg-red-600'
  if (value === 'lunas') return 'bg-emerald-600 text-white hover:bg-emerald-600'
  if (value === 'belum_lunas') return 'bg-red-600 text-white hover:bg-red-600'
  if (value === 'terlambat') return 'bg-red-600 text-white hover:bg-red-600'
  return 'bg-slate-200 text-slate-700 hover:bg-slate-200'
}

function sisaHariText (n) {
  if (n < 0) return 'Lewat ' + -n + ' hari'
  if (n === 0) return 'Hari ini'
  return n + ' hari'
}

export default function DashboardPage () {
  const [periode, setPeriode] = useState('2026-12')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pesan, setPesan] = useState('')

  async function muat () {
    setLoading(true)
    setPesan('')
    try {
      const hasil = await getDashboard(periode)
      setData(hasil)
    } catch (err) {
      setPesan(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  async function handlePratinjau (jenis, id) {
    try {
      const hasil = await getWhatsapp(jenis, id)
      if (hasil.url) {
        window.open(hasil.url, '_blank')
      } else {
        setPesan('Nomor Whatsapp tidak tersedia')
      }
    } catch (err) {
      setPesan(err.message)
    }
  }

  if (loading) {
    return <div>Memuat...</div>
  }

  if (!data) {
    return (
      <div>
        <PageHeader
          title='Dashboard'
          subtitle='Monitoring kontrakan Hj. Yuyun'
          onReload={muat}
        />
        <p>{pesan || 'Belum ada data'}</p>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Dashboard'
        subtitle='Monitoring kontrakan Hj. Yuyun'
        onReload={muat}
      />
      {pesan && <p>{pesan}</p>}
      <div className='flex gap-2 items-end'>
        <div>
          <label className='block text-sm mb-1'>Periode pembayaran</label>
          <Input
            type='month'
            value={periode}
            onChange={e => setPeriode(e.target.value)}
            className='w-48'
          />
        </div>
        <Button onClick={muat}>Tampilkan</Button>
      </div>
      <div className='grid grid-cols-5 gap-4'>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Total unit</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {data.total_unit}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Terisi</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {data.unit_terisi}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Kosong</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {data.unit_kosong}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>
              Perlu konfirmasi
            </CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {data.perlu_konfirmasi}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>
              Sewa mendekati / lewat akhir
            </CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {data.masa_sewa_mendekati_akhir}
          </CardContent>
        </Card>
      </div>
      <div className='grid grid-cols-4 gap-4'>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Total tagihan</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {rupiah(data.total_tagihan)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Lunas</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {rupiah(data.total_lunas)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Belum lunas</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {rupiah(data.total_belum_lunas)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className='text-sm font-normal'>Terlambat</CardTitle>
          </CardHeader>
          <CardContent className='text-2xl font-bold'>
            {rupiah(data.total_terlambat)}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Ringkasan unit</CardTitle>
        </CardHeader>
        <CardContent>
          <Table className='text-base'>
            <TableHeader>
              <TableRow className='bg-slate-200 border-b-2 border-slate-400 hover:bg-slate-200'>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Unit
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Harga
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Status hunian
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Kondisi terakhir
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Konfirmasi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.units.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>Belum ada unit</TableCell>
                </TableRow>
              )}
              {data.units.map((u, i) => (
                <TableRow
                  key={u.id_unit || u.kode_unit}
                  className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                >
                  <TableCell className='font-medium'>{u.kode_unit}</TableCell>
                  <TableCell>{rupiah(u.harga_per_bulan)}</TableCell>
                  <TableCell>
                    <Badge className={badgeClass(u.status)}>
                      {labelStatus(u.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {u.kondisi || u.kondisi_terakhir || 'Belum diperiksa'}
                  </TableCell>
                  <TableCell>
                    {u.perlu_konfirmasi
                      ? 'Perlu tindak lanjut'
                      : 'Terkonfirmasi'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>{' '}
      <h2 className='text-lg font-semibold'>Reminder aktif</h2>
      <Table>
        <TableHeader>
          <TableRow className='bg-slate-200 border-b-2 border-slate-400 hover:bg-slate-200'>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Jenis
            </TableHead>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Unit
            </TableHead>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Penyewa
            </TableHead>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Tanggal
            </TableHead>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Sisa hari
            </TableHead>
            <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
              Aksi
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.reminders.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>Belum ada reminder</TableCell>
            </TableRow>
          )}
          {data.reminders.map((r, i) => (
            <TableRow key={i}>
              <TableCell className='text-base'>{r.jenis}</TableCell>
              <TableCell className='font-medium text-base'>
                {r.kode_unit}
              </TableCell>
              <TableCell className='text-base'>{r.nama}</TableCell>
              <TableCell className='text-base'>{r.tanggal}</TableCell>
              <TableCell className='text-base'>
                {sisaHariText(r.sisa_hari)}
              </TableCell>
              <TableCell>
                <Button
                  size='sm'
                  className='bg-emerald-600 text-white hover:bg-emerald-700'
                  onClick={() => handlePratinjau(r.jenis, r.id)}
                >
                  Pratinjau WA
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
