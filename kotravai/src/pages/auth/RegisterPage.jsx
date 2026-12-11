import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  name: z.string().min(2, 'Full name is required'),
  company: z.string().min(2, 'Company name is required'),
  email: z.string().email('Enter a valid business email'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false)
  const { register: authRegister } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    try {
      await authRegister(data)
      notify.success('Account created!', 'Welcome to Kotravai Hamper.')
      navigate('/user/dashboard')
    } catch (err) {
      notify.error('Registration failed', err.message)
    }
  }

  return (
    <div className="min-h-screen bg-cream-off flex">
      <div className="hidden lg:flex lg:w-5/12 gradient-forest flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Leaf size={18} className="text-white" />
          </div>
          <span className="font-heading text-2xl font-800 text-white">Kotravai Hamper</span>
        </div>
        <div>
          <h2 className="text-white font-heading text-3xl font-800 leading-snug mb-4">
            Start gifting thoughtfully today
          </h2>
          <p className="text-white/60 text-sm leading-relaxed">
            Join over 1,200 companies using Kotravai Hamper to discover and deliver sustainable corporate gifts powered by AI.
          </p>
        </div>
        <p className="text-white/40 text-xs">© {new Date().getFullYear()} Kotravai Hamper</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <motion.div
          className="w-full max-w-md py-8"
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

          <h1 className="font-heading text-3xl font-800 text-charcoal mb-1">Create your account</h1>
          <p className="text-muted mb-8">Get started with AI-powered corporate gifting.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="Priya Sharma" required error={errors.name?.message} {...register('name')} />
              <Input label="Company Name" placeholder="TechNova Solutions" required error={errors.company?.message} {...register('company')} />
            </div>
            <Input label="Business Email" type="email" placeholder="priya@company.com" required error={errors.email?.message} {...register('email')} />
            <Input label="Phone Number" type="tel" placeholder="+91 98765 43210" required error={errors.phone?.message} {...register('phone')} />
            <div className="relative">
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                required
                error={errors.password?.message}
                {...register('password')}
              />
              <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-9 text-muted hover:text-charcoal">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Input
              label="Confirm Password"
              type={showPass ? 'text' : 'password'}
              placeholder="Re-enter password"
              required
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-forest font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
