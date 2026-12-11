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

        {/* Animated gift box — big, contrasting colors, wrapper + lid opens */}
        <div className="flex items-center justify-center flex-1">
          <div className="relative" style={{ width: 300, height: 360 }}>

            {/* Products flying out */}
            {[
              { emoji: '🧴', x: -110, y: -150, delay: 0.5,  rotate: -25, scale: 1.4 },
              { emoji: '📓', x:  100, y: -160, delay: 0.7,  rotate:  20, scale: 1.3 },
              { emoji: '🫖', x: -130, y:  -90, delay: 0.9,  rotate: -35, scale: 1.4 },
              { emoji: '🎁', x:  120, y: -110, delay: 0.65, rotate:  30, scale: 1.2 },
              { emoji: '🕯️', x:   10, y: -190, delay: 0.8,  rotate:   5, scale: 1.3 },
              { emoji: '🍵', x:  -60, y: -170, delay: 0.55, rotate: -15, scale: 1.2 },
            ].map((p, i) => (
              <motion.div key={i} className="absolute select-none pointer-events-none"
                style={{ left: '50%', top: '35%', fontSize: 28 }}
                animate={{ x: [0, p.x*0.3, p.x], y: [0, p.y*0.5, p.y], opacity: [0,1,1,0], rotate: [0,p.rotate], scale: [0.2,p.scale,p.scale*0.8] }}
                transition={{ duration: 2.5, delay: p.delay, repeat: Infinity, repeatDelay: 2, ease: 'easeOut' }}>
                {p.emoji}
              </motion.div>
            ))}

            {/* Sparkles & confetti */}
            {[
              { ch: '✦', x: -80,  y:  40, delay: 0.2, color: '#FFD700', size: 22 },
              { ch: '✦', x: 100,  y:  30, delay: 0.5, color: '#FF6B9D', size: 18 },
              { ch: '●', x: -100, y: 100, delay: 0.3, color: '#7DD3FC', size: 12 },
              { ch: '●', x:  110, y: 110, delay: 0.7, color: '#FFD700', size: 10 },
              { ch: '✦', x:   30, y:  10, delay: 0.9, color: '#86EFAC', size: 16 },
              { ch: '◆', x:  -40, y:  20, delay: 0.4, color: '#FCA5A5', size: 14 },
            ].map((s, i) => (
              <motion.div key={i} className="absolute select-none pointer-events-none font-bold"
                style={{ left: '50%', top: '35%', color: s.color, fontSize: s.size }}
                animate={{ opacity: [0,1,0], scale: [0.5,1.4,0.5], x: s.x, y: s.y }}
                transition={{ duration: 2, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}>
                {s.ch}
              </motion.div>
            ))}

            <svg viewBox="0 0 300 340" width="300" height="340" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%"   stopColor="#E6B84A" />
                  <stop offset="40%"  stopColor="#FFD700" />
                  <stop offset="70%"  stopColor="#E6B84A" />
                  <stop offset="100%" stopColor="#C9960A" />
                </linearGradient>
                <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%"   stopColor="#C0392B" />
                  <stop offset="100%" stopColor="#8B1A2F" />
                </linearGradient>
                <linearGradient id="lidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%"   stopColor="#E74C3C" />
                  <stop offset="100%" stopColor="#C0392B" />
                </linearGradient>
              </defs>

              {/* Shadow */}
              <ellipse cx="150" cy="318" rx="105" ry="14" fill="rgba(0,0,0,0.35)" />

              {/* Box body — rich crimson red */}
              <rect x="18" y="155" width="264" height="158" rx="10" fill="url(#boxGrad)" stroke="#E74C3C" strokeWidth="1.5" />
              <rect x="18" y="155" width="264" height="22" rx="10" fill="#D63031" />
              <rect x="28" y="163" width="80" height="13" rx="7" fill="rgba(255,255,255,0.13)" />
              <rect x="18" y="288" width="264" height="25" rx="8" fill="rgba(0,0,0,0.18)" />

              {/* Ribbon on body */}
              <rect x="133" y="155" width="34" height="158" rx="7" fill="url(#ribbonGrad)" />
              <rect x="18"  y="212" width="264" height="28"  rx="7" fill="url(#ribbonGrad)" />
              <rect x="140" y="162" width="10" height="144" rx="5" fill="rgba(255,255,255,0.28)" />

              {/* Wrapper flaps — peel open */}
              <motion.g style={{ transformOrigin: '18px 232px' }}
                animate={{ rotateY: [0, -85, -85, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut', delay: 0.2 }}>
                <path d="M18 155 L18 313 L-35 295 L-35 173 Z" fill="#9B1D2A" stroke="#C0392B" strokeWidth="1" />
              </motion.g>
              <motion.g style={{ transformOrigin: '282px 232px' }}
                animate={{ rotateY: [0, 85, 85, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut', delay: 0.2 }}>
                <path d="M282 155 L282 313 L335 295 L335 173 Z" fill="#9B1D2A" stroke="#C0392B" strokeWidth="1" />
              </motion.g>

              {/* Lid — flies up */}
              <motion.g style={{ transformOrigin: '150px 155px' }}
                animate={{ rotateX: [0, -78, -78, 0], y: [0, -32, -32, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut' }}>
                <rect x="8" y="116" width="284" height="46" rx="9" fill="url(#lidGrad)" stroke="#FF6B6B" strokeWidth="2" />
                <rect x="8" y="116" width="284" height="18" rx="9" fill="#E74C3C" />
                <rect x="20" y="122" width="95" height="12" rx="6" fill="rgba(255,255,255,0.16)" />
                <rect x="133" y="116" width="34" height="46" rx="7" fill="url(#ribbonGrad)" />

                {/* Bow loops */}
                <ellipse cx="104" cy="116" rx="42" ry="22" fill="#FFD700" stroke="#FFA500" strokeWidth="1.5" transform="rotate(-22 104 116)" />
                <ellipse cx="196" cy="116" rx="42" ry="22" fill="#FFD700" stroke="#FFA500" strokeWidth="1.5" transform="rotate(22 196 116)" />
                <ellipse cx="150" cy="116" rx="22" ry="19" fill="#FFD700" />
                <ellipse cx="150" cy="116" rx="12" ry="10" fill="#FFA500" />
                <circle  cx="150" cy="116" r="6" fill="#FFD700" />
                <path d="M140 116 L122 150 L133 150 L150 116" fill="#FFD700" opacity="0.8" />
                <path d="M160 116 L178 150 L167 150 L150 116" fill="#FFD700" opacity="0.8" />
              </motion.g>

              {/* Inner glow burst */}
              <motion.ellipse cx="150" cy="148" rx="85" ry="22" fill="rgba(255,215,0,0.28)"
                animate={{ opacity: [0, 0.9, 0], scaleX: [0.2, 1.7, 0.2] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 1, delay: 0.45 }} />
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
