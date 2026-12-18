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
import {
  getPilihanMasaSewa,
  addMasaSewa,
  updateMasaSewa,
  deleteMasaSewa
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

function tambahSebulanKurangSehari (tanggal) {
  const hasil = new Date(tanggal)
  hasil.setMonth(hasil.getMonth() + 1)
  hasil.setDate(hasil.getDate() - 1)
  return hasil
}

function sisaHariKe (tanggalSelesai) {
  const selesai = stringKeTanggal(tanggalSelesai)
  if (!selesai) {
    return null
  }
  const hariIni = new Date()
  hariIni.setHours(0, 0, 0, 0)
  selesai.setHours(0, 0, 0, 0)
  return Math.round((selesai - hariIni) / 86400000)
}

const statusOptions = [
  { label: 'Aktif', value: 'aktif' },
  { label: 'Selesai', value: 'selesai' }
]

export default function MasaSewaPendamping () {
  const [sewaList, setSewaList] = useState([])
  const [penyewaList, setPenyewaList] = useState([])
  const [unitList, setUnitList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [penyewaId, setPenyewaId] = useState(null)
  const [unitId, setUnitId] = useState(null)
  const [tanggalMulai, setTanggalMulai] = useState(null)
  const [tanggalSelesai, setTanggalSelesai] = useState(null)
  const [hariJatuhTempo, setHariJatuhTempo] = useState(null)
  const [status, setStatus] = useState('aktif')
  const [cari, setCari] = useState('')

  async function loadData () {
    setLoading(true)
    setError('')
    try {
      const pilihan = await getPilihanMasaSewa()
      setSewaList(pilihan.sewa)
      setPenyewaList(pilihan.penyewa)
      setUnitList(pilihan.unit)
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
    setPenyewaId(null)
    setUnitId(null)
    setTanggalMulai(null)
    setTanggalSelesai(null)
    setHariJatuhTempo(null)
    setStatus('aktif')
  }

  function kodeUnitDariId (idUnit) {
    const unit = unitList.find(u => u.id_unit === idUnit)
    return unit ? unit.kode_unit : '-'
  }

  const penyewaOptions = penyewaList.map(p => ({
    label: `${p.kode} — ${kodeUnitDariId(p.unit_id)}`,
    value: p.id_penyewa
  }))

  const unitSudahAdaSewaAktif = sewaList
    .filter(s => s.status === 'aktif' && s.id_masa_sewa !== editingId)
    .map(s => s.unit_id)

  const unitOptions = unitList
    .filter(
      u => !unitSudahAdaSewaAktif.includes(u.id_unit) || u.id_unit === unitId
    )
    .map(u => ({
      label: u.kode_unit,
      value: u.id_unit
    }))

  function handlePenyewaBerubah (nilai) {
    setPenyewaId(nilai)
    const penyewa = penyewaList.find(p => p.id_penyewa === nilai)
    if (penyewa) {
      setUnitId(penyewa.unit_id)
    }
  }

  function handleMulaiBerubah (nilai) {
    setTanggalMulai(nilai)
    if (nilai) {
      setHariJatuhTempo(nilai.getDate())
      if (!tanggalSelesai) {
        setTanggalSelesai(tambahSebulanKurangSehari(nilai))
      }
    }
  }

  async function handleSubmit () {
    setError('')
    setMessage('')
    if (!penyewaId) {
      setError('Penyewa wajib dipilih.')
      return
    }
    if (!unitId) {
      setError('Unit wajib dipilih.')
      return
    }
    if (!tanggalMulai || !tanggalSelesai) {
      setError('Tanggal mulai dan tanggal selesai wajib diisi.')
      return
    }
    if (tanggalSelesai < tanggalMulai) {
      setError('Tanggal selesai tidak boleh sebelum tanggal mulai.')
      return
    }
    if (!hariJatuhTempo || hariJatuhTempo < 1 || hariJatuhTempo > 31) {
      setError('Hari jatuh tempo harus 1 sampai 31.')
      return
    }
    const payload = {
      penyewa_id: penyewaId,
      unit_id: unitId,
      tanggal_mulai: tanggalKeString(tanggalMulai),
      tanggal_selesai: tanggalKeString(tanggalSelesai),
      hari_jatuh_tempo: hariJatuhTempo,
      status
    }
    try {
      if (editingId) {
        await updateMasaSewa(editingId, payload)
        setMessage('Masa sewa berhasil diubah')
      } else {
        await addMasaSewa(payload)
        setMessage('Masa sewa berhasil ditambah')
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
    setEditingId(row.id_masa_sewa)
    setPenyewaId(row.penyewa_id)
    setUnitId(row.unit_id)
    setTanggalMulai(stringKeTanggal(row.tanggal_mulai))
    setTanggalSelesai(stringKeTanggal(row.tanggal_selesai))
    setHariJatuhTempo(row.hari_jatuh_tempo)
    setStatus(row.status)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleHapus (row) {
    confirmDialog({
      message: `Hapus masa sewa ${row.kode_penyewa} di ${row.kode_unit}?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Hapus',
      rejectLabel: 'Batal',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setError('')
        setMessage('')
        try {
          await deleteMasaSewa(row.id_masa_sewa)
          setMessage('Masa sewa berhasil dihapus')
          await loadData()
        } catch (err) {
          setError(err.message)
        }
      }
    })
  }

  const sewaAktif = sewaList.filter(s => s.status === 'aktif').length
  const sewaSelesai = sewaList.filter(s => s.status === 'selesai').length
  const mendekatiAkhir = sewaList.filter(s => {
    const sisa = sisaHariKe(s.tanggal_selesai)
    return s.status === 'aktif' && sisa !== null && sisa >= 0 && sisa <= 10
  }).length

  const sewaTampil = sewaList.filter(s => {
    const kata = cari.trim().toLowerCase()
    if (!kata) {
      return true
    }
    const gabungan = `${s.kode_penyewa} ${s.nama_penyewa} ${s.kode_unit} ${s.status}`
    return gabungan.toLowerCase().includes(kata)
  })

  function penyewaTemplate (row) {
    if (row.nama_penyewa && row.nama_penyewa !== row.kode_penyewa) {
      return `${row.kode_penyewa} — ${row.nama_penyewa}`
    }
    return row.kode_penyewa
  }

  function statusTemplate (row) {
    if (row.status === 'aktif') {
      return <Tag value='Aktif' severity='success' />
    }
    return <Tag value='Selesai' severity='secondary' />
  }

  function sisaTemplate (row) {
    const sisa = sisaHariKe(row.tanggal_selesai)
    if (sisa === null) {
      return '-'
    }
    if (sisa < 0) {
      return `Lewat ${Math.abs(sisa)} hari`
    }
    if (sisa === 0) {
      return 'Hari ini'
    }
    return `${sisa} hari lagi`
  }

  function aksiTemplate (row) {
    return (
      <div className='flex flex-wrap gap-2'>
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
        title='Masa Sewa'
        subtitle='Kelola periode sewa penyewa kontrakan Hj. Yuyun'
        onReload={loadData}
      />

      <div className='mb-6 grid gap-4 md:grid-cols-3'>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-calendar' />
            Sewa aktif
          </p>
          <p className='text-3xl font-bold text-emerald-600'>{sewaAktif}</p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-clock' />
            Mendekati akhir (10 hari)
          </p>
          <p className='text-3xl font-bold text-amber-600'>{mendekatiAkhir}</p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-check-circle' />
            Sewa selesai
          </p>
          <p className='text-3xl font-bold text-slate-900'>{sewaSelesai}</p>
        </Card>
      </div>

      {error && (
        <Message severity='error' text={error} className='mb-4 w-full' />
      )}
      {message && (
        <Message severity='success' text={message} className='mb-4 w-full' />
      )}

      <Card
        title={editingId ? 'Ubah Masa Sewa' : 'Tambah Masa Sewa'}
        className='mb-6'
      >
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Penyewa</label>
            <Dropdown
              value={penyewaId}
              options={penyewaOptions}
              onChange={e => handlePenyewaBerubah(e.value)}
              placeholder='Pilih penyewa'
              filter
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Unit</label>
            <Dropdown
              value={unitId}
              options={unitOptions}
              onChange={e => setUnitId(e.value)}
              placeholder='Pilih unit'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Tanggal Mulai</label>
            <Calendar
              value={tanggalMulai}
              onChange={e => handleMulaiBerubah(e.value)}
              dateFormat='dd-mm-yy'
              showIcon
              placeholder='Pilih tanggal mulai'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Tanggal Selesai</label>
            <Calendar
              value={tanggalSelesai}
              onChange={e => setTanggalSelesai(e.value)}
              dateFormat='dd-mm-yy'
              showIcon
              placeholder='Pilih tanggal selesai'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Hari Jatuh Tempo</label>
            <InputNumber
              value={hariJatuhTempo}
              onValueChange={e => setHariJatuhTempo(e.value)}
              min={1}
              max={31}
              placeholder='Contoh: 10'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Status</label>
            <Dropdown
              value={status}
              options={statusOptions}
              onChange={e => setStatus(e.value)}
              disabled={!editingId}
              placeholder='Pilih status'
            />
          </div>
        </div>
        <div className='mt-6 flex flex-wrap gap-2'>
          <Button
            label={editingId ? 'Simpan Perubahan' : 'Tambah Masa Sewa'}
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

      <Card title='Daftar Masa Sewa'>
        <div className='mb-4 flex flex-col gap-2'>
          <label className='text-base font-medium'>Cari masa sewa</label>
          <InputText
            value={cari}
            onChange={e => setCari(e.target.value)}
            placeholder='Ketik kode penyewa, nama, atau unit'
          />
        </div>
        {loading ? (
          <p className='text-base text-slate-500'>Memuat masa sewa...</p>
        ) : (
          <>
            <div className='hidden md:block'>
              <DataTable
                value={sewaTampil}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage='Belum ada masa sewa'
              >
                <Column header='Penyewa' body={penyewaTemplate} sortable />
                <Column field='kode_unit' header='Unit' sortable />
                <Column field='tanggal_mulai' header='Mulai' sortable />
                <Column field='tanggal_selesai' header='Selesai' sortable />
                <Column field='hari_jatuh_tempo' header='Jatuh Tempo' />
                <Column header='Sisa' body={sisaTemplate} />
                <Column header='Status' body={statusTemplate} />
                <Column header='Aksi' body={aksiTemplate} />
              </DataTable>
            </div>

            <div className='flex flex-col gap-3 md:hidden'>
              {sewaTampil.map(s => (
                <div
                  key={s.id_masa_sewa}
                  className='flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4'
                >
                  <p className='text-lg font-bold text-slate-900'>
                    {penyewaTemplate(s)}
                  </p>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Unit</span>
                    <span>{s.kode_unit}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Mulai</span>
                    <span>{s.tanggal_mulai}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Selesai</span>
                    <span>{s.tanggal_selesai}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Jatuh Tempo</span>
                    <span>Tanggal {s.hari_jatuh_tempo}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Sisa</span>
                    <span>{sisaTemplate(s)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Status</span>
                    {statusTemplate(s)}
                  </div>
                  <div className='mt-2'>{aksiTemplate(s)}</div>
                </div>
              ))}
              {sewaTampil.length === 0 && (
                <p className='text-slate-500'>Belum ada masa sewa</p>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
