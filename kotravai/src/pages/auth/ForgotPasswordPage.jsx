import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Leaf, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { authService } from '../../services/authService'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
})

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    await authService.forgotPassword(data.email)
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-cream-off flex items-center justify-center p-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-xl gradient-forest flex items-center justify-center">
            <Leaf size={15} className="text-white" />
          </div>
          <span className="font-heading text-xl font-800 text-charcoal">Kotravai Hamper</span>
        </div>

        {!sent ? (
          <>
            <h1 className="font-heading text-3xl font-800 text-charcoal mb-2">Forgot your password?</h1>
            <p className="text-muted mb-8">Enter your registered email and we'll send a reset link.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input label="Business Email" type="email" placeholder="priya@company.com" required error={errors.email?.message} {...register('email')} />
              <Button type="submit" className="w-full" loading={isSubmitting}>Send Reset Link</Button>
            </form>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={28} className="text-green-600" />
            </div>
            <h2 className="font-heading text-2xl font-700 text-charcoal mb-2">Check your inbox</h2>
            <p className="text-muted text-sm">If your email is registered, a password reset link will arrive within a few minutes.</p>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest transition-colors">
            <ArrowLeft size={14} /> Back to login
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
