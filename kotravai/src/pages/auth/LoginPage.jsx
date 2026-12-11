import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Leaf, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'

const schema = z.object({
  email: z.string().email('Enter a valid business email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
})

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false)
  const { login } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/user/dashboard'

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    try {
      await login(data)
      notify.success('Welcome back!', 'Logged in successfully.')
      navigate(from, { replace: true })
    } catch (err) {
      notify.error('Login failed', err.message || 'Invalid credentials. Try priya@technova.com / demo123')
    }
  }

  return (
    <div className="min-h-screen bg-cream-off flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-forest flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Leaf size={18} className="text-white" />
          </div>
          <span className="font-heading text-2xl font-800 text-white">Kotravai Hamper</span>
        </div>
        <div>
          <blockquote className="text-white/90 text-2xl font-heading font-700 leading-snug mb-4">
            "Gifting that reflects the values of your company."
          </blockquote>
          <p className="text-white/60">AI-powered sustainable corporate gifting for modern businesses.</p>
        </div>
        <div className="bg-white/10 rounded-2xl p-5">
          <p className="text-white/80 text-sm font-medium mb-1">Demo credentials</p>
          <p className="text-white/60 text-xs font-mono">Email: priya@technova.com</p>
          <p className="text-white/60 text-xs font-mono">Password: demo123</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl gradient-forest flex items-center justify-center">
              <Leaf size={15} className="text-white" />
            </div>
            <span className="font-heading text-xl font-800 text-charcoal">Kotravai Hamper</span>
          </div>
          <h1 className="font-heading text-3xl font-800 text-charcoal mb-1">Welcome back</h1>
          <p className="text-muted mb-8">Sign in to your corporate gifting account.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Business Email"
              type="email"
              placeholder="priya@company.com"
              required
              error={errors.email?.message}
              {...register('email')}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                required
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute right-3 top-9 text-muted hover:text-charcoal"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded accent-forest" {...register('rememberMe')} />
                <span className="text-sm text-charcoal">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-forest hover:underline font-medium">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-forest font-semibold hover:underline">Create account</Link>
          </p>
          <p className="text-center text-sm text-muted mt-2">
            <Link to="/admin/login" className="text-muted hover:text-charcoal hover:underline">Admin login →</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
