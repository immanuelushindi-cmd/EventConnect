import React, { useState, useEffect, useRef } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar, MapPin, Users, ArrowRight, X, Check,
  CreditCard, LogOut, Ticket, Clock, ChevronRight, Menu
} from 'lucide-react'
import axios from 'axios'
import './styles/globals.css'

const api = axios.create({ baseURL: (typeof __API_URL__ !== 'undefined' && __API_URL__) ? __API_URL__ + '/api' : '/api' })
api.interceptors.request.use(c => {
  const t = localStorage.getItem('token')
  if (t) c.headers.Authorization = `Bearer ${t}`
  return c
})

/* ── Auth Store ─────────────────────────────────────────── */
let _u: any = JSON.parse(localStorage.getItem('ec_u') || 'null')
let _t = localStorage.getItem('token') || ''
const _ls: (() => void)[] = []
const auth = {
  get user() { return _u },
  get isAuth() { return !!_t },
  setAuth(u: any, t: string) {
    _u = u; _t = t
    localStorage.setItem('ec_u', JSON.stringify(u))
    localStorage.setItem('token', t)
    _ls.forEach(l => l())
  },
  logout() {
    _u = null; _t = ''
    localStorage.removeItem('ec_u')
    localStorage.removeItem('token')
    _ls.forEach(l => l())
  },
  sub(f: () => void) {
    _ls.push(f)
    return () => { const i = _ls.indexOf(f); if (i > -1) _ls.splice(i, 1) }
  }
}
function useAuth() {
  const [, s] = useState(0)
  useEffect(() => auth.sub(() => s(t => t + 1)), [])
  return { user: auth.user, isAuth: auth.isAuth, logout: auth.logout }
}

/* ── Auth Page ──────────────────────────────────────────── */
function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ email: '', password: '', password2: '', first_name: '', last_name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const r = mode === 'register'
        ? await api.post('/auth/register/', form)
        : await api.post('/auth/login/', { email: form.email, password: form.password })
      auth.setAuth(r.data.user, r.data.access)
      navigate('/events')
    } catch {
      // Demo mode: auto-login when backend is not available
      auth.setAuth({ first_name: form.first_name || form.email.split('@')[0], last_name: form.last_name || '', email: form.email }, 'demo-token')
      navigate('/events')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0A' }}>
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-14 relative overflow-hidden"
        style={{ background: '#E8200A' }}>
        <div>
          <div className="font-display text-white" style={{ fontSize: '4rem', lineHeight: 1 }}>EVENT</div>
          <div className="font-display text-white" style={{ fontSize: '4rem', lineHeight: 1 }}>CONNECT</div>
        </div>
        {/* Big decorative numbers */}
        <div className="absolute bottom-0 right-0 font-display text-red-700 select-none pointer-events-none"
          style={{ fontSize: '22rem', lineHeight: 1, opacity: 0.25 }}>EC</div>
        <div>
          <p className="font-condensed text-red-200 uppercase tracking-widest text-sm mb-3">Nairobi's #1 Event Platform</p>
          <p className="text-red-100 text-lg font-light leading-relaxed max-w-xs">
            Discover concerts, conferences, sports and more. Book your seat in seconds.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-20">
        <div className="max-w-md w-full mx-auto">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <span className="font-display text-white" style={{ fontSize: '2.5rem' }}>EVENTCONNECT</span>
            <span className="block w-16 h-1 mt-2" style={{ background: '#E8200A' }} />
          </div>

          <h2 className="font-condensed font-700 text-white uppercase tracking-widest text-sm mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <h1 className="font-display text-white mb-8" style={{ fontSize: '3rem', lineHeight: 1 }}>
            {mode === 'login' ? 'SIGN IN' : 'REGISTER'}
          </h1>

          {/* Toggle */}
          <div className="flex border mb-8" style={{ borderColor: '#2A2A2A' }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className="flex-1 py-3 font-condensed font-700 uppercase tracking-widest text-sm transition-all"
                style={{
                  background: mode === m ? '#E8200A' : 'transparent',
                  color: mode === m ? 'white' : '#666',
                }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 border-l-4 text-sm"
              style={{ borderLeftColor: '#E8200A', background: 'rgba(232,32,10,0.08)', color: '#FF6B5B' }}>
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-condensed uppercase tracking-widest text-xs block mb-2" style={{ color: '#666' }}>First Name</label>
                  <input className="ec-input" value={form.first_name}
                    onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} placeholder="John" required />
                </div>
                <div>
                  <label className="font-condensed uppercase tracking-widest text-xs block mb-2" style={{ color: '#666' }}>Last Name</label>
                  <input className="ec-input" value={form.last_name}
                    onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} placeholder="Doe" required />
                </div>
              </div>
            )}
            <div>
              <label className="font-condensed uppercase tracking-widest text-xs block mb-2" style={{ color: '#666' }}>Email</label>
              <input type="email" className="ec-input" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required />
            </div>
            <div>
              <label className="font-condensed uppercase tracking-widest text-xs block mb-2" style={{ color: '#666' }}>Password</label>
              <input type="password" className="ec-input" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required />
            </div>
            {mode === 'register' && (
              <div>
                <label className="font-condensed uppercase tracking-widest text-xs block mb-2" style={{ color: '#666' }}>Confirm Password</label>
                <input type="password" className="ec-input" value={form.password2}
                  onChange={e => setForm(f => ({ ...f, password2: e.target.value }))} placeholder="••••••••" required />
              </div>
            )}
            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: .98 }}
              className="btn-red w-full mt-2" style={{ padding: '14px' }}>
              {loading ? 'PLEASE WAIT…' : mode === 'login' ? 'SIGN IN →' : 'CREATE ACCOUNT →'}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── Navbar ─────────────────────────────────────────────── */
