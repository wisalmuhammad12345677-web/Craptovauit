
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BookOpen,
  CircleHelp,
  Command,
  FileKey2,
  FileLock2,
  History,
  Info,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  Search,
  ShieldCheck,
  ShieldEllipsis,
  X,
} from 'lucide-react'

import { navigation, resourceNavigation } from '../data/navigation.js'

const iconMap = {
  dashboard: LayoutDashboard,
  lock: FileLock2,
  unlock: FileKey2,
  history: History,
  book: BookOpen,
  shield: ShieldCheck,
  info: Info,
}

// Brand component
function Brand({ closeMenu }) {
  return (
    <NavLink
      to="/"
      onClick={closeMenu}
      className="flex items-center gap-3 px-2"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-cyan-300 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/15">
        <ShieldEllipsis size={23} strokeWidth={2.2} />
      </span>

      <span>
        <span className="block font-display text-[16px] font-semibold tracking-tight text-white">
          CryptoVault
        </span>
        <span className="mt-0.5 block text-[9px] font-semibold tracking-[.21em] text-slate-500 uppercase">
          Secure workspace
        </span>
      </span>
    </NavLink>
  )
}

// Navigation group component
function NavigationGroup({ title, items, closeMenu }) {
  return (
    <div className="mb-7">
      <p className="mb-2 px-3 text-[10px] font-bold tracking-[.17em] text-slate-600 uppercase">
        {title}
      </p>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = iconMap[item.icon]

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={closeMenu}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'nav-link-active' : ''}`
              }
            >
              {Icon && <Icon size={17} strokeWidth={1.8} />}

              <span>{item.label}</span>

              {item.label === 'Encrypt file' && (
                <span className="ml-auto size-1.5 rounded-full bg-cyan-300" />
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}

// Sidebar component
function Sidebar({ open, closeMenu }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-65 flex-col border-r border-white/6 bg-[#080e17] px-4 py-5 transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Brand closeMenu={closeMenu} />

          <button
            aria-label="Close navigation"
            onClick={closeMenu}
            className="rounded-lg p-2 text-slate-500 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mt-10 flex-1 overflow-y-auto">
          <NavigationGroup
            title="Workspace"
            items={navigation}
            closeMenu={closeMenu}
          />

          <NavigationGroup
            title="Learn & explore"
            items={resourceNavigation}
            closeMenu={closeMenu}
          />
        </div>

        <div className="rounded-2xl border border-cyan-300/10 bg-linear-to-br from-cyan-400/8 to-blue-500/4 p-4">
          <div className="flex items-center gap-2 text-cyan-300">
            <LockKeyhole size={14} />

            <span className="text-[10px] font-bold tracking-[.15em] uppercase">
              Local-first security
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            Files are processed in this browser. Nothing is uploaded.
          </p>

          <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-500">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Activity stays in this session
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-white/6 pt-4">
          <div className="grid size-9 place-items-center rounded-full bg-slate-800 text-xs font-semibold text-cyan-200">
            CV
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-200">
              Guest workspace
            </p>

            <p className="mt-0.5 text-[10px] text-slate-500">
              Personal session
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

// Topbar component
function Topbar({ onMenu }) {
  const location = useLocation()

  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')

  const searchInput = useRef(null)

  const name =
    [...navigation, ...resourceNavigation].find(
      (item) => item.path === location.pathname
    )?.label || 'Overview'

  const results = useMemo(
    () =>
      [...navigation, ...resourceNavigation].filter((item) =>
        item.label.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query]
  )

  // Automatically focus search input
  useEffect(() => {
    if (searchOpen) {
      searchInput.current?.focus()
    }
  }, [searchOpen])

  // Keyboard shortcuts
  useEffect(() => {
    function handleShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        setSearchOpen(true)
      }

      if (event.key === 'Escape') {
        setSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleShortcut)

    return () => {
      window.removeEventListener('keydown', handleShortcut)
    }
  }, [])

  return (
    <>
      <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-white/6 bg-[#080d15]/85 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="Open navigation"
            onClick={onMenu}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <Menu size={19} />
          </button>

          <span className="text-xs text-slate-500">Workspace</span>

          <span className="text-slate-700">/</span>

          <span className="truncate text-xs font-medium text-slate-200">
            {name}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden h-9 items-center gap-2 rounded-xl border border-white/7 bg-white/2.5 px-3 text-xs text-slate-500 transition hover:border-slate-600 sm:flex"
          >
            <Search size={14} />

            <span>Quick search</span>

            <kbd className="ml-6 rounded border border-white/10 px-1.5 py-0.5 text-[9px]">
              ⌘ K
            </kbd>
          </button>

          <Link
            to="/education"
            aria-label="Open security education"
            title="Security education"
            className="grid size-9 place-items-center rounded-xl text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <CircleHelp size={17} />
          </Link>

          <span className="hidden h-6 w-px bg-white/8 sm:block" />

          <div className="grid size-8 place-items-center rounded-full border border-cyan-300/15 bg-cyan-300/10 text-[10px] font-bold text-cyan-200">
            CV
          </div>
        </div>
      </header>

      {/* Quick search modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-80 flex items-start justify-center bg-black/70 px-4 pt-[15vh] backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSearchOpen(false)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-[#0c1420] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/7 px-4">
              <Search size={16} className="text-slate-500" />

              <input
                ref={searchInput}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setSearchOpen(false)
                  }
                }}
                placeholder="Search pages…"
                className="h-14 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
              />

              <kbd className="rounded border border-white/10 px-1.5 py-1 text-[9px] text-slate-500">
                ESC
              </kbd>
            </div>

            <nav
              className="max-h-[55vh] overflow-y-auto p-2"
              aria-label="Quick navigation results"
            >
              {results.length ? (
                results.map((item) => {
                  const Icon = iconMap[item.icon]

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        setSearchOpen(false)
                        setQuery('')
                      }}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs text-slate-300 transition hover:bg-cyan-300/7 hover:text-white"
                    >
                      {Icon && (
                        <Icon size={16} className="text-cyan-300" />
                      )}

                      {item.label}
                    </Link>
                  )
                })
              ) : (
                <p className="px-3 py-8 text-center text-xs text-slate-500">
                  No pages match that search.
                </p>
              )}
            </nav>

            <div className="border-t border-white/6 px-4 py-2.5 text-[9px] text-slate-600">
              Navigate to a CryptoVault section
            </div>
          </section>
        </div>
      )}
    </>
  )
}

// Main AppShell component
export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
      <div className="min-h-screen bg-[#060a11] text-slate-100">
        <div className="app-noise" />

        <Sidebar
          open={menuOpen}
          closeMenu={() => setMenuOpen(false)}
        />

        <div className="relative min-h-screen lg:pl-65">
          <Topbar onMenu={() => setMenuOpen(true)} />

          <main className="mx-auto max-w-375 px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
            <Outlet />
          </main>

          <footer className="mx-auto flexmax-w-375 flex-col gap-2 border-t border-white/5 px-4 py-5 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-9">
            <span className="flex items-center gap-2">
              <Command size={12} />
              CryptoVault · security awareness project
            </span>

            <span>Files stay local · Activity is session-only</span>
          </footer>
        </div>
      </div>
  )
}
