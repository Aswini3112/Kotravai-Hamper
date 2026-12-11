import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Sparkles, Package, ShoppingBag,
  FileText, ShoppingCart, MessageCircle, Building2,
  Settings, LogOut, Menu, X, Bell, Search, ChevronDown, Leaf
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import { getInitials } from '../../utils/formatters'

const NAV_ITEMS = [
  { label: 'Overview', href: '/user/dashboard', icon: LayoutDashboard },
  { label: 'AI Gift Finder', href: '/user/ai-gift-finder', icon: Sparkles },
  { label: 'Products', href: '/user/products', icon: Package },
  { label: 'Hamper Builder', href: '/user/hamper-builder', icon: ShoppingBag },
  { label: 'Quotations', href: '/user/quotations', icon: FileText },
  { label: 'My Orders', href: '/user/orders', icon: ShoppingCart },
  { label: 'AI Assistant', href: '/user/assistant', icon: MessageCircle },
  { label: 'Company Profile', href: '/user/profile', icon: Building2 },
]

export default function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    notify.success('Logged out', 'See you next time!')
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-sage/40">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl gradient-forest flex items-center justify-center">
            <Leaf size={15} className="text-white" />
          </div>
          <span className="font-heading text-xl font-800 text-charcoal">Kotravai Hamper</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/user/dashboard'}
            className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}
            onClick={() => setSidebarOpen(false)}
          >
            <item.icon size={17} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 border-t border-sage/40 pt-3 space-y-0.5">
        <NavLink
          to="/user/settings"
          className={({ isActive }) => isActive ? 'sidebar-link-active' : 'sidebar-link'}
        >
          <Settings size={17} />
          Settings
        </NavLink>
        <button onClick={handleLogout} className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600">
          <LogOut size={17} />
          Logout
        </button>
      </div>

      {/* User card */}
      <div className="mx-3 mb-4 p-3 bg-sage/40 rounded-xl flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center font-semibold text-sm shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-charcoal truncate">{user?.name}</p>
          <p className="text-xs text-muted truncate">{user?.company}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream-off flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-sage/40 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-charcoal/40 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed inset-y-0 left-0 w-60 bg-white border-r border-sage/40 z-50 lg:hidden flex flex-col"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white border-b border-sage/40 px-4 md:px-6 h-14 flex items-center gap-4 sticky top-0 z-20">
          <button
            className="lg:hidden p-2 rounded-xl text-muted hover:bg-sage/40 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1 relative hidden sm:block max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              type="search"
              placeholder="Search products, orders…"
              className="w-full pl-9 pr-4 py-2 text-sm bg-cream/80 border border-sage/40 rounded-xl focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/20"
            />
          </div>
          <div className="flex-1" />
          <button className="relative p-2 rounded-xl text-muted hover:bg-sage/40 transition-colors">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold rounded-full" />
          </button>
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-xl bg-forest text-white flex items-center justify-center font-semibold text-xs">
              {getInitials(user?.name)}
            </div>
            <span className="text-sm font-medium text-charcoal hidden md:block">{user?.name}</span>
            <ChevronDown size={14} className="text-muted hidden md:block" />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