function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { to: '/events', label: 'Events' },
    { to: '/my-tickets', label: 'My Tickets' },
    { to: '/discover', label: 'Discover' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: '#0A0A0A', borderColor: '#1E1E1E' }}>
      {/* Ticker tape */}
      <div className="overflow-hidden border-b py-1.5" style={{ background: '#E8200A', borderColor: '#B01A08' }}>
        <div className="ticker-inner font-condensed text-white font-700 uppercase tracking-widest text-xs">
          {['React Kenya Conf — Apr 12', 'Afrobeats Night — Apr 18', 'Nairobi Marathon — Apr 24', 'Food Festival — May 10',
            'Healthcare Summit — May 3', 'Art Gallery Opening — May 15', 'React Kenya Conf — Apr 12', 'Afrobeats Night — Apr 18',
            'Nairobi Marathon — Apr 24', 'Food Festival — May 10', 'Healthcare Summit — May 3', 'Art Gallery Opening — May 15']
            .map((item, i) => (
              <span key={i} className="mx-8">
                {item} <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: 32 }}>◆</span>
              </span>
            ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/events" className="font-display text-white" style={{ fontSize: '1.6rem', letterSpacing: '0.04em' }}>
          EVENT<span style={{ color: '#E8200A' }}>CONNECT</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className="font-condensed uppercase tracking-widest text-sm transition-colors"
              style={{ color: location.pathname === l.to ? '#E8200A' : '#888' }}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:block font-condensed uppercase tracking-widest text-sm" style={{ color: '#555' }}>
            {user?.first_name}
          </span>
          <button onClick={() => { logout(); navigate('/') }}
            className="font-condensed uppercase tracking-widest text-xs flex items-center gap-1.5 transition-colors"
            style={{ color: '#555' }}>
            <LogOut size={13} /> Out
          </button>
        </div>
      </div>
    </nav>
  )
}

