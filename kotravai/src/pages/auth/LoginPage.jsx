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

        {/* Animated gift box */}
        <div className="flex items-center justify-center">
          <motion.div
            animate={{ y: [0, -18, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            {/* Sparkles */}
            {[
              { top: '-2rem', left: '50%', delay: 0, size: 18 },
              { top: '10%', left: '-1.5rem', delay: 0.4, size: 12 },
              { top: '10%', right: '-1.5rem', delay: 0.8, size: 14 },
            ].map((s, i) => (
              <motion.div
                key={i}
                className="absolute text-gold"
                style={{ top: s.top, left: s.left, right: s.right }}
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
              >
                <svg width={s.size} height={s.size} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                </svg>
              </motion.div>
            ))}

            {/* Gift box SVG */}
            <svg width="160" height="160" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Box lid — animates open */}
              <motion.g
                animate={{ rotateX: [0, -35, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                style={{ transformOrigin: '100px 72px' }}
              >
                {/* Lid body */}
                <rect x="30" y="55" width="140" height="30" rx="4" fill="#4a7c59" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* Lid ribbon vertical */}
                <rect x="93" y="55" width="14" height="30" rx="2" fill="#c9a84c" opacity="0.9" />
                {/* Bow left loop */}
                <ellipse cx="80" cy="55" rx="18" ry="10" fill="#c9a84c" opacity="0.9" transform="rotate(-20 80 55)" />
                {/* Bow right loop */}
                <ellipse cx="120" cy="55" rx="18" ry="10" fill="#c9a84c" opacity="0.9" transform="rotate(20 120 55)" />
                {/* Bow center */}
                <circle cx="100" cy="55" r="8" fill="#e2b96f" />
              </motion.g>

              {/* Box body */}
              <rect x="25" y="85" width="150" height="90" rx="6" fill="#2d5a3d" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
              {/* Box ribbon vertical */}
              <rect x="93" y="85" width="14" height="90" rx="2" fill="#c9a84c" opacity="0.8" />
              {/* Box ribbon horizontal */}
              <rect x="25" y="118" width="150" height="14" rx="2" fill="#c9a84c" opacity="0.8" />

              {/* Shine on box */}
              <rect x="35" y="92" width="30" height="8" rx="4" fill="rgba(255,255,255,0.08)" />

              {/* Stars popping out of box */}
              <motion.g
                animate={{ opacity: [0, 1, 0], y: [0, -20, -40], scale: [0.5, 1, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
              >
                <text x="82" y="78" fontSize="16" fill="#e2b96f">✦</text>
                <text x="104" y="70" fontSize="12" fill="#ffffff" opacity="0.7">✦</text>
              </motion.g>
            </svg>
          </motion.div>
        </div>

        <div>
          <blockquote className="text-white/90 text-2xl font-heading font-700 leading-snug mb-4">
            "Gifting that reflects the values of your company."
          </blockquote>
          <p className="text-white/60">AI-powered sustainable corporate gifting for modern businesses.</p>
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
