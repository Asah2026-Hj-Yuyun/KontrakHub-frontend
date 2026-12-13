import { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import PageHeader from '@/components/layout/PageHeader';
import {
  getUnits,
  addUnit,
  updateUnit,
  deleteUnit,
} from '@/services/api';
import { formatRupiah } from '@/utils/format';

const statusOptions = [
  { label: 'Terisi', value: 'terisi' },
  { label: 'Kosong', value: 'kosong' },
];

export default function UnitsPemilik() {
  const [unitList, setUnitList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [kodeUnit, setKodeUnit] = useState('');
  const [hargaPerBulan, setHargaPerBulan] = useState(null);
  const [lebarUnit, setLebarUnit] = useState(null);
  const [status, setStatus] = useState('kosong');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const data = await getUnits();
      setUnitList(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setKodeUnit('');
    setHargaPerBulan(null);
    setLebarUnit(null);
    setStatus('kosong');
  }

  async function handleSubmit() {
    setError('');
    setMessage('');
    const payload = {
      kode_unit: kodeUnit,
      harga_per_bulan: hargaPerBulan,
      lebar_unit: lebarUnit,
      status,
    };
    try {
      if (editingId) {
        await updateUnit(editingId, payload);
        setMessage('Unit berhasil diubah');
      } else {
        await addUnit(payload);
        setMessage('Unit berhasil ditambah');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleUbah(row) {
    setEditingId(row.id_unit);
    setKodeUnit(row.kode_unit);
    setHargaPerBulan(row.harga_per_bulan);
    setLebarUnit(row.lebar_unit);
    setStatus(row.status);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleHapus(row) {
    confirmDialog({
      message: `Hapus unit ${row.kode_unit}?`,
      header: 'Konfirmasi Hapus',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Hapus',
      rejectLabel: 'Batal',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setError('');
        setMessage('');
        try {
          await deleteUnit(row.id_unit);
          setMessage('Unit berhasil dihapus');
          await loadData();
        } catch (err) {
          setError(err.message);
        }
      },
    });
  }

  function hargaTemplate(row) {
    if (row.harga_per_bulan === null || row.harga_per_bulan === undefined) {
      return 'Belum diisi';
    }
    return formatRupiah(row.harga_per_bulan);
  }

  function lebarTemplate(row) {
    if (row.lebar_unit === null || row.lebar_unit === undefined) {
      return '-';
    }
    return `${row.lebar_unit} m`;
  }

  function statusTemplate(row) {
    if (row.status === 'terisi') {
      return <Tag value="Terisi" severity="success" />;
    }
    return <Tag value="Kosong" severity="danger" />;
  }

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

  function konfirmasiTemplate(row) {
    if (row.perlu_konfirmasi) {
      return <Tag value="Perlu konfirmasi" severity="danger" />;
    }
    return <Tag value="Terkonfirmasi" severity="success" />;
  }

  function penyewaTemplate(row) {
    return row.nama_penyewa || '-';
  }

  function aksiTemplate(row) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          label="Ubah"
          icon="pi pi-pencil"
          severity="help"
          size="small"
          onClick={() => handleUbah(row)}
        />
        <Button
          label="Hapus"
          icon="pi pi-trash"
          severity="danger"
          size="small"
          disabled={row.status === 'terisi'}
          tooltip={row.status === 'terisi' ? 'Unit masih terisi' : ''}
          onClick={() => handleHapus(row)}
        />
      </div>
    );
  }

  return (
    <div>
      <ConfirmDialog />
      <PageHeader
        title="Manajemen Unit"
        subtitle="Kelola data unit kontrakan"
        onReload={loadData}
      />

      {error && (
        <Message severity="error" text={error} className="mb-4 w-full" />
      )}
      {message && (
        <Message severity="success" text={message} className="mb-4 w-full" />
      )}

      <Card title={editingId ? 'Ubah Unit' : 'Tambah Unit'} className="mb-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Kode Unit</label>
            <InputText
              value={kodeUnit}
              onChange={(e) => setKodeUnit(e.target.value)}
              placeholder="Contoh: KTR-11"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Harga per Bulan</label>
            <InputNumber
              value={hargaPerBulan}
              onValueChange={(e) => setHargaPerBulan(e.value)}
              mode="currency"
              currency="IDR"
              locale="id-ID"
              placeholder="Harga per bulan"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Lebar Unit (m)</label>
            <InputNumber
              value={lebarUnit}
              onValueChange={(e) => setLebarUnit(e.value)}
              placeholder="Lebar unit"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Status</label>
            <Dropdown
              value={status}
              options={statusOptions}
              onChange={(e) => setStatus(e.value)}
              placeholder="Pilih status"
            />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            label={editingId ? 'Simpan Perubahan' : 'Tambah Unit'}
            icon={editingId ? 'pi pi-save' : 'pi pi-plus'}
            severity="info"
            onClick={handleSubmit}
          />
          {editingId && (
            <Button
              label="Batal"
              icon="pi pi-times"
              severity="secondary"
              onClick={resetForm}
            />
          )}
        </div>
      </Card>

      <Card title="Daftar Unit">
        {loading ? (
          <p className="text-base text-slate-500">Memuat data unit...</p>
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable
                value={unitList}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                emptyMessage="Belum ada unit"
              >
                <Column field="kode_unit" header="Unit" sortable />
                <Column header="Harga" body={hargaTemplate} />
                <Column header="Lebar" body={lebarTemplate} />
                <Column header="Status" body={statusTemplate} />
                <Column header="Kondisi" body={kondisiTemplate} />
                <Column header="Konfirmasi" body={konfirmasiTemplate} />
                <Column header="Penyewa" body={penyewaTemplate} />
                <Column header="Aksi" body={aksiTemplate} />
              </DataTable>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {unitList.map((u) => (
                <div
                  key={u.id_unit}
                  className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4"
                >
                  <p className="text-lg font-bold text-slate-900">
                    {u.kode_unit}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Harga</span>
                    {hargaTemplate(u)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Lebar</span>
                    {lebarTemplate(u)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Status</span>
                    {statusTemplate(u)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Kondisi</span>
                    {kondisiTemplate(u)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Konfirmasi</span>
                    {konfirmasiTemplate(u)}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Penyewa</span>
                    {penyewaTemplate(u)}
                  </div>
                  <div className="mt-2">{aksiTemplate(u)}</div>
                </div>
              ))}
              {unitList.length === 0 && (
                <p className="text-slate-500">Belum ada unit</p>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}