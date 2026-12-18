import { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Calendar } from 'primereact/calendar';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import PageHeader from '@/components/layout/PageHeader';
import { getDashboard, getWhatsapp } from '@/services/api';
import { formatRupiah } from '@/utils/format';

function formatPeriode(tanggal) {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
  return `${tahun}-${bulan}`;
}

function sisaHariText(sisaHari) {
  if (sisaHari < 0) {
    return `Telat ${Math.abs(sisaHari)} hari`;
  }
  if (sisaHari === 0) {
    return 'Hari ini';
  }
  return `${sisaHari} hari lagi`;
}

export default function DashboardPendamping() {
  const [periode, setPeriode] = useState(new Date());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [waMessage, setWaMessage] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const result = await getDashboard(formatPeriode(periode));
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleWhatsapp(row) {
    setError('');
    setWaMessage('');
    try {
      const result = await getWhatsapp(row.jenis, row.id);
      setWaMessage(
        `Pratinjau WA untuk ${row.nama}: ${result.pesan || 'Pesan siap dikirim'}`,
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function hargaTemplate(row) {
    if (row.harga_per_bulan === null || row.harga_per_bulan === undefined) {
      return 'Belum diisi';
    }
    return formatRupiah(row.harga_per_bulan);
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

  function sisaHariTemplate(row) {
    return sisaHariText(row.sisa_hari);
  }

  function waTemplate(row) {
    return (
      <Button
        label="Pratinjau WA"
        icon="pi pi-whatsapp"
        severity="success"
        size="small"
        onClick={() => handleWhatsapp(row)}
      />
    );
  }

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Dashboard"
          subtitle="Ringkasan monitoring kontrakan"
          onReload={loadData}
        />
        <p className="text-base text-slate-500">Memuat dashboard...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <PageHeader
          title="Dashboard"
          subtitle="Ringkasan monitoring kontrakan"
          onReload={loadData}
        />
        {error && (
          <Message severity="error" text={error} className="w-full" />
        )}
      </div>
    );
  }

  const cards = [
    { label: 'Total unit', value: data.total_unit, icon: 'pi pi-building' },
    { label: 'Unit terisi', value: data.unit_terisi, icon: 'pi pi-check' },
    { label: 'Unit kosong', value: data.unit_kosong, icon: 'pi pi-home' },
    {
      label: 'Perlu konfirmasi',
      value: data.perlu_konfirmasi,
      icon: 'pi pi-wrench',
    },
    {
      label: 'Masa sewa mendekati akhir',
      value: data.masa_sewa_mendekati_akhir,
      icon: 'pi pi-calendar',
    },
    {
      label: 'Total tagihan',
      value: formatRupiah(data.total_tagihan),
      icon: 'pi pi-wallet',
    },
    {
      label: 'Total lunas',
      value: formatRupiah(data.total_lunas),
      icon: 'pi pi-check',
    },
    {
      label: 'Belum lunas',
      value: formatRupiah(data.total_belum_lunas),
      icon: 'pi pi-clock',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan monitoring kontrakan"
        onReload={loadData}
      />

      {error && (
        <Message severity="error" text={error} className="mb-4 w-full" />
      )}
      {waMessage && (
        <Message severity="success" text={waMessage} className="mb-4 w-full" />
      )}

      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-base font-medium">Periode</label>
            <Calendar
              value={periode}
              onChange={(e) => setPeriode(e.value)}
              view="month"
              dateFormat="mm/yy"
              showIcon
            />
          </div>
          <Button
            label="Tampilkan"
            icon="pi pi-search"
            severity="contrast"
            onClick={loadData}
          />
        </div>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <div className="flex items-center gap-3">
              <i className={`${card.icon} text-2xl text-emerald-600`} />
              <div>
                <p className="text-base text-slate-500">{card.label}</p>
                <p className="text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Ringkasan Unit" className="mb-6">
        <div className="hidden md:block">
          <DataTable
            value={data.units}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 20]}
            stripedRows
            emptyMessage="Belum ada data unit"
          >
            <Column field="kode_unit" header="Unit" sortable />
            <Column header="Harga" body={hargaTemplate} />
            <Column header="Status" body={statusTemplate} />
            <Column header="Kondisi" body={kondisiTemplate} />
            <Column header="Konfirmasi" body={konfirmasiTemplate} />
          </DataTable>
        </div>

        <div className="flex flex-col gap-3 md:hidden">
          {data.units.map((u) => (
            <div
              key={u.kode_unit}
              className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4"
            >
              <p className="text-lg font-bold text-slate-900">{u.kode_unit}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Harga</span>
                {hargaTemplate(u)}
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
            </div>
          ))}
          {data.units.length === 0 && (
            <p className="text-slate-500">Belum ada data unit</p>
          )}
        </div>
      </Card>

      <Card title="Reminder Aktif">
        <div className="hidden md:block">
          <DataTable
            value={data.reminders}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 20]}
            stripedRows
            emptyMessage="Tidak ada reminder aktif"
          >
            <Column field="jenis" header="Jenis" />
            <Column field="kode_unit" header="Unit" />
            <Column field="nama" header="Penyewa" />
            <Column field="tanggal" header="Tanggal" />
            <Column header="Sisa Hari" body={sisaHariTemplate} />
            <Column header="Aksi" body={waTemplate} />
          </DataTable>
        </div>

        <div className="flex flex-col gap-3 md:hidden">
          {data.reminders.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4"
            >
              <p className="text-lg font-bold text-slate-900">
                {r.jenis} - {r.kode_unit}
              </p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Penyewa</span>
                <span>{r.nama}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Tanggal</span>
                <span>{r.tanggal}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Sisa hari</span>
                <span>{sisaHariText(r.sisa_hari)}</span>
              </div>
              <div className="mt-2">{waTemplate(r)}</div>
            </div>
          ))}
          {data.reminders.length === 0 && (
            <p className="text-slate-500">Tidak ada reminder aktif</p>
          )}
        </div>
      </Card>
    </div>
  );
}
