import { Activity } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthLayout({ children, eyebrow, title, description, footer }) {
  return (
    <main className="auth-page">
      <div className="auth-background-glow" />
      <Link to="/overview" className="brand auth-brand">
        <span className="brand-mark"><Activity /></span>
        <span>habitly</span>
      </Link>
      <section className="auth-card">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </section>
      <p className="auth-legal">Build better days, one habit at a time.</p>
    </main>
  )
}
