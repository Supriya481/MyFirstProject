import { CheckCircle2, Sparkles } from "lucide-react";

export default function AuthLayout({ children, eyebrow, title, description }) {
  return (
    <main className="auth-page">
      <section className="auth-promo">
        <a className="brand brand-light" href="/" aria-label="Taskflow home">
          <span className="brand-mark"><CheckCircle2 size={21} /></span>
          <span>taskflow</span>
        </a>
        <div className="promo-content">
          <span className="promo-kicker"><Sparkles size={15} /> A little more focus</span>
          <h1>Make room for your best work.</h1>
          <p>Bring your tasks, priorities, and progress into one calm place.</p>
          <div className="promo-preview" aria-hidden="true">
            <div className="preview-heading">
              <span>Today&apos;s focus</span><span className="preview-dot" />
            </div>
            <div className="preview-task"><span className="preview-check">✓</span><span>Review project roadmap</span><b>High</b></div>
            <div className="preview-task"><span className="preview-check preview-empty" /><span>Prepare weekly update</span><b className="preview-medium">Medium</b></div>
            <div className="preview-task"><span className="preview-check preview-empty" /><span>Send design feedback</span><b className="preview-low">Low</b></div>
            <div className="preview-progress"><span /></div>
            <small>1 of 3 tasks complete</small>
          </div>
        </div>
        <span className="promo-footer">A clearer day starts here.</span>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
