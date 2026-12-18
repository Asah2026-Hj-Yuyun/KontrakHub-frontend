import { useEffect, useState } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { InputNumber } from 'primereact/inputnumber'
import { Calendar } from 'primereact/calendar'
import { Card } from 'primereact/card'
import { Message } from 'primereact/message'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog'
import PageHeader from '@/components/layout/PageHeader'
import { formatRupiah } from '@/utils/format'
import {
  getPilihanPembayaran,
  addPembayaran,
  updatePembayaran,
  verifikasiPembayaran,
  deletePembayaran
} from '@/services/api'

function tanggalKeString (nilai) {
  if (!nilai) {
    return ''
  }
  if (typeof nilai === 'string') {
    return nilai.slice(0, 10)
  }
  const tahun = nilai.getFullYear()
  const bulan = String(nilai.getMonth() + 1).padStart(2, '0')
  const tanggal = String(nilai.getDate()).padStart(2, '0')
  return `${tahun}-${bulan}-${tanggal}`
}

function stringKeTanggal (teks) {
  if (!teks) {
    return null
  }
  const bagian = teks.split('-')
  return new Date(Number(bagian[0]), Number(bagian[1]) - 1, Number(bagian[2]))
}

const metodeOptions = [
  { label: 'Tunai', value: 'tunai' },
  { label: 'Transfer', value: 'transfer' }
]

const statusFilterOptions = [
  { label: 'Semua status', value: 'semua' },
  { label: 'Lunas', value: 'lunas' },
  { label: 'Belum ditagih', value: 'belum_ditagih' },
  { label: 'Menunggu verifikasi', value: 'menunggu_verifikasi' }
]