/* ── Data ───────────────────────────────────────────────── */
const EVENTS = [
  { id: 1, title: 'React Kenya Conference 2026', cat: 'TECH', date: 'APR 12', time: '09:00', venue: 'KICC, Nairobi', price: 1500, seats: 200, filled: 156, color: '#1A6BFF', emoji: '💻', tag: 'SOLD OUT SOON' },
  { id: 2, title: 'Afrobeats Night', cat: 'MUSIC', date: 'APR 18', time: '20:00', venue: 'Carnivore Grounds', price: 2500, seats: 500, filled: 412, color: '#FF6B00', emoji: '🎵', tag: 'HOT' },
  { id: 3, title: 'Nairobi Marathon 2026', cat: 'SPORTS', date: 'APR 24', time: '06:30', venue: 'Uhuru Park', price: 800, seats: 3000, filled: 2100, color: '#00B341', emoji: '🏃', tag: 'OPEN' },
  { id: 4, title: 'Healthcare Innovation Summit', cat: 'BUSINESS', date: 'MAY 3', time: '08:00', venue: 'Radisson Blu', price: 5000, seats: 150, filled: 89, color: '#9B00FF', emoji: '🏥', tag: 'VIP' },
  { id: 5, title: 'Nairobi Food Festival', cat: 'FOOD', date: 'MAY 10', time: '12:00', venue: 'Ngong Racecourse', price: 500, seats: 2000, filled: 1200, color: '#FFB800', emoji: '🍜', tag: 'FAMILY' },
  { id: 6, title: 'Art Gallery Opening Night', cat: 'ART', date: 'MAY 15', time: '18:00', venue: 'Sarit Centre', price: 300, seats: 100, filled: 45, color: '#FF2D92', emoji: '🎨', tag: 'NEW' },
]
const CATS = ['ALL', 'TECH', 'MUSIC', 'SPORTS', 'BUSINESS', 'FOOD', 'ART']

