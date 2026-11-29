import { useState, useEffect } from 'react';

export default function UnitForm({ unit = {}, onCancel, onSubmit }) {
  const [form, setForm] = useState({
    kodeUnit: unit.kodeUnit || '',
    hargaPerBulan: unit.hargaPerBulan ?? '',
    status: unit.status || 'kosong',
    kondisi: unit.kondisi || 'Baik',
    perluKonfirmasi: unit.perluKonfirmasi || false,
    penyewaNama: unit.penyewa?.nama || '',
    penyewaKode: unit.penyewa?.kode || '',
    sewaMulai: unit.sewa?.tanggalMulai || '',
    sewaSelesai: unit.sewa?.tanggalSelesai || '',
  });

  useEffect(() => {
    setForm({
      kodeUnit: unit.kodeUnit || '',
      hargaPerBulan: unit.hargaPerBulan ?? '',
      status: unit.status || 'kosong',
      kondisi: unit.kondisi || 'Baik',
      perluKonfirmasi: unit.perluKonfirmasi || false,
      penyewaNama: unit.penyewa?.nama || '',
      penyewaKode: unit.penyewa?.kode || '',
      sewaMulai: unit.sewa?.tanggalMulai || '',
      sewaSelesai: unit.sewa?.tanggalSelesai || '',
    });
  }, [unit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();    
    const payload = {
      kodeUnit: form.kodeUnit,
      hargaPerBulan: form.hargaPerBulan === '' ? null : Number(form.hargaPerBulan),
      status: form.status,
      kondisi: form.kondisi,
      perluKonfirmasi: form.perluKonfirmasi,
    };
    
    if (form.penyewaNama && form.penyewaKode) {
      payload.penyewa = { nama: form.penyewaNama, kode: form.penyewaKode };
    }
    if (form.sewaMulai && form.sewaSelesai) {
      payload.sewa = { tanggalMulai: form.sewaMulai, tanggalSelesai: form.sewaSelesai };
    }
    onSubmit(payload);
  };

  return (
    <form className="form-unit" onSubmit={handleSubmit}>
      <div className="form-row">
        <label className="form-label" htmlFor="kodeUnit">Kode Unit</label>
        <input
          id="kodeUnit"
          name="kodeUnit"
          className="form-input"
          value={form.kodeUnit}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-row">
        <label className="form-label" htmlFor="hargaPerBulan">Harga per Bulan (Rp)</label>
        <input
          id="hargaPerBulan"
          name="hargaPerBulan"
          type="number"
          className="form-input"
          value={form.hargaPerBulan}
          onChange={handleChange}
        />
      </div>
      <div className="form-row">
        <label className="form-label" htmlFor="status">Status</label>
        <select
          id="status"
          name="status"
          className="form-input"
          value={form.status}
          onChange={handleChange}
        >
          <option value="terisi">Terisi</option>
          <option value="kosong">Kosong</option>
        </select>
      </div>
      <div className="form-row">
        <label className="form-label" htmlFor="kondisi">Kondisi</label>
        <input
          id="kondisi"
          name="kondisi"
          className="form-input"
          value={form.kondisi}
          onChange={handleChange}
        />
      </div>
      <div className="form-row checkbox-row">
        <input
          id="perluKonfirmasi"
          name="perluKonfirmasi"
          type="checkbox"
          checked={form.perluKonfirmasi}
          onChange={handleChange}
        />
        <label htmlFor="perluKonfirmasi" className="form-label">Perlu Konfirmasi</label>
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="penyewaNama">Nama Penyewa</label>
        <input
          id="penyewaNama"
          name="penyewaNama"
          className="form-input"
          value={form.penyewaNama}
          onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="penyewaKode">Kode Penyewa</label>
        <input
          id="penyewaKode"
          name="penyewaKode"
          className="form-input"
          value={form.penyewaKode}
          onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="sewaMulai">Mulai Sewa (YYYY-MM-DD)</label>
        <input
          id="sewaMulai"
          name="sewaMulai"
          type="date"
          className="form-input"
          value={form.sewaMulai}
          onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <label className="form-label" htmlFor="sewaSelesai">Selesai Sewa (YYYY-MM-DD)</label>
        <input
          id="sewaSelesai"
          name="sewaSelesai"
          type="date"
          className="form-input"
          value={form.sewaSelesai}
          onChange={handleChange}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Batal</button>
        <button type="submit" className="btn-primary">Simpan</button>
      </div>
    </form>
  );
}
