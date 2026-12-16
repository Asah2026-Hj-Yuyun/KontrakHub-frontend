export function rupiah (n) {
  return 'Rp' + Number(n || 0).toLocaleString('id-ID')
}

export function formatRupiah (value) {
  if (value === null || value === undefined) {
    return 'Belum diisi'
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value)
}
