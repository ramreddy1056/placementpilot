import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-electric-600 shadow-lg shadow-electric-600/30">
        <Compass className="h-5 w-5 text-white" aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Placement<span className="text-electric-400">Pilot</span>
      </span>
    </Link>
  )
}
