export default function StatCard({ label, value, footnote, icon: Icon, tone, positive = true }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${tone}`}><Icon /></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        <span className={positive ? 'positive' : ''}>{footnote}</span>
      </div>
    </article>
  )
}
