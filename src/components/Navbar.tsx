import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon } from 'lucide-react'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/community', label: 'Community' },
  // { to: '/sponsors', label: 'Sponsors' }, — hidden for now, page code preserved
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('af-theme')
    return stored ? stored === 'dark' : true
  })
  const { pathname } = useLocation()

  // Scroll-aware shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Theme toggle
  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      root.classList.remove('light')
      localStorage.setItem('af-theme', 'dark')
    } else {
      root.classList.remove('dark')
      root.classList.add('light')
      localStorage.setItem('af-theme', 'light')
    }
  }, [dark])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      document.body.style.removeProperty('overflow')
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.removeProperty('overflow')
    }
  }, [mobileOpen])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 glass transition-shadow duration-300 ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.jpeg" alt="Alpha Forge" className="h-9 w-auto rounded" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium transition-colors duration-200 hover:text-forge-accent ${
                  pathname === link.to || (link.to !== '/' && pathname.startsWith(link.to))
                    ? 'text-forge-accent'
                    : 'text-forge-muted'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg hover:bg-forge-surface transition-colors duration-200 text-forge-muted hover:text-forge-text"
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg hover:bg-forge-surface transition-colors duration-200 text-forge-muted"
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg hover:bg-forge-surface transition-colors duration-200 text-forge-muted"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu — animated slide-down */}
      <div
        className={`lg:hidden glass border-t border-forge-border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen
            ? 'max-h-80 opacity-100'
            : 'max-h-0 opacity-0 pointer-events-none overflow-hidden'
        }`}
      >
        <div className="px-4 py-4 space-y-1">
          {navLinks.map((link, i) => (
            <Link
              key={link.to}
              to={link.to}
              className={`block py-3 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                pathname === link.to || (link.to !== '/' && pathname.startsWith(link.to))
                  ? 'text-forge-accent bg-forge-accent/10'
                  : 'text-forge-muted hover:text-forge-accent hover:bg-forge-surface'
              }`}
              style={{ transitionDelay: mobileOpen ? `${i * 50}ms` : '0ms' }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
