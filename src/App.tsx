import { App as CapApp } from '@capacitor/app'
import { Loader2 } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Coin } from './components/Art'
import { goBack, runBackHandlers } from './lib/back'
import { useWallet } from './lib/wallet'
import About from './pages/About'
import Activity from './pages/Activity'
import Assets from './pages/Assets'
import Card from './pages/Card'
import Catalog from './pages/Catalog'
import Help from './pages/Help'
import Home from './pages/Home'
import Locked from './pages/Locked'
import Onboarding from './pages/Onboarding'
import Profile from './pages/Profile'
import Receive from './pages/Receive'
import Rewards from './pages/Rewards'
import Security from './pages/Security'
import Send from './pages/Send'
import Stake from './pages/Stake'
import SuperApp from './pages/SuperApp'
import Tv from './pages/Tv'
import Unlock from './pages/Unlock'

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}

function Shell() {
  const { ready, meta, unlocked } = useWallet()
  const [onboarding, setOnboarding] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const atHome = useRef(true)
  atHome.current = pathname === '/' || !unlocked || !meta || onboarding

  // Tombol kembali Android: tutup panel yang terbuka, lalu mundur satu halaman, lalu kecilkan aplikasi.
  useEffect(() => {
    const listener = CapApp.addListener('backButton', () => {
      if (runBackHandlers()) return
      if (!atHome.current) goBack(navigate)
      else void CapApp.minimizeApp()
    })
    return () => {
      void listener.then((l) => l.remove())
    }
  }, [navigate])

  // Mulai dari atas setiap kali pindah halaman.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (!ready) return <Splash />

  if (!meta || onboarding)
    return (
      <Onboarding
        onStart={() => setOnboarding(true)}
        onFinish={() => {
          setOnboarding(false)
          navigate('/', { replace: true })
        }}
      />
    )

  if (!unlocked) return <Unlock onReset={() => navigate('/', { replace: true })} />

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/aset" element={<Assets />} />
      <Route path="/aktivitas" element={<Activity />} />
      <Route path="/profil" element={<Profile />} />
      <Route path="/superapp" element={<SuperApp />} />
      <Route path="/tv" element={<Tv />} />
      <Route path="/reward" element={<Rewards />} />
      <Route path="/terkunci" element={<Locked />} />
      <Route path="/kirim" element={<Send />} />
      <Route path="/terima" element={<Receive />} />
      <Route path="/stake" element={<Stake />} />
      <Route path="/keamanan" element={<Security />} />
      <Route path="/kartu" element={<Card />} />
      <Route path="/bantuan" element={<Help />} />
      <Route path="/tentang" element={<About />} />
      <Route path="/katalog/:kategori" element={<Catalog />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function Splash() {
  return (
    <div className="app-frame header-flag flex flex-col items-center justify-center gap-5 text-white">
      <Coin className="h-28 w-28" />
      <Loader2 className="animate-spin" size={28} />
    </div>
  )
}
