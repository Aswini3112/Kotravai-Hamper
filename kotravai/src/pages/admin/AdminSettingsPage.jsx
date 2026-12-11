import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Building2, Tag, Percent, Settings } from 'lucide-react'
import { useNotification } from '../../context/NotificationContext'
import Button from '../../components/common/Button'
import Input, { Textarea } from '../../components/common/Input'

const TABS = ['Business Profile', 'Pricing & Discounts', 'Tax Settings', 'Account']

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('Business Profile')
  const [saving, setSaving] = useState(false)
  const { notify } = useNotification()

  async function handleSave() {
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    setSaving(false)
    notify.success('Settings saved', 'Configuration updated.')
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-800 text-charcoal flex items-center gap-2">
          <Settings size={22} className="text-forest" /> Settings
        </h1>
        <p className="text-muted">Configure platform settings and preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-cream rounded-xl p-1 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeTab === tab ? 'bg-white text-charcoal shadow-soft' : 'text-muted hover:text-charcoal'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <motion.div className="card p-6" key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === 'Business Profile' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-5">
              <Building2 size={18} className="text-forest" />
              <h2 className="font-heading font-700 text-charcoal">Business Information</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Business Name" defaultValue="Kotravai Hamper" />
              <Input label="Business Email" type="email" defaultValue="hello@kotravaihamper.in" />
              <Input label="Phone" defaultValue="+91 99999 00000" />
              <Input label="GST Number" placeholder="GST registration number" />
            </div>
            <Textarea label="Business Address" rows={3} defaultValue="Bangalore, Karnataka, India" />
          </div>
        )}

        {activeTab === 'Pricing & Discounts' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-5">
              <Tag size={18} className="text-forest" />
              <h2 className="font-heading font-700 text-charcoal">Pricing Configuration</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Bulk Discount Threshold (units)</label>
                <input type="number" className="input-field" defaultValue={50} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Bulk Discount Rate (%)</label>
                <input type="number" className="input-field" defaultValue={5} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Default Shipping Rate (₹)</label>
                <input type="number" className="input-field" defaultValue={2500} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Customisation Fee (₹)</label>
                <input type="number" className="input-field" defaultValue={1500} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Tax Settings' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-5">
              <Percent size={18} className="text-forest" />
              <h2 className="font-heading font-700 text-charcoal">Tax Configuration</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Default GST Rate (%)</label>
                <input type="number" className="input-field" defaultValue={18} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-charcoal">Tax Jurisdiction</label>
                <input type="text" className="input-field" defaultValue="India" />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="accent-forest rounded" defaultChecked />
              <span className="text-sm text-charcoal">Show GST breakdown on quotations</span>
            </label>
          </div>
        )}

        {activeTab === 'Account' && (
          <div className="space-y-5">
            <h2 className="font-heading font-700 text-charcoal mb-5">Account Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Admin Name" defaultValue="Admin User" />
              <Input label="Admin Email" type="email" defaultValue="admin@kotravaihamper.com" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="New Password" type="password" placeholder="Leave blank to keep current" />
              <Input label="Confirm Password" type="password" placeholder="Confirm new password" />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button loading={saving} onClick={handleSave} className="gap-2">
            <Save size={15} /> Save Settings
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
