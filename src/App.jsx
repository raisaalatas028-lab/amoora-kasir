import { useEffect, useMemo, useState } from 'react'
import './App.css'

const products = [
  { id: 1, name: 'Amoora Box', category: 'Box', price: 35000, stock: 24, emoji: '🍰', color: '#e6c8b1' },
  { id: 2, name: 'Amoora Whole Cake', category: 'Whole Cake', price: 185000, stock: 8, emoji: '🎂', color: '#d8b69d' },
  { id: 3, name: 'Hampers Amoora', category: 'Hampers', price: 225000, stock: 12, emoji: '🎁', color: '#ead7c2' },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
const currentDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())

function Icon({ name, size = 20 }) {
  const icons = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    cart: <><circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/></>,
    box: <><path d="M21 8l-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-2.83 2.83-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21h-4v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06-2.83-2.83.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3v-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06 2.83-2.83.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3h4v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06 2.83 2.83-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21v4h-.09A1.65 1.65 0 0 0 19.4 15Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    minus: <><path d="M5 12h14"/></>,
    trash: <><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function App() {
  const [category, setCategory] = useState('Semua')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [payment, setPayment] = useState('Tunai')
  const [cash, setCash] = useState('')
  const [showReceipt, setShowReceipt] = useState(false)
  const [activePage, setActivePage] = useState('Kasir')
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('amoora-transactions')
    return saved ? JSON.parse(saved) : []
  })
  useEffect(() => {
    localStorage.setItem('amoora-transactions', JSON.stringify(transactions))
  }, [transactions])

  const visibleProducts = useMemo(() => products.filter((item) =>
    (category === 'Semua' || item.category === category) &&
    item.name.toLowerCase().includes(search.toLowerCase())
  ), [category, search])

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const tax = Math.round(subtotal * 0.11)
  const total = subtotal + tax
  const cashAmount = Number(cash) || 0
  const change = Math.max(0, cashAmount - total)

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) return current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
      return [...current, { ...product, qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
      .filter((item) => item.qty > 0))
  }

  const completePayment = () => {
    if (!cart.length || (payment === 'Tunai' && cashAmount < total)) return
    setTransactions((current) => [{
      id: `INV-${1001 + current.length}`,
      tanggal: currentDate,
      produk: cart.map((item) => item.name).join(', '),
      jumlah: cart.reduce((sum, item) => sum + item.qty, 0),
      metode: payment,
      total,
    }, ...current])
    setShowReceipt(true)
  }

  const resetTransaction = () => {
    setCart([])
    setCash('')
    setShowReceipt(false)
  }

  const exportExcel = () => {
    const columns = ['Nomor Transaksi', 'Tanggal', 'Produk', 'Jumlah', 'Metode Pembayaran', 'Total Pendapatan']
    const rows = transactions.map((item) => [item.id, item.tanggal, item.produk, item.jumlah, item.metode, item.total])
    const escapeCell = (value) => `"${String(value).replaceAll('"', '""')}"`
    const csv = [columns, ...rows].map((row) => row.map(escapeCell).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'laporan-keuangan-amoora.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const totalRevenue = transactions.reduce((sum, item) => sum + item.total, 0)

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">A</span><span>Amoora</span></div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {[
            ['Kasir', 'grid'],
            ['Produk', 'box'],
            ['Laporan', 'chart'],
            ['Pelanggan', 'users'],
          ].map(([label, icon]) => (
            <button key={label} className={`nav-item ${activePage === label ? 'active' : ''}`} onClick={() => setActivePage(label)}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><Icon name="settings" /><span>Pengaturan</span></button>
          <div className="profile">
            <div className="avatar">RA</div>
            <div><strong>Raisa A.</strong><small>Kasir</small></div>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">{currentDate}</p>
            <h1>{activePage}</h1>
          </div>
          <div className="top-actions">
            <div className="search-box"><Icon name="search" size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari produk..." /></div>
            <button className="icon-button" aria-label="Notifikasi"><Icon name="bell" /></button>
          </div>
        </header>

        {activePage === 'Laporan' ? (
          <section className="report-page">
            <div className="report-header">
              <div><p className="eyebrow">Ringkasan bisnis</p><h2>Laporan Keuangan</h2></div>
              <button className="export-button" onClick={exportExcel}>Unduh Excel</button>
            </div>
            <div className="stat-grid">
              <div className="stat-card"><span>Total Pendapatan</span><strong>{formatRupiah(totalRevenue)}</strong><small>Hari ini</small></div>
              <div className="stat-card"><span>Transaksi</span><strong>{transactions.length}</strong><small>Pesanan selesai</small></div>
              <div className="stat-card"><span>Produk Terjual</span><strong>{transactions.reduce((sum, item) => sum + item.jumlah, 0)}</strong><small>Semua transaksi</small></div>
            </div>
            <div className="table-card">
              <div className="table-title"><h3>Riwayat Transaksi</h3><span>{transactions.length} transaksi</span></div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Nomor</th><th>Tanggal</th><th>Produk</th><th>Metode</th><th>Jumlah</th><th>Total</th></tr></thead>
                  <tbody>{transactions.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.id}</strong></td><td>{item.tanggal}</td><td>{item.produk}</td>
                      <td><span className="method-badge">{item.metode}</span></td><td>{item.jumlah}</td><td><strong>{formatRupiah(item.total)}</strong></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </section>
        ) : (
        <div className="content-grid">
          <section className="catalog">
            <div className="category-row">
              {['Semua', 'Box', 'Whole Cake', 'Hampers'].map((item) => (
                <button key={item} className={`category-chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>
              ))}
            </div>
            <div className="section-title"><h2>Produk</h2><span>{visibleProducts.length} item</span></div>
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <button className="product-main" onClick={() => addToCart(product)}>
                    <div className="product-image" style={{ background: product.color }}><span>{product.emoji}</span></div>
                    <div className="product-info">
                      <h3>{product.name}</h3>
                      <p>{formatRupiah(product.price)}</p>
                      <small>Stok {product.stock}</small>
                    </div>
                  </button>
                  <button className="quick-add" onClick={() => addToCart(product)} aria-label={`Tambah ${product.name}`}><Icon name="plus" size={17}/></button>
                </article>
              ))}
            </div>
          </section>

          <aside className="cart-panel">
            <div className="cart-header">
              <div><h2>Pesanan Baru</h2><p>{cart.reduce((sum, item) => sum + item.qty, 0)} barang</p></div>
              <button className="clear-button" onClick={() => setCart([])} disabled={!cart.length}><Icon name="trash" size={17}/></button>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="empty-cart"><div className="empty-icon"><Icon name="cart" size={28}/></div><strong>Keranjang masih kosong</strong><p>Pilih produk untuk mulai transaksi</p></div>
              ) : cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="cart-thumb" style={{ background: item.color }}>{item.emoji}</div>
                  <div className="cart-item-info"><strong>{item.name}</strong><span>{formatRupiah(item.price)}</span></div>
                  <div className="qty-control">
                    <button onClick={() => updateQty(item.id, -1)}><Icon name="minus" size={14}/></button>
                    <strong>{item.qty}</strong>
                    <button onClick={() => updateQty(item.id, 1)}><Icon name="plus" size={14}/></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="payment-options">
                {['Tunai', 'QRIS', 'Debit'].map((method) => (
                  <button key={method} className={payment === method ? 'active' : ''} onClick={() => setPayment(method)}>{method}</button>
                ))}
              </div>
              {payment === 'Tunai' && (
                <label className="cash-input">Uang diterima
                  <div><span>Rp</span><input inputMode="numeric" value={cash} onChange={(e) => setCash(e.target.value.replace(/\D/g, ''))} placeholder="0" /></div>
                </label>
              )}
              <div className="totals">
                <div><span>Subtotal</span><strong>{formatRupiah(subtotal)}</strong></div>
                <div><span>Pajak (11%)</span><strong>{formatRupiah(tax)}</strong></div>
                {payment === 'Tunai' && cashAmount > 0 && <div><span>Kembalian</span><strong>{formatRupiah(change)}</strong></div>}
                <div className="grand-total"><span>Total</span><strong>{formatRupiah(total)}</strong></div>
              </div>
              <button className="checkout-button" onClick={completePayment} disabled={!cart.length || (payment === 'Tunai' && cashAmount < total)}>
                Bayar Sekarang
              </button>
            </div>
          </aside>
        </div>
        )}
      </main>

      {showReceipt && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="receipt-modal">
            <div className="success-mark">✓</div>
            <h2>Transaksi Berhasil</h2>
            <p>Pesanan telah dibayar dengan {payment}</p>
            <div className="receipt-row"><span>Nomor transaksi</span><strong>#INV-0001</strong></div>
            <div className="receipt-row"><span>Total pembayaran</span><strong>{formatRupiah(total)}</strong></div>
            {payment === 'Tunai' && <div className="receipt-row"><span>Kembalian</span><strong>{formatRupiah(change)}</strong></div>}
            <button className="checkout-button" onClick={resetTransaction}>Transaksi Baru</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
