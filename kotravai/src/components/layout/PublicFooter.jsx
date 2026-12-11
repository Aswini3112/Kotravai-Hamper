import { Link } from 'react-router-dom'
import { Leaf, Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react'

const footerLinks = {
  Platform: [
    { label: 'Explore Gifts', href: '/products' },
    { label: 'AI Gift Finder', href: '/user/ai-gift-finder' },
    { label: 'Hamper Builder', href: '/user/hamper-builder' },
    { label: 'Quotations', href: '/user/quotations' },
  ],
  Company: [
    { label: 'About Us', href: '/#about' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Sustainability', href: '/#sustainability' },
    { label: 'Blog', href: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy', href: '#' },
    { label: 'Refund Policy', href: '#' },
  ],
}

export default function PublicFooter() {
  return (
    <footer className="bg-charcoal text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-forest flex items-center justify-center">
                <Leaf size={18} className="text-white" />
              </div>
              <span className="font-heading text-2xl font-800 tracking-tight">Kotravai Hamper</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-5 max-w-sm">
              AI-powered B2B corporate gifting platform connecting businesses with sustainable, 
              meaningful gift experiences.
            </p>
            <div className="flex flex-col gap-2 text-sm text-white/60">
              <a href="mailto:hello@kotravaihamper.in" className="flex items-center gap-2 hover:text-gold transition-colors">
                <Mail size={14} /> hello@kotravaihamper.in
              </a>
              <a href="tel:+919999900000" className="flex items-center gap-2 hover:text-gold transition-colors">
                <Phone size={14} /> +91 99999 00000
              </a>
              <span className="flex items-start gap-2">
                <MapPin size={14} className="shrink-0 mt-0.5" /> Bangalore, Karnataka, India
              </span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-heading font-700 text-sm uppercase tracking-widest text-gold mb-4">{section}</h4>
              <ul className="flex flex-col gap-2">
                {links.map(link => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-white/60 hover:text-white transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} Kotravai Hamper. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="Website">
              <Globe size={15} />
            </a>
            <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="Social">
              <ExternalLink size={15} />
            </a>
            <a href="#" className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="Contact">
              <Mail size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