export default function PembayaranPendamping () {
  const [pembayaranList, setPembayaranList] = useState([])
  const [sewaList, setSewaList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [masaSewaId, setMasaSewaId] = useState(null)
  const [periode, setPeriode] = useState('')
  const [jumlah, setJumlah] = useState(null)
  const [metode, setMetode] = useState('tunai')
  const [tanggalBayar, setTanggalBayar] = useState(null)
  const [cari, setCari] = useState('')
  const [statusFilter, setStatusFilter] = useState('semua')

  async function loadData () {
    setLoading(true)
    setError('')
    try {
      const pilihan = await getPilihanPembayaran()
      setPembayaranList(pilihan.pembayaran)
      setSewaList(pilihan.sewa)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function resetForm () {
    setEditingId(null)
    setMasaSewaId(null)
    setPeriode('')
    setJumlah(null)
    setMetode('tunai')
    setTanggalBayar(null)
  }

  const sewaOptions = sewaList.map(s => ({
    label: `${s.kode_penyewa} — ${s.kode_unit}`,
    value: s.id_masa_sewa
  }))

  function handleSewaBerubah (nilai) {
    setMasaSewaId(nilai)
    const sewa = sewaList.find(s => s.id_masa_sewa === nilai)
    if (sewa) {
      setJumlah(sewa.harga_per_bulan)
      if (!periode) {
        setPeriode(sewa.tanggal_mulai.slice(0, 7))
      }
    }
  }

  async function handleSubmit () {
    setError('')
    setMessage('')
    if (!masaSewaId) {
      setError('Masa sewa wajib dipilih.')
      return
    }
    if (!/^\d{4}-\d{2}$/.test(periode)) {
      setError('Periode harus format YYYY-MM, contoh 2026-12.')
      return
    }
    if (!jumlah || jumlah <= 0) {
      setError('Jumlah harus lebih dari 0.')
      return
    }
    const payload = {
      masa_sewa_id: masaSewaId,
      periode,
      jumlah,
      metode,
      tanggal_bayar: tanggalBayar ? tanggalKeString(tanggalBayar) : null
    }
    try {
      if (editingId) {
        await updatePembayaran(editingId, payload)
        setMessage('Pembayaran berhasil diubah')
      } else {
        await addPembayaran(payload)
        setMessage(
          metode === 'tunai'
            ? 'Pembayaran tunai tercatat lunas'
            : 'Pembayaran transfer tercatat, menunggu verifikasi'
        )
      }
      resetForm()
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  function handleUbah (row) {
    setError('')
    setMessage('')
    setEditingId(row.id_pembayaran)
    setMasaSewaId(row.masa_sewa_id)
    setPeriode(row.periode)
    setJumlah(row.jumlah)
    setMetode(row.metode)
    setTanggalBayar(stringKeTanggal(row.tanggal_bayar))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleVerifikasi (row) {
    confirmDialog({
      message: `Verifikasi transfer ${row.kode_penyewa} periode ${
        row.periode
      } sebesar ${formatRupiah(row.jumlah)}? Status menjadi lunas.`,
      header: 'Konfirmasi Verifikasi',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Verifikasi',
      rejectLabel: 'Batal',
      acceptClassName: 'p-button-success',
      accept: async () => {
        setError('')
        setMessage('')
        try {
          await verifikasiPembayaran(row.id_pembayaran)
          setMessage('Transfer terverifikasi, pembayaran lunas')
          await loadData()
        } catch (err) {
          setError(err.message)
        }
      }
    })
  }

  function handleHapus (row) {
    confirmDialog({
      message: `Hapus pembayaran ${row.kode_penyewa} periode ${row.periode}?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Hapus',
      rejectLabel: 'Batal',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setError('')
        setMessage('')
        try {
          await deletePembayaran(row.id_pembayaran)
          setMessage('Pembayaran berhasil dihapus')
          await loadData()
        } catch (err) {
          setError(err.message)
        }
      }
    })
  }

  const totalLunas = pembayaranList
    .filter(p => p.status === 'lunas')
    .reduce((total, p) => total + p.jumlah, 0)
  const totalBelumLunas = pembayaranList
    .filter(p => p.status !== 'lunas')
    .reduce((total, p) => total + p.jumlah, 0)
  const menungguVerifikasi = pembayaranList.filter(
    p => p.status === 'menunggu_verifikasi'
  ).length

  const pembayaranTampil = pembayaranList.filter(p => {
    if (statusFilter !== 'semua' && p.status !== statusFilter) {
      return false
    }
    const kata = cari.trim().toLowerCase()
    if (!kata) {
      return true
    }
    const gabungan = `${p.kode_penyewa} ${p.nama_penyewa} ${p.kode_unit} ${p.periode} ${p.status}`
    return gabungan.toLowerCase().includes(kata)
  })

  function penyewaTemplate (row) {
    if (row.nama_penyewa && row.nama_penyewa !== row.kode_penyewa) {
      return `${row.kode_penyewa} — ${row.nama_penyewa}`
    }
    return row.kode_penyewa
  }

  function jumlahTemplate (row) {
    return formatRupiah(row.jumlah)
  }

  function metodeTemplate (row) {
    return row.metode === 'transfer' ? 'Transfer' : 'Tunai'
  }

  function tanggalTemplate (row) {
    return row.tanggal_bayar || '-'
  }

  function statusTemplate (row) {
    if (row.status === 'lunas') {
      return <Tag value='Lunas' severity='success' />
    }
    if (row.status === 'menunggu_verifikasi') {
      return <Tag value='Menunggu verifikasi' severity='warning' />
    }
    return <Tag value='Belum ditagih' severity='danger' />
  }

  function aksiTemplate (row) {
    return (
      <div className='flex flex-wrap gap-2'>
        {row.status === 'menunggu_verifikasi' && (
          <Button
            label='Verifikasi'
            icon='pi pi-check'
            severity='success'
            size='small'
            onClick={() => handleVerifikasi(row)}
          />
        )}
        <Button
          label='Ubah'
          icon='pi pi-pencil'
          severity='help'
          size='small'
          onClick={() => handleUbah(row)}
        />
        <Button
          label='Hapus'
          icon='pi pi-trash'
          severity='danger'
          size='small'
          onClick={() => handleHapus(row)}
        />
      </div>
    )
  }

  return (
    <div>
      <ConfirmDialog />
      <PageHeader
        title='Pembayaran'
        subtitle='Pencatatan dan monitoring pembayaran kontrakan Hj. Yuyun'
        onReload={loadData}
      />

      <div className='mb-6 grid gap-4 md:grid-cols-3'>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-check-circle' />
            Total lunas
          </p>
          <p className='text-3xl font-bold text-emerald-600'>
            {formatRupiah(totalLunas)}
          </p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-wallet' />
            Belum lunas
          </p>
          <p className='text-3xl font-bold text-rose-600'>
            {formatRupiah(totalBelumLunas)}
          </p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-clock' />
            Menunggu verifikasi
          </p>
          <p className='text-3xl font-bold text-amber-600'>
            {menungguVerifikasi}
          </p>
        </Card>
      </div>

      {error && (
        <Message severity='error' text={error} className='mb-4 w-full' />
      )}
      {message && (
        <Message severity='success' text={message} className='mb-4 w-full' />
      )}

      <Card
        title={editingId ? 'Ubah Pembayaran' : 'Catat Pembayaran'}
        className='mb-6'
      >
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Masa Sewa</label>
            <Dropdown
              value={masaSewaId}
              options={sewaOptions}
              onChange={e => handleSewaBerubah(e.value)}
              placeholder='Pilih masa sewa'
              filter
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Periode</label>
            <InputText
              value={periode}
              onChange={e => setPeriode(e.target.value)}
              placeholder='Contoh: 2026-12'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Jumlah</label>
            <InputNumber
              value={jumlah}
              onValueChange={e => setJumlah(e.value)}
              min={0}
              placeholder='Contoh: 700000'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Metode</label>
            <Dropdown
              value={metode}
              options={metodeOptions}
              onChange={e => setMetode(e.value)}
              placeholder='Pilih metode'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Tanggal Bayar</label>
            <Calendar
              value={tanggalBayar}
              onChange={e => setTanggalBayar(e.value)}
              dateFormat='dd-mm-yy'
              showIcon
              placeholder='Boleh dikosongkan'
            />
          </div>
        </div>
        <div className='mt-6 flex flex-wrap gap-2'>
          <Button
            label={editingId ? 'Simpan Perubahan' : 'Catat Pembayaran'}
            icon={editingId ? 'pi pi-save' : 'pi pi-plus'}
            severity='info'
            onClick={handleSubmit}
          />
          {editingId && (
            <Button
              label='Batal'
              icon='pi pi-times'
              severity='secondary'
              onClick={resetForm}
            />
          )}
        </div>
      </Card>

      <Card title='Daftar Pembayaran'>
        <div className='mb-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Cari pembayaran</label>
            <InputText
              value={cari}
              onChange={e => setCari(e.target.value)}
              placeholder='Ketik kode penyewa, unit, atau periode'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Filter status</label>
            <Dropdown
              value={statusFilter}
              options={statusFilterOptions}
              onChange={e => setStatusFilter(e.value)}
              placeholder='Pilih status'
            />
          </div>
        </div>
        {loading ? (
          <p className='text-base text-slate-500'>Memuat pembayaran...</p>
        ) : (
          <>
            <div className='hidden md:block'>
              <DataTable
                value={pembayaranTampil}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage='Belum ada pembayaran'
              >
                <Column header='Penyewa' body={penyewaTemplate} sortable />
                <Column field='kode_unit' header='Unit' sortable />
                <Column field='periode' header='Periode' sortable />
                <Column header='Jumlah' body={jumlahTemplate} />
                <Column header='Metode' body={metodeTemplate} />
                <Column header='Tanggal Bayar' body={tanggalTemplate} />
                <Column header='Status' body={statusTemplate} />
                <Column header='Aksi' body={aksiTemplate} />
              </DataTable>
            </div>

            <div className='flex flex-col gap-3 md:hidden'>
              {pembayaranTampil.map(p => (
                <div
                  key={p.id_pembayaran}
                  className='flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4'
                >
                  <p className='text-lg font-bold text-slate-900'>
                    {penyewaTemplate(p)}
                  </p>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Unit</span>
                    <span>{p.kode_unit}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Periode</span>
                    <span>{p.periode}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Jumlah</span>
                    <span>{jumlahTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Metode</span>
                    <span>{metodeTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Tanggal Bayar</span>
                    <span>{tanggalTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Status</span>
                    {statusTemplate(p)}
                  </div>
                  <div className='mt-2'>{aksiTemplate(p)}</div>
                </div>
              ))}
              {pembayaranTampil.length === 0 && (
                <p className='text-slate-500'>Belum ada pembayaran</p>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}