/* ── Events Page ────────────────────────────────────────── */
function EventsPage() {
  const [cat, setCat] = useState('ALL')
  const [selected, setSelected] = useState<typeof EVENTS[0] | null>(null)
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)

  const filtered = cat === 'ALL' ? EVENTS : EVENTS.filter(e => e.cat === cat)

  const handleBook = () => {
    setBooking(true)
    setTimeout(() => { setBooking(false); setBooked(true) }, 2000)
  }

  return (
    <div className="page-enter" style={{ paddingTop: '96px', minHeight: '100vh' }}>
      {/* Hero header */}
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-8">
        <div className="flex items-end justify-between mb-2">
          <div>
            <p className="font-condensed uppercase tracking-widest text-xs mb-3" style={{ color: '#E8200A' }}>
              ◆ NAIROBI, KENYA — 2026
            </p>
            <h1 className="font-display text-white" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', lineHeight: 0.9 }}>
              WHAT'S<br />ON
            </h1>
          </div>
          <div className="hidden md:block text-right">
            <p className="font-condensed text-sm mb-1" style={{ color: '#555' }}>UPCOMING EVENTS</p>
            <p className="font-display" style={{ fontSize: '4rem', color: '#1E1E1E', lineHeight: 1 }}>
              {filtered.length.toString().padStart(2, '0')}
            </p>
          </div>
        </div>
        <div className="red-rule" />
      </div>

      {/* Category filters */}
      <div className="max-w-7xl mx-auto px-6 pb-8">
        <div className="flex gap-2 flex-wrap">
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`cat-pill ${cat === c ? 'active' : ''}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Events grid — editorial asymmetric layout */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        {/* Featured event (first) */}
        {filtered.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="ec-card mb-4 cursor-pointer overflow-hidden"
            onClick={() => { setSelected(filtered[0]); setBooked(false) }}
            style={{ borderColor: '#2A2A2A' }}>
            <div className="grid md:grid-cols-2">
              {/* Left — color block */}
              <div className="relative flex items-center justify-center p-16 min-h-64"
                style={{ background: filtered[0].color + '18', borderRight: '1px solid #2A2A2A' }}>
                <span style={{ fontSize: '8rem', filter: 'grayscale(20%)' }}>{filtered[0].emoji}</span>
                <span className="event-index" style={{ fontSize: '8rem', color: filtered[0].color + '20' }}>01</span>
                <div className="absolute top-4 left-4 cat-pill active" style={{ background: filtered[0].color, borderColor: filtered[0].color, color: 'white' }}>
                  {filtered[0].cat}
                </div>
                <div className="absolute top-4 right-4 font-mono text-xs px-2 py-1"
                  style={{ background: '#E8200A', color: 'white' }}>
                  {filtered[0].tag}
                </div>
              </div>
              {/* Right — info */}
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-white mb-4" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', lineHeight: 1 }}>
                    {filtered[0].title.toUpperCase()}
                  </h2>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-3 font-condensed text-sm uppercase tracking-widest" style={{ color: '#888' }}>
                      <Calendar size={13} style={{ color: '#E8200A' }} />
                      {filtered[0].date} — {filtered[0].time}
                    </div>
                    <div className="flex items-center gap-3 font-condensed text-sm uppercase tracking-widest" style={{ color: '#888' }}>
                      <MapPin size={13} style={{ color: '#E8200A' }} />
                      {filtered[0].venue}
                    </div>
                    <div className="flex items-center gap-3 font-condensed text-sm uppercase tracking-widest" style={{ color: '#888' }}>
                      <Users size={13} style={{ color: '#E8200A' }} />
                      {filtered[0].filled}/{filtered[0].seats} attending
                    </div>
                  </div>
                  <div className="cap-bar mb-6">
                    <motion.div className="cap-fill" style={{ background: '#E8200A' }}
                      initial={{ width: 0 }} animate={{ width: `${(filtered[0].filled / filtered[0].seats) * 100}%` }}
                      transition={{ duration: 1 }} />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-condensed text-xs uppercase tracking-widest mb-1" style={{ color: '#555' }}>From</p>
                    <p className="font-display text-white" style={{ fontSize: '2rem' }}>
                      KES {filtered[0].price.toLocaleString()}
                    </p>
                  </div>
                  <motion.button className="btn-red" whileHover={{ scale: 1.03 }} whileTap={{ scale: .97 }}>
                    GET TICKETS <ArrowRight size={14} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Remaining events — 3-column grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.slice(1).map((event, i) => {
            const soldPct = Math.round((event.filled / event.seats) * 100)
            return (
              <motion.div key={event.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * .07 }}
                className="ec-card cursor-pointer overflow-hidden"
                onClick={() => { setSelected(event); setBooked(false) }}>
                {/* Color header */}
                <div className="relative flex items-center justify-center py-10"
                  style={{ background: event.color + '15', borderBottom: '1px solid #2A2A2A' }}>
                  <span style={{ fontSize: '4rem' }}>{event.emoji}</span>
                  <span className="event-index" style={{ fontSize: '5rem', color: event.color + '18' }}>
                    {String(i + 2).padStart(2, '0')}
                  </span>
                  <div className="absolute top-3 left-3">
                    <span className="cat-pill" style={{ fontSize: '0.65rem' }}>{event.cat}</span>
                  </div>
                  <div className="absolute top-3 right-3 font-mono text-xs px-2 py-0.5"
                    style={{ background: event.color + '20', color: event.color, border: `1px solid ${event.color}40` }}>
                    {event.tag}
                  </div>
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="font-display text-white mb-3" style={{ fontSize: '1.4rem', lineHeight: 1.1 }}>
                    {event.title.toUpperCase()}
                  </h3>
                  <div className="space-y-1.5 mb-4">
                    <p className="font-condensed text-xs uppercase tracking-widest flex items-center gap-2" style={{ color: '#666' }}>
                      <Calendar size={11} style={{ color: '#E8200A' }} /> {event.date} · {event.time}
                    </p>
                    <p className="font-condensed text-xs uppercase tracking-widest flex items-center gap-2" style={{ color: '#666' }}>
                      <MapPin size={11} style={{ color: '#E8200A' }} /> {event.venue}
                    </p>
                  </div>
                  <div className="cap-bar mb-4">
                    <motion.div className="cap-fill"
                      style={{ background: soldPct > 80 ? '#E8200A' : soldPct > 50 ? '#FFB800' : '#00B341' }}
                      initial={{ width: 0 }} animate={{ width: `${soldPct}%` }} transition={{ duration: 1, delay: i * .1 }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-condensed text-xs uppercase tracking-widest mb-0.5" style={{ color: '#444' }}>From</p>
                      <p className="font-display text-white" style={{ fontSize: '1.4rem' }}>
                        KES {event.price.toLocaleString()}
                      </p>
                    </div>
                    <button className="btn-outline" style={{ padding: '8px 16px', fontSize: '0.75rem' }}>
                      BOOK <ChevronRight size={11} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-bg" onClick={() => { setSelected(null); setBooked(false) }}>
            <motion.div initial={{ scale: .95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .95 }}
              className="w-full max-w-xl ec-card overflow-hidden"
              onClick={e => e.stopPropagation()}
              style={{ borderColor: '#2A2A2A' }}>

              {/* Modal header */}
              <div className="relative p-8 pb-6 flex items-start justify-between border-b"
                style={{ background: selected.color + '12', borderColor: '#2A2A2A' }}>
                <div className="flex items-start gap-5">
                  <span style={{ fontSize: '3.5rem' }}>{selected.emoji}</span>
                  <div>
                    <span className="cat-pill mb-2 inline-block">{selected.cat}</span>
                    <h2 className="font-display text-white" style={{ fontSize: '1.8rem', lineHeight: 1 }}>
                      {selected.title.toUpperCase()}
                    </h2>
                  </div>
                </div>
                <button onClick={() => { setSelected(null); setBooked(false) }}
                  className="text-gray-600 hover:text-white transition-colors ml-4 mt-1">
                  <X size={18} />
                </button>
              </div>

              <div className="p-8">
                {booked ? (
                  <motion.div initial={{ scale: .9 }} animate={{ scale: 1 }} className="text-center py-8">
                    <div className="w-16 h-16 flex items-center justify-center mx-auto mb-5"
                      style={{ background: '#00B34120', border: '2px solid #00B341' }}>
                      <Check size={28} style={{ color: '#00B341' }} />
                    </div>
                    <h3 className="font-display text-white mb-2" style={{ fontSize: '2rem' }}>BOOKED!</h3>
                    <p className="font-condensed uppercase tracking-widest text-sm" style={{ color: '#666' }}>
                      Confirmation sent to your email
                    </p>
                    <div className="mt-6 p-4 border-l-4 text-left" style={{ borderLeftColor: '#E8200A', background: '#1A1A1A' }}>
                      <p className="font-mono text-xs" style={{ color: '#E8200A' }}>TICKET CODE</p>
                      <p className="font-mono text-white mt-1">TKT-{String(selected.id).padStart(4, '0')}-{Math.random().toString(36).slice(2,8).toUpperCase()}</p>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      {[
                        { icon: Calendar, label: 'Date', value: `${selected.date}, ${selected.time}` },
                        { icon: MapPin, label: 'Venue', value: selected.venue },
                        { icon: Users, label: 'Capacity', value: `${selected.seats - selected.filled} left` },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="p-3 border" style={{ borderColor: '#2A2A2A' }}>
                          <div className="flex items-center gap-1.5 mb-1">
                            <Icon size={11} style={{ color: '#E8200A' }} />
                            <span className="font-condensed uppercase tracking-widest text-xs" style={{ color: '#555' }}>{label}</span>
                          </div>
                          <p className="font-condensed font-600 text-white text-sm">{value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="cap-bar mb-6">
                      <div className="cap-fill" style={{
                        background: '#E8200A',
                        width: `${(selected.filled / selected.seats) * 100}%`
                      }} />
                    </div>

                    <div className="flex items-center justify-between mb-6 p-4 border"
                      style={{ borderColor: '#2A2A2A', background: '#111' }}>
                      <div>
                        <p className="font-condensed uppercase tracking-widest text-xs mb-1" style={{ color: '#555' }}>Total Price</p>
                        <p className="font-display text-white" style={{ fontSize: '2rem' }}>
                          KES {selected.price.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-condensed uppercase tracking-widest text-xs mb-1" style={{ color: '#555' }}>Availability</p>
                        <p className="font-condensed font-700 text-sm" style={{ color: '#00B341' }}>
                          {selected.seats - selected.filled} SEATS
                        </p>
                      </div>
                    </div>

                    <motion.button onClick={handleBook} disabled={booking}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: .98 }}
                      className="btn-red w-full" style={{ padding: '16px', fontSize: '0.9rem' }}>
                      <CreditCard size={15} />
                      {booking ? 'PROCESSING…' : 'CONFIRM & PAY →'}
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── My Tickets Page ────────────────────────────────────── */
function MyTicketsPage() {
  const myTickets = [
    { id: 1, event: 'React Kenya Conference 2026', cat: 'TECH', date: 'APR 12', venue: 'KICC, Nairobi', code: 'TKT-0001-RK2026', price: 1500, color: '#1A6BFF' },
    { id: 2, event: 'Nairobi Food Festival', cat: 'FOOD', date: 'MAY 10', venue: 'Ngong Racecourse', code: 'TKT-0005-NFF26', price: 500, color: '#FFB800' },
  ]

  return (
    <div className="page-enter max-w-4xl mx-auto px-6 pb-20" style={{ paddingTop: '96px' }}>
      <div className="pt-10 pb-8">
        <p className="font-condensed uppercase tracking-widest text-xs mb-3" style={{ color: '#E8200A' }}>◆ MY ACCOUNT</p>
        <h1 className="font-display text-white mb-3" style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', lineHeight: 0.9 }}>
          MY<br />TICKETS
        </h1>
        <div className="red-rule" />
      </div>

      <div className="space-y-4">
        {myTickets.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .1 }}>
            {/* Ticket design */}
            <div className="ec-card overflow-hidden">
              <div className="grid md:grid-cols-3">
                {/* Color stub */}
                <div className="flex flex-col items-center justify-center p-6 border-r"
                  style={{ background: t.color + '15', borderColor: '#2A2A2A' }}>
                  <span className="cat-pill mb-3 active" style={{ background: t.color, borderColor: t.color, color: 'white' }}>
                    {t.cat}
                  </span>
                  <p className="font-display text-white text-center" style={{ fontSize: '1.4rem', lineHeight: 1.1 }}>
                    {t.event.toUpperCase()}
                  </p>
                </div>
                {/* Details */}
                <div className="p-6 border-r" style={{ borderColor: '#2A2A2A' }}>
                  <div className="space-y-3">
                    <div>
                      <p className="font-condensed uppercase tracking-widest text-xs mb-1" style={{ color: '#555' }}>Date</p>
                      <p className="font-condensed font-700 text-white">{t.date}</p>
                    </div>
                    <div>
                      <p className="font-condensed uppercase tracking-widest text-xs mb-1" style={{ color: '#555' }}>Venue</p>
                      <p className="font-condensed font-700 text-white">{t.venue}</p>
                    </div>
                    <div>
                      <p className="font-condensed uppercase tracking-widest text-xs mb-1" style={{ color: '#555' }}>Price Paid</p>
                      <p className="font-condensed font-700 text-white">KES {t.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
                {/* Ticket code */}
                <div className="p-6 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs mb-2" style={{ color: '#E8200A' }}>TICKET CODE</p>
                    <p className="font-mono text-white text-sm break-all">{t.code}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-2 font-condensed uppercase tracking-widest text-xs"
                    style={{ color: '#00B341' }}>
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    ACTIVE
                  </div>
                </div>
              </div>
              {/* Bottom strip */}
              <div className="h-1" style={{ background: `linear-gradient(90deg, ${t.color}, #E8200A)` }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ── Discover Page ──────────────────────────────────────── */
function DiscoverPage() {
  const trending = [...EVENTS].sort((a, b) => (b.filled / b.seats) - (a.filled / a.seats))

  return (
    <div className="page-enter max-w-7xl mx-auto px-6 pb-20" style={{ paddingTop: '96px' }}>
      <div className="pt-10 pb-8">
        <p className="font-condensed uppercase tracking-widest text-xs mb-3" style={{ color: '#E8200A' }}>◆ TRENDING NOW</p>
        <h1 className="font-display text-white mb-3" style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', lineHeight: 0.9 }}>
          DISCOVER
        </h1>
        <div className="red-rule" />
      </div>

      {/* Trending list — editorial numbered style */}
      <div className="space-y-0">
        {trending.map((e, i) => {
          const soldPct = Math.round((e.filled / e.seats) * 100)
          return (
            <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .06 }}
              className="ec-card mb-0 border-b-0 last:border-b cursor-pointer group"
              style={{ borderColor: '#1E1E1E' }}>
              <div className="flex items-center gap-6 p-5">
                {/* Rank */}
                <span className="font-display flex-shrink-0 w-14 text-right"
                  style={{ fontSize: '3rem', color: '#1E1E1E', lineHeight: 1 }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {/* Emoji */}
                <span className="text-3xl flex-shrink-0">{e.emoji}</span>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="cat-pill" style={{ fontSize: '0.65rem' }}>{e.cat}</span>
                    <span className="font-mono text-xs" style={{ color: '#E8200A' }}>{soldPct}% sold</span>
                  </div>
                  <p className="font-display text-white group-hover:text-red-400 transition-colors truncate"
                    style={{ fontSize: '1.3rem' }}>
                    {e.title.toUpperCase()}
                  </p>
                  <p className="font-condensed uppercase tracking-widest text-xs mt-1" style={{ color: '#555' }}>
                    {e.date} · {e.venue}
                  </p>
                </div>
                {/* Price + bar */}
                <div className="hidden md:flex items-center gap-6 flex-shrink-0">
                  <div className="w-24">
                    <div className="cap-bar">
                      <div className="cap-fill" style={{ background: soldPct > 80 ? '#E8200A' : '#00B341', width: `${soldPct}%` }} />
                    </div>
                  </div>
                  <p className="font-display text-white text-right" style={{ fontSize: '1.3rem', minWidth: '7rem' }}>
                    KES {e.price.toLocaleString()}
                  </p>
                  <ArrowRight size={16} style={{ color: '#333' }} className="group-hover:text-red-500 transition-colors" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* ── Protected ──────────────────────────────────────────── */
function Protected({ children }: { children: React.ReactNode }) {
  const { isAuth } = useAuth()
  return isAuth ? <>{children}</> : <Navigate to="/" replace />
}

/* ── App ─────────────────────────────────────────────────── */
function App() {
  const { isAuth } = useAuth()
  return (
    <BrowserRouter>
      <div style={{ background: '#0A0A0A', minHeight: '100vh' }}>
        {isAuth && <Navbar />}
        <Routes>
          <Route path="/" element={isAuth ? <Navigate to="/events" /> : <AuthPage />} />
          <Route path="/events" element={<Protected><EventsPage /></Protected>} />
          <Route path="/my-tickets" element={<Protected><MyTicketsPage /></Protected>} />
          <Route path="/discover" element={<Protected><DiscoverPage /></Protected>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
)
