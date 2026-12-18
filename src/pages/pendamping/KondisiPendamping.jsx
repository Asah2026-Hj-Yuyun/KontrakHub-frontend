import { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import PageHeader from '@/components/layout/PageHeader';
import {
  getKondisi,
  addKondisi,
  konfirmasiKondisi,
  deleteKondisi,
  getUnits,
} from '@/services/api';

const kondisiOptions = [
  { label: 'Baik', value: 'Baik' },
  { label: 'Perlu Cek', value: 'Perlu Cek' },
  { label: 'Perlu Perbaikan', value: 'Perlu Perbaikan' },
];

function formatTanggal(tanggal) {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
  const hari = String(tanggal.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${hari}`;
}

export default function KondisiPendamping() {
  const [kondisiList, setKondisiList] = useState([]);
  const [unitOptions, setUnitOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [unitId, setUnitId] = useState(null);
  const [kondisi, setKondisi] = useState('Baik');
  const [catatan, setCatatan] = useState('');
  const [tanggal, setTanggal] = useState(new Date());

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const data = await getKondisi();
      setKondisiList(data);
      const units = await getUnits();
      setUnitOptions(
        units.map((u) => ({ label: u.kode_unit, value: u.id_unit })),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit() {
    setError('');
    setMessage('');
    try {
      await addKondisi({
        unit_id: unitId,
        kondisi,
        catatan,
        tanggal: formatTanggal(tanggal),
      });
      setMessage('Laporan kondisi berhasil ditambah');
      setCatatan('');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleKonfirmasi(row) {
    setError('');
    setMessage('');
    try {
      await konfirmasiKondisi(row.id_kondisi);
      setMessage('Laporan kondisi berhasil dikonfirmasi');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleHapus(row) {
    setError('');
    setMessage('');
    try {
      await deleteKondisi(row.id_kondisi);
      setMessage('Laporan kondisi berhasil dihapus');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const totalLaporan = kondisiList.length;
  const perluKonfirmasi = kondisiList.filter(
    (k) => k.perlu_konfirmasi,
  ).length;
  const terkonfirmasi = totalLaporan - perluKonfirmasi;

  function kondisiTemplate(row) {
    let severity = 'success';
    if (row.kondisi === 'Perlu Cek') {
      severity = 'warning';
    }
    if (row.kondisi === 'Perlu Perbaikan') {
      severity = 'danger';
    }
    return <Tag value={row.kondisi} severity={severity} />;
  }

  function catatanTemplate(row) {
    return row.catatan || '-';
  }

  function tanggalTemplate(row) {
    return row.tanggal || '-';
  }

  function konfirmasiTemplate(row) {
    if (row.perlu_konfirmasi) {
      return <Tag value="Perlu konfirmasi" severity="danger" />;
    }
    return <Tag value="Terkonfirmasi" severity="success" />;
  }

  function aksiTemplate(row) {
    return (
      <div className="flex flex-wrap gap-2">
        {row.perlu_konfirmasi && (
          <Button
            label="Konfirmasi"
            icon="pi pi-check"
            severity="success"
            size="small"
            onClick={() => handleKonfirmasi(row)}
          />
        )}
        <Button
          label="Hapus"
          icon="pi pi-trash"
          severity="danger"
          size="small"
          onClick={() => handleHapus(row)}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Kondisi Unit"
        subtitle="Monitoring dan konfirmasi kondisi unit kontrakan"
        onReload={loadData}
      />

      {error && (
        <Message severity="error" text={error} className="mb-4 w-full" />
      )}
      {message && (
        <Message severity="success" text={message} className="mb-4 w-full" />
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-base text-slate-500">Total laporan</p>
          <p className="text-3xl font-bold text-slate-900">{totalLaporan}</p>
        </Card>
        <Card>
          <p className="text-base text-slate-500">Perlu konfirmasi</p>
          <p className="text-3xl font-bold text-slate-900">
            {perluKonfirmasi}
          </p>
        </Card>
        <Card>
          <p className="text-base text-slate-500">Terkonfirmasi</p>
          <p className="text-3xl font-bold text-slate-900">
            {terkonfirmasi}
          </p>
        </Card>
      </div>

      <Card title="Tambah Laporan Kondisi">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Unit</label>
            <Dropdown
              value={unitId}
              options={unitOptions}
              onChange={(e) => setUnitId(e.value)}
              placeholder="Pilih unit"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Kondisi</label>
            <Dropdown
              value={kondisi}
              options={kondisiOptions}
              onChange={(e) => setKondisi(e.value)}
              placeholder="Pilih kondisi"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Catatan</label>
            <InputText
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Tulis catatan kondisi"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Tanggal</label>
            <Calendar
              value={tanggal}
              onChange={(e) => setTanggal(e.value)}
              dateFormat="yy-mm-dd"
              showIcon
            />
          </div>
        </div>
        <Button
          label="Tambah Laporan"
          icon="pi pi-plus"
          severity="info"
          style={{ marginTop: '24px' }}
          onClick={handleSubmit}
        />
      </Card>

      <Card title="Daftar Kondisi Unit" className="mt-6">
        {loading ? (
          <p className="text-base text-slate-500">Memuat data kondisi...</p>
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable
                value={kondisiList}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage="Belum ada laporan kondisi"
              >
                <Column field="kode_unit" header="Unit" sortable />
                <Column header="Kondisi" body={kondisiTemplate} />
                <Column
                  field="catatan"
                  header="Catatan"
                  body={catatanTemplate}
                />
                <Column
                  field="tanggal"
                  header="Tanggal"
                  sortable
                  body={tanggalTemplate}
                />
                <Column header="Konfirmasi" body={konfirmasiTemplate} />
                <Column header="Aksi" body={aksiTemplate} />
              </DataTable>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {kondisiList.map((row) => (
                <div
                  key={row.id_kondisi}
                  className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4"
                >
                  <p className="text-lg font-bold text-slate-900">
                    {row.kode_unit}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Kondisi</span>
                    {kondisiTemplate(row)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Catatan</span>
                    <span className="text-right">{row.catatan || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Tanggal</span>
                    <span>{row.tanggal || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Konfirmasi</span>
                    {konfirmasiTemplate(row)}
                  </div>
                  <div className="mt-2">{aksiTemplate(row)}</div>
                </div>
              ))}
              {kondisiList.length === 0 && (
                <p className="text-slate-500">Belum ada laporan kondisi</p>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
