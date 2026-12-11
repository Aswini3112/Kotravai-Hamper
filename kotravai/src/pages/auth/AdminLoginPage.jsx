import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Leaf, Eye, EyeOff, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password required'),
})

export default function AdminLoginPage() {
  const [showPass, setShowPass] = useState(false)
  const { adminLogin } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    try {
      await adminLogin(data)
      notify.success('Admin access granted', 'Welcome to the admin portal.')
      navigate('/admin/dashboard')
    } catch (err) {
      notify.error('Login failed', err.message || 'Invalid admin credentials.')
    }
  }

  return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center p-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="card p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-charcoal flex items-center justify-center mb-4">
              <Shield size={24} className="text-gold" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg gradient-forest flex items-center justify-center">
                <Leaf size={13} className="text-white" />
              </div>
              <span className="font-heading text-lg font-800 text-charcoal">Kotravai Hamper</span>
              <span className="text-xs font-semibold bg-charcoal text-gold px-2 py-0.5 rounded ml-1">Admin</span>
            </div>
          </div>

          <h1 className="font-heading text-2xl font-800 text-charcoal mb-1 text-center">Admin Portal</h1>
          <p className="text-muted text-sm mb-6 text-center">Restricted access. Authorised administrators only.</p>

          <div className="bg-gold/10 border border-gold/30 rounded-xl p-3 mb-5 text-xs text-earth-dark">
            <p className="font-semibold mb-0.5">Demo credentials</p>
            <p className="font-mono">Email: admin@kotravaihamper.com / admin123</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Admin Email" type="email" placeholder="admin@kotravaihamper.com" required error={errors.email?.message} {...register('email')} />
            <div className="relative">
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                required
                error={errors.password?.message}
                {...register('password')}
              />
              <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-9 text-muted hover:text-charcoal">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Button type="submit" className="w-full bg-charcoal hover:bg-charcoal-light" loading={isSubmitting}>
              Access Admin Portal
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link to="/login" className="text-sm text-muted hover:text-forest transition-colors">
              Customer login →
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
