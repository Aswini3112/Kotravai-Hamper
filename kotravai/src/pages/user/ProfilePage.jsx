import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Building2, User, Mail, Phone, MapPin, Plus, Pencil, Trash2, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import { mockCustomers } from '../../data/mockCustomers'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { getInitials } from '../../utils/formatters'

export default function ProfilePage() {
  const { user } = useAuth()
  const { notify } = useNotification()
  const customer = mockCustomers[0]
  const [addresses, setAddresses] = useState(customer.addresses)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name,
      company: user?.company,
      email: user?.email,
      phone: user?.phone,
    },
  })

  async function onSave() {
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    setSaving(false)
    notify.success('Profile saved', 'Your company profile has been updated.')
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal">Company Profile</h1>
        <p className="text-muted">Manage your account and delivery addresses.</p>
      </div>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-sage/30">
          <div className="w-16 h-16 rounded-2xl bg-forest text-white flex items-center justify-center font-heading font-800 text-2xl shrink-0">
            {getInitials(user?.name)}
          </div>
          <div>
            <h2 className="font-heading text-xl font-800 text-charcoal">{user?.name}</h2>
            <p className="text-muted">{user?.company}</p>
          </div>
          <div className="ml-auto">
            <span className="badge-green">Active Account</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSave)} className="grid sm:grid-cols-2 gap-5">
          <Input label="Full Name" required error={errors.name?.message} {...register('name', { required: true })} />
          <Input label="Company Name" required error={errors.company?.message} {...register('company', { required: true })} />
          <Input label="Business Email" type="email" required error={errors.email?.message} {...register('email', { required: true })} />
          <Input label="Phone Number" error={errors.phone?.message} {...register('phone')} />
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" loading={saving} className="gap-2">
              <Save size={15} /> Save Changes
            </Button>
          </div>
        </form>
      </div>

      {/* Addresses */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-heading font-700 text-charcoal flex items-center gap-2">
            <MapPin size={16} className="text-forest" /> Delivery Addresses
          </h2>
          <Button size="sm" variant="secondary" className="gap-1.5">
            <Plus size={14} /> Add Address
          </Button>
        </div>
        {addresses.length === 0 ? (
          <p className="text-muted text-sm text-center py-8">No addresses saved. Add a delivery address to speed up ordering.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.map(addr => (
              <div key={addr.id} className={`p-4 rounded-xl border-2 transition-all ${addr.isDefault ? 'border-forest bg-sage/20' : 'border-sage/40'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-charcoal text-sm">{addr.label}</p>
                    <span className="text-xs text-muted capitalize">{addr.type}</span>
                  </div>
                  <div className="flex gap-1">
                    {addr.isDefault && <span className="badge-green text-xs">Default</span>}
                    <button className="p-1 rounded-lg text-muted hover:text-forest"><Pencil size={12} /></button>
                    <button className="p-1 rounded-lg text-muted hover:text-red-500"><Trash2 size={12} /></button>
                  </div>
                </div>
                <p className="text-xs text-charcoal">{addr.line1}</p>
                {addr.line2 && <p className="text-xs text-muted">{addr.line2}</p>}
                <p className="text-xs text-muted">{addr.city}, {addr.state} - {addr.pincode}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
