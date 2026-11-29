import { useEffect, useState } from 'react';
import {
  Building2,
  AlertTriangle,
  CalendarClock,
  Wallet,
  RefreshCw,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
} from 'lucide-react';
import { getDashboardData, addUnit, updateUnit, deleteUnit } from '../services/api';

const formatRupiah = (amount) => {
  if (amount === null || amount === undefined) {
    return 'Belum diisi';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function DashboardPage() {
  const [units, setUnits] = useState([]);
  const [source, setSource] = useState('demo');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getDashboardData();
      setUnits(res.units);
      setSource(res.source);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // CRUD
  const handleAdd = () => {
    setEditingUnit(null);
    setModalOpen(true);
  };

  const handleEdit = (unit) => {
    setEditingUnit(unit);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus unit ini?')) {
      await deleteUnit(id);
      await loadData();
    }
  };

  const handleSubmit = async (payload) => {
    if (editingUnit) {
      await updateUnit(editingUnit.idUnit, payload);
    } else {
      await addUnit(payload);
    }
    setModalOpen(false);
    await loadData();
  };

  const handleCancel = () => {
    setModalOpen(false);
  };

  const totalUnit = units.length;
  const unitTerisi = units.filter((u) => u.status === 'terisi').length;
  const unitKosong = units.filter((u) => u.status === 'kosong').length;
  const unitPerluKonfirmasi = units.filter((u) => u.perluKonfirmasi).length;
  const sewaMendekatiAkhir = units.filter((u) => u.sewa && typeof u.sewa.sisaHari === 'number' && u.sewa.sisaHari <= 14);

  const pembayaranStats = units.reduce(
    (acc, u) => {
      if (u.pembayaran && typeof u.pembayaran.nominal === 'number') {
        acc.total += u.pembayaran.nominal;
        if (u.pembayaran.status === 'lunas') {
          acc.dibayar += u.pembayaran.nominal;
        } else {
          acc.belumDibayar += u.pembayaran.nominal;
        }
      }
      return acc;
    },
    
    { 
      total: 0, 
      dibayar: 0, 
      belumDibayar: 0 
    });

  const alerts = [
    ...units.filter((u) => u.pembayaran?.status === 'belum_bayar').map((u) => ({
      id: `pay-${u.idUnit}`,
      kode: u.kodeUnit,
      pesan: `Pembayaran belum lunas (${formatRupiah(u.pembayaran.nominal)})`,
    })),

    ...sewaMendekatiAkhir.map((u) => ({
      id: `lease-${u.idUnit}`,
      kode: u.kodeUnit,
      pesan: `Masa sewa berakhir dalam ${u.sewa.sisaHari} hari`,
    })),
    
    ...units.filter((u) => u.perluKonfirmasi).map((u) => ({
      id: `cond-${u.idUnit}`,
      kode: u.kodeUnit,
      pesan: 'Kondisi unit perlu dikonfirmasi pengelola',
    })),
].slice(0, 6);

  const filteredUnits = units.filter((u) => {
    if (filter === 'terisi') return u.status === 'terisi';
    if (filter === 'kosong') return u.status === 'kosong';
    if (filter === 'konfirmasi') return u.perluKonfirmasi;
    return true;
  });

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2 className="dashboard-title">Dashboard Monitoring</h2>
          <p className="dashboard-subtitle">
            Ringkasan operasional unit, masa sewa, dan pembayaran Kontrakan Hj. Yuyun
          </p>
        </div>
        <div className="dashboard-actions">
          <span className={`source-badge ${source === 'live' ? 'live' : 'demo'}`}>
            {source === 'live' ? 'Terhubung ke Backend' : 'Mode Demo / Fixture'}
          </span>
          <button onClick={loadData} disabled={loading} className="btn-refresh">
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            Muat Ulang
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-header">
            <span className="kpi-label">Status Unit</span>
            <Building2 size={20} color="#059669" />
          </div>
          <p className="kpi-value">{totalUnit} Unit</p>
          <div className="kpi-badges">
            <span className="badge-green">{unitTerisi} Terisi</span>
            <span className="badge-gray">{unitKosong} Kosong</span>
          </div>
        </div>

        <div className="card">
          <div className="kpi-header">
            <span className="kpi-label">Perlu Konfirmasi</span>
            <AlertTriangle size={20} color="#f59e0b" />
          </div>
          <p className="kpi-value">{unitPerluKonfirmasi} Unit</p>
          <p className="kpi-subtext">Menunggu pengecekan kondisi</p>
        </div>

        <div className="card">
          <div className="kpi-header">
            <span className="kpi-label">Sewa Hampir Berakhir</span>
            <CalendarClock size={20} color="#f43f5e" />
          </div>
          <p className="kpi-value">{sewaMendekatiAkhir.length} Penyewa</p>
          <p className="kpi-subtext">Batas waktu kurang dari 14 hari</p>
        </div>

        <div className="card">
          <div className="kpi-header">
            <span className="kpi-label">Pembayaran Bulan Ini</span>
            <Wallet size={20} color="#2563eb" />
          </div>
          <p className="kpi-value-sm">{formatRupiah(pembayaranStats.total)}</p>
          <div className="payment-breakdown">
            <p className="text-paid">Dibayar: {formatRupiah(pembayaranStats.dibayar)}</p>
            <p className="text-unpaid">Belum: {formatRupiah(pembayaranStats.belumDibayar)}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Peringatan Jatuh Tempo & Konfirmasi</h3>
        {alerts.length === 0 ? (
          <p className="kpi-subtext">Tidak ada peringatan aktif saat ini.</p>
        ) : (
          <div className="alerts-grid">
            {alerts.map((alert) => (
              <div key={alert.id} className="alert-item">
                <Clock size={16} color="#d97706" />
                <div>
                  <strong>{alert.kode}</strong>
                  <span> — {alert.pesan}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="section-title">Ringkasan Unit</h3>
          <div className="filter-tabs">
            {[
              { key: 'semua', label: 'Semua' },
              { key: 'terisi', label: 'Terisi' },
              { key: 'kosong', label: 'Kosong' },
              { key: 'konfirmasi', label: 'Perlu Konfirmasi' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive">
          <table className="unit-table">
            <thead>
              <tr>
                <th>Kode Unit</th>
                <th>Harga / Bulan</th>
                <th>Status</th>
                <th>Penyewa</th>
                <th>Kondisi</th>
                <th>Pembayaran</th>
              </tr>
            </thead>
            <tbody>
              {filteredUnits.map((unit) => (
                <tr key={unit.idUnit}>
                  <td>
                    <strong>{unit.kodeUnit}</strong>
                  </td>
                  <td>
                    {unit.hargaPerBulan === null || unit.hargaPerBulan === undefined ? (
                      <span className="text-muted-italic">Belum diisi</span>
                    ) : (
                      formatRupiah(unit.hargaPerBulan)
                    )}
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        unit.status === 'terisi' ? 'occupied' : 'vacant'
                      }`}
                    >
                      {unit.status === 'terisi' ? 'Terisi' : 'Kosong'}
                    </span>
                  </td>
                  <td>
                    {unit.penyewa ? `${unit.penyewa.nama} (${unit.penyewa.kode})` : '-'}
                  </td>
                  <td>
                    {unit.perluKonfirmasi ? (
                      <span className="condition-warn">
                        <AlertTriangle size={14} />
                        Perlu Konfirmasi
                      </span>
                    ) : (
                      <span className="condition-ok">
                        <CheckCircle2 size={14} />
                        {unit.kondisi || 'Baik'}
                      </span>
                    )}
                  </td>
                  <td>
                    {!unit.pembayaran ? (
                      <span className="text-muted-italic">-</span>
                    ) : unit.pembayaran.status === 'lunas' ? (
                      <span className="pay-paid">Lunas</span>
                    ) : (
                      <span className="pay-unpaid">Belum Bayar</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
