import { useEffect, useState } from 'react'
import { getUnits, addUnit, updateUnit, deleteUnit } from '@/services/api'
import { rupiah } from '@/utils/format'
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
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'

function badgeClass (value) {
  if (value === 'terisi')
    return 'bg-emerald-600 text-white hover:bg-emerald-600'
  if (value === 'kosong') return 'bg-red-600 text-white hover:bg-red-600'
  return 'bg-slate-200 text-slate-700 hover:bg-slate-200'
}

export default function UnitsPemilik () {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [pesan, setPesan] = useState('')
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({
    kode_unit: '',
    harga_per_bulan: '',
    lebar_unit: '',
    status: 'kosong'
  })

  async function muat () {
    setLoading(true)
    try {
      const hasil = await getUnits()
      setUnits(hasil)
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

  function handleEdit (u) {
    setEditId(u.id_unit)
    setForm({
      kode_unit: u.kode_unit,
      harga_per_bulan: u.harga_per_bulan || '',
      lebar_unit: u.lebar_unit || '',
      status: u.status
    })
  }

  function handleBatal () {
    setEditId(null)
    setForm({
      kode_unit: '',
      harga_per_bulan: '',
      lebar_unit: '',
      status: 'kosong'
    })
  }

  async function handleSubmit (e) {
    e.preventDefault()
    try {
      if (editId) {
        await updateUnit(editId, form)
        setPesan('Unit berhasil diubah')
      } else {
        await addUnit(form)
        setPesan('Unit berhasil ditambah')
      }
      handleBatal()
      await muat()
    } catch (err) {
      setPesan(err.message)
    }
  }

  async function handleHapus (id) {
    if (!confirm('Hapus unit ini?')) return
    try {
      await deleteUnit(id)
      setPesan('Unit berhasil dihapus')
      await muat()
    } catch (err) {
      setPesan(err.message)
    }
  }

  if (loading) {
    return <div>Memuat...</div>
  }

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Manajemen Unit'
        subtitle='Kelola unit kontrakan Hj. Yuyun'
        onReload={muat}
      />
      {pesan && <p>{pesan}</p>}
      <Card>
        <CardHeader>
          <CardTitle>{editId ? 'Ubah Unit' : 'Tambah Unit'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='grid grid-cols-4 gap-4'>
              <div>
                <Label>Kode Unit</Label>
                <Input
                  name='kode_unit'
                  value={form.kode_unit}
                  onChange={handleChange}
                  placeholder='KTR-11'
                  required
                />
              </div>
              <div>
                <Label>Harga per Bulan</Label>
                <Input
                  name='harga_per_bulan'
                  type='number'
                  value={form.harga_per_bulan}
                  onChange={handleChange}
                  placeholder='600000'
                  required
                />
              </div>
              <div>
                <Label>Lebar Unit</Label>
                <Input
                  name='lebar_unit'
                  value={form.lebar_unit}
                  onChange={handleChange}
                  placeholder='3x5 m'
                />
              </div>
              <div>
                <Label>Status</Label>
                <select
                  name='status'
                  value={form.status}
                  onChange={handleChange}
                  className='w-full border rounded-md h-10 px-3'
                >
                  <option value='kosong'>Kosong</option>
                  <option value='terisi'>Terisi</option>
                </select>
              </div>
            </div>
            <div className='flex gap-2'>
              <Button
                type='submit'
                className='bg-slate-900 text-white hover:bg-slate-800'
              >
                {editId ? 'Simpan Perubahan' : 'Tambah Unit'}
              </Button>
              {editId && (
                <Button type='button' variant='outline' onClick={handleBatal}>
                  Batal
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Daftar Unit</CardTitle>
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
                  Lebar
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Status
                </TableHead>
                <TableHead className='text-base font-bold uppercase tracking-wide text-slate-900'>
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className='text-base'>
                    Belum ada unit
                  </TableCell>
                </TableRow>
              )}
              {units.map((u, i) => (
                <TableRow
                  key={u.id_unit}
                  className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}
                >
                  <TableCell className='font-medium text-base'>
                    {u.kode_unit}
                  </TableCell>
                  <TableCell className='text-base'>
                    {rupiah(u.harga_per_bulan)}
                  </TableCell>
                  <TableCell className='text-base'>
                    {u.lebar_unit || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge className={badgeClass(u.status)}>
                      {u.status === 'terisi' ? 'Terisi' : 'Kosong'}
                    </Badge>
                  </TableCell>
                  <TableCell className='space-x-2'>
                    <Button
                      size='sm'
                      className='bg-slate-900 text-white hover:bg-slate-800'
                      onClick={() => handleEdit(u)}
                    >
                      Ubah
                    </Button>
                    <Button
                      size='sm'
                      className='bg-red-600 text-white hover:bg-red-700'
                      onClick={() => handleHapus(u.id_unit)}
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
