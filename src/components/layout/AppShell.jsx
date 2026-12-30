import { useState } from 'react'
import { Activity, Bell, CalendarDays, ChartNoAxesCombined, Check, CircleHelp, LayoutDashboard, LogOut, Menu, Search, Settings, Sparkles, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useHabits } from '../../hooks/useHabits.js'

const navigation = [
  { label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { label: 'My habits', to: '/habits', icon: Check },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
]

const pageNames = {
  '/overview': 'Overview',
  '/habits': 'My habits',
  '/calendar': 'Calendar',
  '/analytics': 'Analytics',
}

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const location = useLocation()
  const { user, logOut } = useAuth()
  const { error, clearError, loading } = useHabits()
  const pageName = pageNames[location.pathname] || 'Overview'
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Your account'
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')

  async function handleSignOut() {
    setSignOutError('')
    try {
      await logOut()
    } catch (error) {
      console.error('Unable to sign out.', error)
      setSignOutError('Could not sign out. Please try again.')
    }
  }

  return (
    <div className="app-shell min-h-screen">
      {menuOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <NavLink to="/overview" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><Activity /></span>
          <span>habitly</span>
        </NavLink>
        <div className="nav-label">Workspace</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-label">Support</div>
          <div className="nav-list">
            <a className="nav-link" href="mailto:hello@habitly.app"><CircleHelp /><span>Help center</span></a>
            <button className="nav-link" type="button"><Settings /><span>Settings</span></button>
          </div>
          <div className="upgrade-card">
            <Sparkles size={15} color="#c4b8ff" />
            <strong>Your progress, amplified</strong>
            <p>You're building something great. Keep your momentum going.</p>
            <button type="button">Explore insights</button>
          </div>
          <div className="profile">
            <div className="avatar">{initials}</div>
            <div>
              <div className="profile-name">{displayName}</div>
              <div className="profile-email">{user?.email}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}>
              {menuOpen ? <X /> : <Menu />}
            </button>
            <div className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>{pageName}</strong></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search />
              <input type="search" aria-label="Search habits" placeholder="Search anything..." />
            </label>
            <button className="icon-button" type="button" aria-label="Notifications"><Bell /></button>
            <div className="avatar">{initials}</div>
            <button className="button-secondary topbar-signout" type="button" onClick={handleSignOut} aria-label="Sign out">
              <LogOut /><span>Sign out</span>
            </button>
          </div>
        </header>
        <main className="page-content">
          {signOutError && <div className="data-error" role="alert">{signOutError}</div>}
          {error && <div className="data-error" role="alert"><span>{error}</span><button type="button" onClick={clearError}>Dismiss</button></div>}
          {loading ? <div className="page-loading">Syncing your habits…</div> : <Outlet />}
        </main>
      </div>
    </div>
  )
}
