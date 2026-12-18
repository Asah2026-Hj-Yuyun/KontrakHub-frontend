import { useEffect, useState } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Tag } from 'primereact/tag'
import { Calendar } from 'primereact/calendar'
import { Card } from 'primereact/card'
import { Message } from 'primereact/message'
import { Dialog } from 'primereact/dialog'
import PageHeader from '@/components/layout/PageHeader'
import { formatRupiah } from '@/utils/format'
import { getPengingat, getWhatsappPreview } from '@/services/api'

function tanggalKeString (nilai) {
  if (!nilai) {
    return ''
  }
  const tahun = nilai.getFullYear()
  const bulan = String(nilai.getMonth() + 1).padStart(2, '0')
  const tanggal = String(nilai.getDate()).padStart(2, '0')
  return `${tahun}-${bulan}-${tanggal}`
}

export default function ReminderPendamping () {
  const [pengingatList, setPengingatList] = useState([])
  const [periode, setPeriode] = useState('')
  const [tanggal, setTanggal] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(null)
  const [previewVisible, setPreviewVisible] = useState(false)

  async function loadData (tanggalPilih) {
    setLoading(true)
    setError('')
    try {
      const hasil = await getPengingat(tanggalKeString(tanggalPilih))
      setPengingatList(hasil.pengingat)
      setPeriode(hasil.periode)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(tanggal)
  }, [])

  function handleTanggalBerubah (nilai) {
    setTanggal(nilai)
    if (nilai) {
      loadData(nilai)
    }
  }

  async function handlePratinjau (row) {
    setError('')
    setMessage('')
    try {
      const hasil = await getWhatsappPreview(
        row.id_masa_sewa,
        tanggalKeString(tanggal)
      )
      setPreview(hasil)
      setPreviewVisible(true)
    } catch (err) {
      setError(err.message)
    }
  }

  function handleBukaWhatsapp () {
    if (preview) {
      window.open(preview.url, '_blank')
      setMessage(
        'WhatsApp dibuka dengan pesan siap kirim. Periksa dulu, lalu kirim manual. Status pembayaran tidak berubah.'
      )
    }
  }

  const jatuhTempoHariIni = pengingatList.filter(p => p.sisa_hari === 0).length
  const perluTindakLanjut = pengingatList.filter(
    p => p.perlu_tindak_lanjut
  ).length
  const totalTagihan = pengingatList.reduce((total, p) => total + p.jumlah, 0)

  function penyewaTemplate (row) {
    if (row.nama_penyewa && row.nama_penyewa !== row.kode_penyewa) {
      return `${row.kode_penyewa} — ${row.nama_penyewa}`
    }
    return row.kode_penyewa
  }

  function sisaTemplate (row) {
    if (row.sisa_hari === 0) {
      return 'Hari ini'
    }
    return `${row.sisa_hari} hari lagi`
  }

  function jumlahTemplate (row) {
    return formatRupiah(row.jumlah)
  }

  function statusTemplate (row) {
    if (row.status_pembayaran === 'menunggu_verifikasi') {
      return <Tag value='Menunggu verifikasi' severity='warning' />
    }
    return <Tag value='Belum ditagih' severity='danger' />
  }

  function aksiTemplate (row) {
    return (
      <Button
        label='Pratinjau WA'
        icon='pi pi-whatsapp'
        severity='success'
        size='small'
        disabled={!row.nomor_hp}
        tooltip={row.nomor_hp ? 'Lihat pesan WhatsApp' : 'Nomor HP belum diisi'}
        onClick={() => handlePratinjau(row)}
      />
    )
  }

  const dialogFooter = (
    <div className='flex flex-wrap gap-2'>
      <Button
        label='Buka WhatsApp'
        icon='pi pi-whatsapp'
        severity='success'
        onClick={handleBukaWhatsapp}
      />
      <Button
        label='Tutup'
        icon='pi pi-times'
        severity='secondary'
        onClick={() => setPreviewVisible(false)}
      />
    </div>
  )

  return (
    <div>
      <PageHeader
        title='Reminder & WhatsApp'
        subtitle='Pengingat jatuh tempo 0 sampai 7 hari, kirim WhatsApp manual'
        onReload={() => loadData(tanggal)}
      />

      <div className='mb-6 grid gap-4 md:grid-cols-3'>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-bell' />
            Total pengingat
          </p>
          <p className='text-3xl font-bold text-slate-900'>
            {pengingatList.length}
          </p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-clock' />
            Jatuh tempo hari ini
          </p>
          <p className='text-3xl font-bold text-rose-600'>
            {jatuhTempoHariIni}
          </p>
        </Card>
        <Card>
          <p className='flex items-center gap-2 text-base text-slate-500'>
            <i className='pi pi-wallet' />
            Total tagihan pengingat
          </p>
          <p className='text-3xl font-bold text-amber-600'>
            {formatRupiah(totalTagihan)}
          </p>
        </Card>
      </div>

      {error && (
        <Message severity='error' text={error} className='mb-4 w-full' />
      )}
      {message && (
        <Message severity='success' text={message} className='mb-4 w-full' />
      )}

      <Card title='Pengingat Jatuh Tempo' className='mb-6'>
        <div className='mb-4 flex flex-col gap-2'>
          <label className='text-base font-medium'>Tanggal acuan</label>
          <Calendar
            value={tanggal}
            onChange={e => handleTanggalBerubah(e.value)}
            dateFormat='dd-mm-yy'
            showIcon
            placeholder='Pilih tanggal'
          />
          <p className='text-base text-slate-500'>
            Periode {periode || '-'} · Perlu tindak lanjut (sisa 0–3 hari):{' '}
            {perluTindakLanjut}
          </p>
        </div>
        {loading ? (
          <p className='text-base text-slate-500'>Memuat pengingat...</p>
        ) : (
          <>
            <div className='hidden md:block'>
              <DataTable
                value={pengingatList}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage='Tidak ada pengingat pada tanggal ini'
              >
                <Column header='Penyewa' body={penyewaTemplate} sortable />
                <Column field='kode_unit' header='Unit' sortable />
                <Column
                  field='tanggal_jatuh_tempo'
                  header='Jatuh Tempo'
                  sortable
                />
                <Column header='Sisa' body={sisaTemplate} />
                <Column header='Jumlah' body={jumlahTemplate} />
                <Column header='Status Pembayaran' body={statusTemplate} />
                <Column header='Aksi' body={aksiTemplate} />
              </DataTable>
            </div>

            <div className='flex flex-col gap-3 md:hidden'>
              {pengingatList.map(p => (
                <div
                  key={p.id_masa_sewa}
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
                    <span className='text-slate-500'>Jatuh Tempo</span>
                    <span>{p.tanggal_jatuh_tempo}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Sisa</span>
                    <span>{sisaTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Jumlah</span>
                    <span>{jumlahTemplate(p)}</span>
                  </div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-slate-500'>Status</span>
                    {statusTemplate(p)}
                  </div>
                  <div className='mt-2'>{aksiTemplate(p)}</div>
                </div>
              ))}
              {pengingatList.length === 0 && (
                <p className='text-slate-500'>
                  Tidak ada pengingat pada tanggal ini
                </p>
              )}
            </div>
          </>
        )}
      </Card>

      <Dialog
        header='Pratinjau Pesan WhatsApp'
        visible={previewVisible}
        style={{ width: 'min(560px, 92vw)' }}
        footer={dialogFooter}
        onHide={() => setPreviewVisible(false)}
      >
        {preview && (
          <div className='flex flex-col gap-3'>
            <p className='text-base text-slate-500'>
              Tujuan: {preview.kode_penyewa} · {preview.kode_unit} ·{' '}
              {preview.nomor_tujuan}
            </p>
            <div className='rounded-lg border border-slate-200 bg-slate-50 p-4'>
              <p className='text-base text-slate-900'>{preview.template}</p>
            </div>
            <p className='text-base text-slate-500'>
              Tombol Buka WhatsApp membuka wa.me dengan pesan ini terisi. Kamu
              periksa dulu, lalu klik kirim sendiri di WhatsApp. Mengirim
              pengingat tidak mengubah status pembayaran.
            </p>
          </div>
        )}
      </Dialog>
    </div>
  )
}

