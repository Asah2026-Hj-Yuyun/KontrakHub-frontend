import { useEffect, useState } from 'react';
import {
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { getDashboardData, addUnit, updateUnit, deleteUnit } from '../services/api';
import UnitForm from '../components/UnitForm';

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

export default function UnitsPage() {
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

  const handleAdd = () => {
    setEditingUnit(null);
    setModalOpen(true);
  };

  const handleEdit = (unit) => {
    setEditingUnit(unit);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus unit ini?')) {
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
          <h2 className="dashboard-title">Manajemen Unit</h2>
          <p className="dashboard-subtitle">
            Kelola daftar unit kontrakan, harga sewa, status hunian, dan kondisi unit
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
          <button onClick={handleAdd} className="btn-add">
            <Plus size={16} />
            Tambah Unit
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3 className="section-title">Daftar Unit ({filteredUnits.length})</h3>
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
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted-italic">
                    Tidak ada unit yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((unit) => (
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
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEdit(unit)}
                          className="btn-icon-edit"
                          title="Edit Unit"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(unit.idUnit)}
                          className="btn-icon-delete"
                          title="Hapus Unit"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">
              {editingUnit ? `Edit Unit ${editingUnit.kodeUnit}` : 'Tambah Unit Baru'}
            </h3>
            <UnitForm
              unit={editingUnit || {}}
              onCancel={() => setModalOpen(false)}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      )}
    </div>
  );
}
