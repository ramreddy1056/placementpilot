import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

const footerLinks = [
  { label: 'Features', to: '/#features' },
  { label: 'Contact', to: '/contact' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
]

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-sm text-slate-400">
            Your AI-powered placement preparation partner for engineering students.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-7 gap-y-3" aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm text-slate-400 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/5 px-5 py-5 text-center text-xs text-slate-500 sm:px-8">
        © {currentYear} PlacementPilot. Built for campus placements.
      </div>
    </footer>
  )
}
