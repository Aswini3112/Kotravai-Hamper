import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Package, Tags, Archive, ShoppingBag,
  Users, FileText, ShoppingCart, BarChart3, FileBarChart,
  Settings, LogOut, Menu, Bell, ChevronDown, Leaf, Shield
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import { getInitials } from '../../utils/formatters'

const NAV_ITEMS = [
  { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: Tags },
  { label: 'Inventory', href: '/admin/inventory', icon: Archive },
  { label: 'Hampers', href: '/admin/hampers', icon: ShoppingBag },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Quotations', href: '/admin/quotations', icon: FileText },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'AI Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Reports', href: '/admin/reports', icon: FileBarChart },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    notify.success('Logged out', 'Session ended.')
    navigate('/admin/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-white/10">
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gold/20 flex items-center justify-center">
            <Leaf size={15} className="text-gold" />
          </div>
          <div>
            <span className="font-heading text-lg font-800 text-white">Kotravai Hamper</span>
            <span className="ml-1.5 text-xs font-medium text-gold/80 bg-gold/10 px-1.5 py-0.5 rounded">Admin</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === '/admin/dashboard'}
            className={({ isActive }) =>
              isActive
                ? 'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/15 text-white'
                : 'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-all'
            }
            onClick={() => setSidebarOpen(false)}
          >
            <item.icon size={17} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 border-t border-white/10 pt-3 space-y-0.5">
        <NavLink
          to="/admin/settings"
          className={({ isActive }) =>
            isActive
              ? 'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/15 text-white'
              : 'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-all'
          }
        >
          <Settings size={17} />
          Settings
        </NavLink>
        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-white/10 hover:text-red-300 transition-all w-full">
          <LogOut size={17} />
          Logout
        </button>
      </div>

      <div className="mx-3 mb-4 p-3 bg-white/10 rounded-xl flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gold/20 text-gold flex items-center justify-center font-semibold text-sm shrink-0">
          <Shield size={16} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <p className="text-xs text-white/50 truncate">Administrator</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream-off flex">
      <aside className="hidden lg:flex flex-col w-60 bg-charcoal fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-charcoal/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed inset-y-0 left-0 w-60 bg-charcoal z-50 lg:hidden flex flex-col"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="bg-white border-b border-sage/40 px-4 md:px-6 h-14 flex items-center gap-4 sticky top-0 z-20">
          <button
            className="lg:hidden p-2 rounded-xl text-muted hover:bg-sage/40 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <button className="relative p-2 rounded-xl text-muted hover:bg-sage/40 transition-colors">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold rounded-full" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-charcoal text-gold flex items-center justify-center font-semibold text-xs">
              {getInitials(user?.name)}
            </div>
            <span className="text-sm font-medium text-charcoal hidden md:block">{user?.name}</span>
            <ChevronDown size={14} className="text-muted hidden md:block" />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
