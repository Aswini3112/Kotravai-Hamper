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

        {/* Animated gift box — big, opens & products fly out */}
        <div className="flex items-center justify-center flex-1">
          <div className="relative" style={{ width: 260, height: 320 }}>

            {/* Products flying out when lid opens */}
            {[
              { emoji: '🧴', x: -70, y: -120, delay: 0.6, rotate: -20 },
              { emoji: '📓', x: 60,  y: -140, delay: 0.75, rotate: 15 },
              { emoji: '🫖', x: -90, y: -80,  delay: 0.9, rotate: -30 },
              { emoji: '🎋', x: 80,  y: -100, delay: 0.65, rotate: 25 },
              { emoji: '🕯️', x: 0,   y: -160, delay: 0.8, rotate: 5 },
            ].map((p, i) => (
              <motion.div
                key={i}
                className="absolute text-2xl select-none"
                style={{ left: '50%', top: '30%', translateX: '-50%' }}
                animate={{
                  x: [0, p.x * 0.4, p.x],
                  y: [0, p.y * 0.6, p.y],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, p.rotate],
                  scale: [0.3, 1.1, 1],
                }}
                transition={{
                  duration: 2.4,
                  delay: p.delay,
                  repeat: Infinity,
                  repeatDelay: 1.6,
                  ease: 'easeOut',
                }}
              >
                {p.emoji}
              </motion.div>
            ))}

            {/* Sparkles */}
            {[
              { x: -50, y: 60,  delay: 0.2 },
              { x: 90,  y: 50,  delay: 0.5 },
              { x: 20,  y: 20,  delay: 0.9 },
              { x: -80, y: 100, delay: 0.3 },
              { x: 100, y: 110, delay: 0.7 },
            ].map((s, i) => (
              <motion.div
                key={i}
                className="absolute text-gold text-lg select-none"
                style={{ left: '50%', top: '40%' }}
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5], x: s.x, y: s.y }}
                transition={{ duration: 2, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
              >
                ✦
              </motion.div>
            ))}

            {/* Full gift box SVG */}
            <svg viewBox="0 0 260 300" width="260" height="300" xmlns="http://www.w3.org/2000/svg">

              {/* Box body */}
              <rect x="20" y="140" width="220" height="145" rx="8"
                fill="#2d5a3d" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
              {/* Body shine */}
              <rect x="30" y="150" width="60" height="12" rx="6" fill="rgba(255,255,255,0.07)" />
              {/* Vertical ribbon on body */}
              <rect x="118" y="140" width="24" height="145" rx="4" fill="#c9a84c" opacity="0.85" />
              {/* Horizontal ribbon on body */}
              <rect x="20" y="195" width="220" height="22" rx="4" fill="#c9a84c" opacity="0.85" />

              {/* Lid — animates open (rotates up) */}
              <motion.g
                style={{ transformOrigin: '130px 140px' }}
                animate={{ rotateX: [0, -55, -55, 0] }}
                transition={{ duration: 4, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
              >
                {/* Lid body */}
                <rect x="10" y="108" width="240" height="40" rx="6"
                  fill="#3a7055" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* Lid ribbon vertical */}
                <rect x="118" y="108" width="24" height="40" rx="4" fill="#c9a84c" opacity="0.85" />
                {/* Lid shine */}
                <rect x="22" y="116" width="55" height="10" rx="5" fill="rgba(255,255,255,0.09)" />

                {/* Bow left loop */}
                <ellipse cx="95" cy="108" rx="30" ry="16"
                  fill="#c9a84c" opacity="0.9" transform="rotate(-18 95 108)" />
                {/* Bow right loop */}
                <ellipse cx="165" cy="108" rx="30" ry="16"
                  fill="#c9a84c" opacity="0.9" transform="rotate(18 165 108)" />
                {/* Bow center knot */}
                <ellipse cx="130" cy="108" rx="14" ry="12" fill="#e2b96f" />
                <ellipse cx="130" cy="108" rx="7" ry="6" fill="#c9a84c" />
              </motion.g>

              {/* Glow burst when open */}
              <motion.ellipse
                cx="130" cy="135" rx="60" ry="20"
                fill="rgba(201,168,76,0.18)"
                animate={{ opacity: [0, 0.7, 0], scaleX: [0.3, 1.4, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, repeatDelay: 0.5, delay: 0.5 }}
              />
            </svg>
          </div>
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
