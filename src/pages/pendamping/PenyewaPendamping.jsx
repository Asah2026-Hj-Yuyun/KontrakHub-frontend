import { useEffect, useState } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { Dropdown } from 'primereact/dropdown'
import { InputText } from 'primereact/inputtext'
import { Card } from 'primereact/card'
import { Message } from 'primereact/message'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog'
import PageHeader from '@/components/layout/PageHeader'
import {
  getPenyewa,
  addPenyewa,
  updatePenyewa,
  deletePenyewa,
  getUnits
} from '@/services/api'

function nomorWhatsapp (nomorHp) {
  const digit = String(nomorHp || '').replace(/\D/g, '')
  if (!digit) {
    return ''
  }
  if (digit.startsWith('62')) {
    return digit
  }
  if (digit.startsWith('0')) {
    return `62${digit.slice(1)}`
  }
  return digit
}

export default function PenyewaPendamping () {
  const [penyewaList, setPenyewaList] = useState([])
  const [unitList, setUnitList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [kode, setKode] = useState('')
  const [nama, setNama] = useState('')
  const [nomorHp, setNomorHp] = useState('')
  const [unitId, setUnitId] = useState(null)
  const [cari, setCari] = useState('')

  async function loadData () {
    setLoading(true)
    setError('')
    try {
      const penyewaData = await getPenyewa()
      const unitData = await getUnits()
      setPenyewaList(penyewaData)
      setUnitList(unitData)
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
    setKode('')
    setNama('')
    setNomorHp('')
    setUnitId(null)
  }

  function kodeUnitDariId (idUnit) {
    const unit = unitList.find(u => u.id_unit === idUnit)
    return unit ? unit.kode_unit : '-'
  }

  const unitOptions = unitList
    .filter(u => u.status === 'kosong' || u.id_unit === unitId)
    .map(u => ({
      label:
        u.id_unit === unitId && editingId
          ? `${u.kode_unit} — unit saat ini`
          : `${u.kode_unit} — kosong`,
      value: u.id_unit
    }))

  async function handleSubmit () {
    setError('')
    setMessage('')
    const kodeBersih = kode.trim().toUpperCase()
    if (!kodeBersih) {
      setError('Kode penyewa wajib diisi.')
      return
    }
    if (!/^PNY-(0[1-9]|10)$/.test(kodeBersih)) {
      setError('Kode penyewa harus PNY-01 sampai PNY-10.')
      return
    }
    if (!unitId) {
      setError('Unit wajib dipilih.')
      return
    }
    const payload = {
      kode: kodeBersih,
      nama: nama.trim(),
      nomor_hp: nomorHp.trim(),
      unit_id: unitId
    }
    try {
      if (editingId) {
        await updatePenyewa(editingId, payload)
        setMessage('Data penyewa berhasil diubah')
      } else {
        await addPenyewa(payload)
        setMessage('Penyewa berhasil ditambah, unit menjadi terisi')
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
    setEditingId(row.id_penyewa)
    setKode(row.kode || '')
    setNama(row.nama || '')
    setNomorHp(row.nomor_hp || '')
    setUnitId(row.unit_id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleHapus (row) {
    confirmDialog({
      message: `Hapus penyewa ${row.kode}? Unit ${kodeUnitDariId(
        row.unit_id
      )} akan kembali kosong.`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Hapus',
      rejectLabel: 'Batal',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setError('')
        setMessage('')
        try {
          await deletePenyewa(row.id_penyewa)
          setMessage('Penyewa berhasil dihapus, unit kembali kosong')
          await loadData()
        } catch (err) {
          setError(err.message)
        }
      }
    })
  }

  function handleWhatsapp (row) {
    const nomor = nomorWhatsapp(row.nomor_hp)
    if (!nomor) {
      setError('Nomor HP penyewa ini belum diisi.')
      return
    }
    const sapaan = row.nama ? `Halo ${row.nama},` : 'Halo,'
    const teks = `${sapaan} kami dari Kontrakan Hj. Yuyun.`
    window.open(
      `https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`,
      '_blank'
    )
  }

  const totalPenyewa = penyewaList.length
  const unitKosong = unitList.filter(u => u.status === 'kosong').length
  const tanpaNomorHp = penyewaList.filter(p => !p.nomor_hp).length

  const penyewaTampil = penyewaList.filter(p => {
    const kata = cari.trim().toLowerCase()
    if (!kata) {
      return true
    }
    const gabungan = `${p.kode} ${p.nama || ''} ${kodeUnitDariId(p.unit_id)}`
    return gabungan.toLowerCase().includes(kata)
  })

  function namaTemplate (row) {
    return row.nama || '-'
  }

  function nomorTemplate (row) {
    return row.nomor_hp || '-'
  }

  function unitTemplate (row) {
    return row.kode_unit || kodeUnitDariId(row.unit_id)
  }

  function statusTemplate () {
    return <Tag value='Terisi' severity='success' />
  }

  function aksiTemplate (row) {
    return (
      <div className='flex flex-wrap gap-2'>
        <Button
          label='WA'
          icon='pi pi-whatsapp'
          severity='success'
          size='small'
          disabled={!row.nomor_hp}
          tooltip={row.nomor_hp ? 'Chat WhatsApp' : 'Nomor HP belum diisi'}
          onClick={() => handleWhatsapp(row)}
        />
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
        title='Data Penyewa'
        subtitle='Kelola penyewa kontrakan Hj. Yuyun'
        onReload={loadData}
      />

      <div className='mb-6 grid gap-4 md:grid-cols-3'>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-users' />
            Total penyewa
          </p>
          <p className='text-3xl font-bold text-slate-900'>{totalPenyewa}</p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-home' />
            Unit kosong tersedia
          </p>
          <p className='text-3xl font-bold text-rose-600'>{unitKosong}</p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-phone' />
            Tanpa nomor HP
          </p>
          <p className='text-3xl font-bold text-amber-600'>{tanpaNomorHp}</p>
        </Card>
      </div>

      {error && (
        <Message severity='error' text={error} className='mb-4 w-full' />
      )}
      {message && (
        <Message severity='success' text={message} className='mb-4 w-full' />
      )}

      <Card
        title={editingId ? 'Ubah Penyewa' : 'Tambah Penyewa'}
        className='mb-6'
      >
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Kode Penyewa</label>
            <InputText
              value={kode}
              onChange={e => setKode(e.target.value.toUpperCase())}
              placeholder='Contoh: PNY-07'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Nama Penyewa</label>
            <InputText
              value={nama}
              onChange={e => setNama(e.target.value)}
              placeholder='Boleh dikosongkan'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Nomor HP</label>
            <InputText
              value={nomorHp}
              onChange={e => setNomorHp(e.target.value)}
              placeholder='Contoh: 081200000007'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-base font-medium'>Unit</label>
            <Dropdown
              value={unitId}
              options={unitOptions}
              onChange={e => setUnitId(e.value)}
              placeholder={
                unitOptions.length === 0
                  ? 'Tidak ada unit kosong'
                  : 'Pilih unit kosong'
              }
            />
          </div>
        </div>
        <div className='mt-6 flex flex-wrap gap-2'>
          <Button
            label={editingId ? 'Simpan Perubahan' : 'Tambah Penyewa'}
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

      <Card title='Daftar Penyewa'>
        <div className='mb-4 flex flex-col gap-2'>
          <label className='text-base font-medium'>Cari penyewa</label>
          <InputText
            value={cari}
            onChange={e => setCari(e.target.value)}
            placeholder='Ketik kode, nama, atau unit'
          />
        </div>
        {loading ? (
          <p className='text-base text-slate-500'>Memuat data penyewa...</p>
        ) : (
          <>
            <div className='hidden md:block'>
              <DataTable
                value={penyewaTampil}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage='Belum ada penyewa'
              >
                <Column field='kode' header='Kode' sortable />
                <Column header='Nama' body={namaTemplate} />
                <Column header='Nomor HP' body={nomorTemplate} />
                <Column header='Unit' body={unitTemplate} sortable />
                <Column header='Status Unit' body={statusTemplate} />
                <Column header='Aksi' body={aksiTemplate} />
              </DataTable>
            </div>

            <div className='flex flex-col gap-3 md:hidden'>
              {penyewaTampil.map(p => (
                <div
                  key={p.id_penyewa}
                  className='flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4'
                >
                  <p className='text-lg font-bold text-slate-900'>{p.kode}</p>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Nama</span>
                    <span>{namaTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Nomor HP</span>
                    <span>{nomorTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Unit</span>
                    <span>{unitTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Status Unit</span>
                    {statusTemplate(p)}
                  </div>
                  <div className='mt-2'>{aksiTemplate(p)}</div>
                </div>
              ))}
              {penyewaTampil.length === 0 && (
                <p className='text-slate-500'>Belum ada penyewa</p>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}

