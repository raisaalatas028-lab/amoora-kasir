import { useEffect, useState } from 'react'
import './App.css'

const initialProducts = [
  { id: 1, name: 'Amoora Box', description: 'Cheesecake satu porsi dengan ganache cokelat', price: 35000, stock: 24, emoji: '🍰', color: '#ecd9c5' },
  { id: 2, name: 'Amoora Whole Cake', description: 'Cheesecake utuh loyang 18 cm untuk berbagi', price: 185000, stock: 8, emoji: '🎂', color: '#e2c4a8' },
  { id: 3, name: 'Hampers Amoora', description: 'Kue pilihan dalam gift box dengan kartu ucapan', price: 225000, stock: 12, emoji: '🎁', color: '#efe1ce' },
]

const navigation = [
  { id: 'pos', label: 'Kasir (POS)', icon: 'bag' },
  { id: 'history', label: 'Riwayat Transaksi', icon: 'receipt' },
  { id: 'inventory', label: 'Produk & Stok', icon: 'box' },
  { id: 'reports', label: 'Laporan Penjualan', icon: 'chart' },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0)

const formatDate = (date) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)

const getDateInput = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const defaultAdminUsername = 'admin'
const defaultAdminPin = '000000'

function readSaved(key, fallback) {
  const saved = localStorage.getItem(key)
  if (!saved) return fallback
  try {
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function Icon({ name, size = 19 }) {
  const icons = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 5-7"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    minus: <path d="M5 12h14"/>,
    trash: <><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></>,
    print: <><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function App() {
  const [page, setPage] = useState('pos')
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState(defaultAdminUsername)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [products, setProducts] = useState(() => readSaved('amoora-products', initialProducts))
  const [transactions, setTransactions] = useState(() => readSaved('amoora-transactions', []))
  const [cart, setCart] = useState([])
  const [customer, setCustomer] = useState('')
  const [channel, setChannel] = useState('Walk-in')
  const [notes, setNotes] = useState('')
  const [payment, setPayment] = useState('Tunai')
  const [cash, setCash] = useState('')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [toast, setToast] = useState('')
  const [productModal, setProductModal] = useState(null)
  const [productDraft, setProductDraft] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
  })

  useEffect(() => localStorage.setItem('amoora-products', JSON.stringify(products)), [products])
  useEffect(() => localStorage.setItem('amoora-transactions', JSON.stringify(transactions)), [transactions])
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const handlePinSubmit = (event) => {
    event.preventDefault()
    setPinError('')
    if (username.trim().toLowerCase() !== defaultAdminUsername) {
      setPinError('Username tidak ditemukan.')
      return
    }
    if (pin !== defaultAdminPin) {
      setPinError('PIN salah. Gunakan 000000 untuk masuk.')
      return
    }
    setAuthenticated(true)
    setPin('')
  }

  const lockCashier = () => {
    setAuthenticated(false)
    setPin('')
    setPinError('')
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const cashAmount = Number(cash) || 0
  const change = Math.max(0, cashAmount - subtotal)
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()))
  const filteredTransactions = transactions.filter((item) =>
    !dateFilter || item.dateKey === dateFilter)
  const revenue = filteredTransactions.reduce((sum, item) => sum + (Number(item.total) || 0), 0)
  const totalSold = filteredTransactions.reduce((sum, item) => {
    if (Number.isFinite(Number(item.totalQty))) return sum + Number(item.totalQty)
    if (Number.isFinite(Number(item.jumlah))) return sum + Number(item.jumlah)
    if (Array.isArray(item.items)) {
      return sum + item.items.reduce((itemSum, product) => itemSum + (Number(product.qty) || 0), 0)
    }
    return sum
  }, 0)
  const lowStock = products.filter((product) => product.stock <= 5).length

  const addToCart = (product) => {
    const inCart = cart.find((item) => item.id === product.id)?.qty || 0
    if (inCart >= product.stock) {
      setToast('Jumlah pesanan sudah mencapai stok tersedia.')
      return
    }
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
        : [...current, { ...product, qty: 1 }]
    })
  }

  const changeQuantity = (id, amount) => {
    const product = products.find((item) => item.id === id)
    const currentQty = cart.find((item) => item.id === id)?.qty || 0
    if (amount > 0 && currentQty >= product.stock) {
      setToast('Jumlah pesanan sudah mencapai stok tersedia.')
      return
    }
    setCart((current) => current.map((item) => item.id === id
      ? { ...item, qty: item.qty + amount }
      : item).filter((item) => item.qty > 0))
  }

  const finishPayment = () => {
    if (!cart.length || (payment === 'Tunai' && cashAmount < subtotal)) return
    const now = new Date()
    const transaction = {
      id: `AM-${now.getTime().toString().slice(-8)}`,
      timestamp: now.toISOString(),
      dateKey: getDateInput(now),
      dateLabel: formatDate(now),
      customer: customer.trim() || 'Pelanggan Umum',
      channel,
      notes: notes.trim(),
      payment,
      items: cart.map((item) => ({ id: item.id, name: item.name, qty: item.qty, price: item.price })),
      products: cart.map((item) => `${item.name} (${item.qty})`).join(', '),
      totalQty: cart.reduce((sum, item) => sum + item.qty, 0),
      total: subtotal,
      cashReceived: payment === 'Tunai' ? cashAmount : subtotal,
      change: payment === 'Tunai' ? change : 0,
    }
    setTransactions((current) => [transaction, ...current])
    setProducts((current) => current.map((product) => {
      const sold = cart.find((item) => item.id === product.id)?.qty || 0
      return { ...product, stock: product.stock - sold }
    }))
    setReceipt(transaction)
    setCart([])
    setCash('')
    setCustomer('')
    setNotes('')
  }

  const exportReport = () => {
    const columns = ['Nomor Transaksi', 'Tanggal', 'Pelanggan', 'Kanal', 'Produk', 'Jumlah', 'Pembayaran', 'Total (Rp)']
    const rows = filteredTransactions.map((item) => [
      item.id, item.dateLabel || item.tanggal, item.customer || 'Pelanggan Umum',
      item.channel || 'Walk-in', item.products || item.produk, item.totalQty || item.jumlah,
      item.payment || item.metode, item.total,
    ])
    const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
    const csv = [columns, ...rows].map((row) => row.map(quote).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `laporan-amoora-${dateFilter || 'semua'}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const updateProduct = (id, field, value) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || parsed < 0) return
    setProducts((current) => current.map((product) =>
      product.id === id ? { ...product, [field]: parsed } : product))
    setCart((current) => current.map((item) =>
      item.id === id ? { ...item, [field]: parsed } : item))
  }

  const openAddProduct = () => {
    setProductDraft({ name: '', description: '', price: '', stock: '' })
    setProductModal({ mode: 'add' })
  }

  const openMenuEditor = (product) => {
    setProductDraft({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
    })
    setProductModal({ mode: 'menu', productId: product.id })
  }

  const openStockEditor = (product) => {
    setProductDraft({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
    })
    setProductModal({ mode: 'stock', productId: product.id })
  }

  const closeProductModal = () => setProductModal(null)

  const saveProduct = (event) => {
    event.preventDefault()
    const name = productDraft.name.trim()
    const description = productDraft.description.trim()
    const price = Number(productDraft.price)
    const stock = Number(productDraft.stock)

    if (!name) {
      setToast('Nama menu wajib diisi.')
      return
    }
    if (!Number.isFinite(price) || price < 0) {
      setToast('Harga menu tidak valid.')
      return
    }
    if (!Number.isFinite(stock) || stock < 0) {
      setToast('Jumlah stok tidak valid.')
      return
    }

    if (productModal.mode === 'add') {
      const nextId = products.reduce((max, product) => Math.max(max, product.id), 0) + 1
      setProducts((current) => [...current, {
        id: nextId,
        name,
        description: description || 'Menu pilihan Amoora',
        price,
        stock,
        emoji: '🍰',
        color: '#ecd9c5',
      }])
      setToast('Menu baru berhasil ditambahkan.')
    } else if (productModal.mode === 'stock') {
      updateProduct(productModal.productId, 'stock', stock)
      setToast('Stok berhasil diperbarui.')
    } else {
      setProducts((current) => current.map((product) =>
        product.id === productModal.productId
          ? { ...product, name, description: description || product.description, price }
          : product))
      setCart((current) => current.map((item) =>
        item.id === productModal.productId
          ? { ...item, name, description: description || item.description, price }
          : item))
      setToast('Data menu berhasil diperbarui.')
    }
    closeProductModal()
  }

  const pageNames = { pos: 'Kasir (Point of Sale)', history: 'Riwayat Transaksi', inventory: 'Produk & Stok', reports: 'Laporan Penjualan' }

  if (!authenticated) {
    return (
      <main className="auth-shell">
        <form className="auth-card" onSubmit={handlePinSubmit}>
          <span className="auth-brand-mark">A</span>
          <span className="section-kicker">AMOORA CHOCOLAVA CHEESECAKE</span>
          <h1>Masuk ke kasir</h1>
          <p>Masukkan akun admin untuk membuka aplikasi kasir.</p>
          <label className="auth-field">
            Username
            <input autoFocus type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} aria-label="Username" />
          </label>
          <label className="auth-field">
            PIN
            <input type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="current-password" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} placeholder="••••••" aria-label="PIN" />
          </label>
          <div className="auth-credential-hint"><span>AKUN KASIR</span><strong>admin : 000000</strong><small>Gunakan akun ini untuk masuk ke kasir.</small></div>
          {pinError && <p className="auth-error" role="alert">{pinError}</p>}
          <button className="primary-button auth-submit">Masuk ke kasir</button>
          <small className="auth-note">PIN melindungi tampilan di browser ini; bukan autentikasi server.</small>
        </form>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">A</span>
          <div><strong>Amoora</strong><small>Chocolava Cheesecake</small></div>
        </div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {navigation.map((item) => (
            <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setSearch('') }}>
              <Icon name={item.icon} /><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer"><span className="status-dot" /> Penyimpanan lokal aktif<small>POS Amoora · v1.0</small></div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div><h1>{pageNames[page]}</h1><p>{page === 'pos' ? 'Pilih produk untuk memulai pesanan' : 'Kelola aktivitas toko Amoora'}</p></div>
          <div className="topbar-actions">
            {page === 'pos' && <label className="product-search"><Icon name="search" size={16} /><input aria-label="Cari produk" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari produk..." /></label>}
            <div className="date-display"><strong>{new Intl.DateTimeFormat('id-ID', { timeStyle: 'short' }).format(now)}</strong><span>{formatDate(now)}</span></div>
            <div className="session-actions">
              <button className="session-button" onClick={lockCashier}>Kunci kasir</button>
            </div>
          </div>
        </header>

        {page === 'pos' && (
          <section className="page-content pos-page">
            <div className="pos-intro">
              <div className="pos-intro-copy">
                <span className="pos-intro-eyebrow">AMOORA · POINT OF SALE</span>
                <h2>Selamat berjualan!</h2>
                <p>Pilih dessert favorit pelanggan, lalu lanjutkan ke pembayaran.</p>
                <div className="pos-intro-meta"><span><i className="status-dot" />Kasir siap</span><span>{filteredProducts.length} produk tersedia</span></div>
              </div>
              <div className="pos-intro-art" aria-hidden="true"><span>🍰</span><small>Freshly baked with love</small></div>
            </div>

            <div className="pos-layout">
              <div className="catalog">
                <div className="section-heading"><div><span className="section-kicker">KATALOG AMOORA</span><h2>Produk pilihan</h2></div><span className="stock-pill">Stok terkelola</span></div>
                <div className="product-grid">
                  {filteredProducts.map((product) => (
                    <button className={`product-card ${product.stock === 0 ? 'out-of-stock' : ''}`} key={product.id} disabled={product.stock <= 0} onClick={() => addToCart(product)}>
                      <div className="product-card-top"><span className="product-category">Freshly baked</span><span className={`stock-count ${product.stock <= 5 ? 'low' : ''}`}>Stok {product.stock}</span></div>
                      <div className="product-art" style={{ background: product.color }}><span>{product.emoji}</span></div>
                      <div className="product-details"><h3>{product.name}</h3><p>{product.description}</p></div>
                      <div className="product-bottom"><strong>{formatRupiah(product.price)}</strong><span className="add-product"><Icon name="plus" size={17} /></span></div>
                    </button>
                  ))}
                </div>
              </div>

              <aside className="cart-panel">
              <div className="cart-heading"><div><h2>Keranjang Pesanan</h2><p>{cart.reduce((sum, item) => sum + item.qty, 0)} produk dipilih</p></div><button className="text-button" disabled={!cart.length} onClick={() => setCart([])}>Kosongkan</button></div>
              <div className="cart-list">
                {!cart.length ? <div className="empty-cart"><span className="empty-cart-icon"><Icon name="bag" size={25} /></span><strong>Keranjang masih kosong</strong><p>Klik produk di samping untuk mulai</p></div> :
                  cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <span className="cart-emoji" style={{ background: item.color }}>{item.emoji}</span>
                      <div className="cart-item-name"><strong>{item.name}</strong><span>{formatRupiah(item.price)}</span></div>
                      <div className="quantity-stepper">
                        <button aria-label={`Kurangi ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Icon name="minus" size={13} /></button>
                        <span>{item.qty}</span>
                        <button aria-label={`Tambah ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Icon name="plus" size={13} /></button>
                      </div>
                    </div>
                  ))}
              </div>
              <div className="checkout-form">
                <div className="form-two">
                  <label>Nama pelanggan<input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Opsional (Umum)" /></label>
                  <label>Kanal penjualan<select value={channel} onChange={(event) => setChannel(event.target.value)}><option>Walk-in</option><option>WhatsApp</option><option>Instagram</option><option>Booth / Bazaar</option></select></label>
                </div>
                <label>Catatan pesanan<input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Contoh: kartu ucapan, tanpa pita..." /></label>
                <label>Metode pembayaran</label>
                <div className="payment-options">
                  {['Tunai', 'QRIS', 'Transfer'].map((method) => <button key={method} className={payment === method ? 'selected' : ''} onClick={() => setPayment(method)}>{method}</button>)}
                </div>
                {payment === 'Tunai' && <div className="cash-box">
                  <label htmlFor="cash-input">Uang diterima (Rp)</label>
                  <input id="cash-input" type="number" min="0" value={cash} onChange={(event) => setCash(event.target.value)} placeholder="0" />
                  <div className="quick-cash">
                    <button onClick={() => setCash(String(subtotal))}>Uang pas</button>
                    {[20000, 50000, 100000].map((amount) => <button key={amount} onClick={() => setCash(String(cashAmount + amount))}>{amount / 1000}rb</button>)}
                  </div>
                  <div className="change-row"><span>Kembalian</span><strong>{formatRupiah(change)}</strong></div>
                </div>}
                <div className="total-row"><span>Total pembayaran</span><strong>{formatRupiah(subtotal)}</strong></div>
                <button className="primary-button checkout-button" disabled={!cart.length || (payment === 'Tunai' && cashAmount < subtotal)} onClick={finishPayment}>Selesaikan Pembayaran</button>
              </div>
              </aside>
            </div>
          </section>
        )}

        {page === 'history' && (
          <section className="page-content">
            <div className="toolbar-card">
              <div><span className="section-kicker">PESANAN SELESAI</span><h2>Riwayat Transaksi</h2></div>
              <label className="date-filter">Filter tanggal<input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
            </div>
            <TransactionTable transactions={filteredTransactions} onReceipt={setReceipt} />
          </section>
        )}

        {page === 'inventory' && (
          <section className="page-content">
            <div className="toolbar-card">
              <div><span className="section-kicker">KATALOG & PERSEDIAAN</span><h2>Produk Amoora</h2></div>
              <div className="inventory-toolbar-actions">
                <span className={`stock-pill ${lowStock ? 'stock-alert' : ''}`}>{lowStock ? `${lowStock} produk stok menipis` : 'Semua stok aman'}</span>
                <button className="primary-button" onClick={openAddProduct}><Icon name="plus" size={16} /> Tambah Menu</button>
              </div>
            </div>
            <div className="inventory-grid">
              {products.map((product) => (
                <article className="inventory-card" key={product.id}>
                  <div className="inventory-product">
                    <span className="inventory-emoji" style={{ background: product.color }}>{product.emoji}</span>
                    <div><span className="section-kicker">AMOORA DESSERT</span><h3>{product.name}</h3><p>{product.description}</p></div>
                  </div>
                  <div className="inventory-summary">
                    <div><span>Harga jual</span><strong>{formatRupiah(product.price)}</strong></div>
                    <div><span>Stok tersedia</span><strong className={product.stock <= 5 ? 'low-stock-value' : ''}>{product.stock} unit</strong></div>
                  </div>
                  <div className="inventory-actions">
                    <button className="secondary-button" onClick={() => openMenuEditor(product)}>Edit Menu</button>
                    <button className="secondary-button" onClick={() => openStockEditor(product)}>Edit Stok</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'reports' && (
          <section className="page-content report-content">
            <div className="report-heading">
              <div><span className="section-kicker">RINGKASAN BISNIS</span><h2>Laporan Penjualan</h2></div>
              <label className="date-filter">Tanggal laporan<input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
            </div>
            <div className="stat-grid">
              <div className="stat-card"><span>Total Pendapatan</span><strong>{formatRupiah(revenue)}</strong><small>{dateFilter ? 'Tanggal terpilih' : 'Sepanjang waktu'}</small></div>
              <div className="stat-card"><span>Transaksi Selesai</span><strong>{filteredTransactions.length}</strong><small>Pesanan terbayar</small></div>
              <div className="stat-card"><span>Produk Terjual</span><strong>{totalSold}</strong><small>Jumlah unit produk</small></div>
              <div className="stat-card"><span>Rata-rata Pesanan</span><strong>{formatRupiah(filteredTransactions.length ? Math.round(revenue / filteredTransactions.length) : 0)}</strong><small>Per transaksi</small></div>
            </div>
            <div className="report-table-heading"><div><h3>Rincian transaksi</h3><span>{filteredTransactions.length} transaksi</span></div><button className="export-button" onClick={exportReport}><Icon name="download" size={16} /> Unduh CSV untuk Excel</button></div>
            <TransactionTable transactions={filteredTransactions} onReceipt={setReceipt} />
          </section>
        )}
      </main>

      {receipt && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Struk transaksi">
        <div className="receipt-modal">
          <div className="receipt-modal-head"><div><span className="section-kicker">PEMBAYARAN BERHASIL</span><h2>Terima kasih!</h2></div><button className="icon-close" aria-label="Tutup struk" onClick={() => setReceipt(null)}><Icon name="close" /></button></div>
          <div className="receipt-paper" id="receipt-print">
            <div className="receipt-brand"><span className="brand-icon-small">A</span><div><strong>Amoora</strong><small>Chocolava Cheesecake</small></div></div>
            <p className="receipt-address">Jl. Bandung No. 40 · Pekalongan Timur</p>
            <div className="receipt-dash" />
            <div className="receipt-meta"><span>No. transaksi</span><strong>{receipt.id}</strong></div>
            <div className="receipt-meta"><span>Tanggal</span><strong>{receipt.dateLabel || receipt.tanggal}</strong></div>
            <div className="receipt-meta"><span>Pelanggan</span><strong>{receipt.customer || 'Pelanggan Umum'}</strong></div>
            <div className="receipt-dash" />
            {(receipt.items || []).map((item, index) => <div className="receipt-line" key={`${item.id}-${index}`}><span>{item.name} × {item.qty}</span><strong>{formatRupiah(item.price * item.qty)}</strong></div>)}
            <div className="receipt-dash" />
            <div className="receipt-meta"><span>Metode bayar</span><strong>{receipt.payment || receipt.metode}</strong></div>
            <div className="receipt-meta receipt-total"><span>Total</span><strong>{formatRupiah(receipt.total)}</strong></div>
            {(receipt.payment || receipt.metode) === 'Tunai' && <>
              <div className="receipt-meta"><span>Tunai</span><strong>{formatRupiah(receipt.cashReceived)}</strong></div>
              <div className="receipt-meta"><span>Kembalian</span><strong>{formatRupiah(receipt.change)}</strong></div>
            </>}
            {receipt.notes && <p className="receipt-address">Catatan: {receipt.notes}</p>}
            <p className="receipt-thanks">Dibuat segar, khusus untuk Anda 🤎</p>
          </div>
          <div className="receipt-actions"><button className="secondary-button" onClick={() => setReceipt(null)}>Selesai</button><button className="primary-button" onClick={() => window.print()}><Icon name="print" size={16} /> Cetak struk</button></div>
        </div>
      </div>}
      {productModal && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Kelola produk">
        <form className="product-modal" onSubmit={saveProduct}>
          <div className="product-modal-head">
            <div>
              <span className="section-kicker">PRODUK AMOORA</span>
              <h2>{productModal.mode === 'add' ? 'Tambah Menu Baru' : productModal.mode === 'stock' ? 'Edit Stok' : 'Edit Menu'}</h2>
            </div>
            <button type="button" className="icon-close icon-close-dark" aria-label="Tutup" onClick={closeProductModal}><Icon name="close" /></button>
          </div>
          <div className="product-modal-body">
            {productModal.mode === 'stock' ? (
              <label>
                Stok tersedia
                <input type="number" min="0" step="1" value={productDraft.stock} onChange={(event) => setProductDraft((current) => ({ ...current, stock: event.target.value }))} autoFocus required />
              </label>
            ) : (
              <>
                <label>Nama menu<input type="text" value={productDraft.name} onChange={(event) => setProductDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Contoh: Amoora Slice" autoFocus required /></label>
                <label>Deskripsi<input type="text" value={productDraft.description} onChange={(event) => setProductDraft((current) => ({ ...current, description: event.target.value }))} placeholder="Deskripsi singkat menu" /></label>
                <div className="product-modal-grid">
                  <label>Harga jual (Rp)<input type="number" min="0" step="1000" value={productDraft.price} onChange={(event) => setProductDraft((current) => ({ ...current, price: event.target.value }))} required /></label>
                  {productModal.mode === 'add' && <label>Stok awal<input type="number" min="0" step="1" value={productDraft.stock} onChange={(event) => setProductDraft((current) => ({ ...current, stock: event.target.value }))} required /></label>}
                </div>
              </>
            )}
          </div>
          <div className="product-modal-actions">
            <button type="button" className="secondary-button" onClick={closeProductModal}>Batal</button>
            <button type="submit" className="primary-button">{productModal.mode === 'add' ? 'Tambah Menu' : 'Simpan Perubahan'}</button>
          </div>
        </form>
      </div>}
      {toast && <div role="status" className="toast">{toast}</div>}
    </div>
  )
}

function TransactionTable({ transactions, onReceipt }) {
  if (!transactions.length) return <div className="empty-table"><span>📋</span><strong>Belum ada transaksi</strong><p>Transaksi yang selesai akan muncul di sini.</p></div>
  return <div className="table-card"><div className="table-wrap"><table>
    <thead><tr><th>No. transaksi</th><th>Tanggal</th><th>Pelanggan</th><th>Produk</th><th>Pembayaran</th><th>Total</th><th>Struk</th></tr></thead>
    <tbody>{transactions.map((item) => <tr key={item.id}>
      <td><strong>{item.id}</strong></td><td>{item.dateLabel || item.tanggal}</td><td>{item.customer || 'Pelanggan Umum'}</td>
      <td>{item.products || item.produk}</td><td><span className="method-badge">{item.payment || item.metode}</span></td>
      <td><strong>{formatRupiah(item.total)}</strong></td><td><button className="receipt-link" onClick={() => onReceipt(item)}>Lihat</button></td>
    </tr>)}</tbody>
  </table></div></div>
}

export default App
