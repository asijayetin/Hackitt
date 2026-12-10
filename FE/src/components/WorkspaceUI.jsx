export const skills = ['Frontend', 'Backend', 'Full Stack', 'UI/UX', 'AI/ML', 'Data Science', 'Mobile', 'DevOps', 'General'];

export function Card({ children, className = '' }) {
  return <article className={`workspace-card ${className}`}>{children}</article>;
}

export function Field({ label, ...props }) {
  return <label className="workspace-field">{label}<input {...props} /></label>;
}

export function Button({ children, ...props }) {
  return <button className="primary" {...props}>{children}</button>;
}

export function Empty({ children = 'Nothing to show yet.' }) {
  return <div className="workspace-empty">{children}</div>;
}

export function Loading({ children = 'Loading…' }) {
  return <div className="workspace-empty" role="status">{children}</div>;
}

export function Heading({ eyebrow, title, subtitle, refresh }) {
  return <div className="content-head">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="muted">{subtitle}</p>
    </div>
    <button className="outline" onClick={refresh}>Refresh ↻</button>
  </div>;
}
