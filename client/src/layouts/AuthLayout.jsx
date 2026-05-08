import { Outlet } from 'react-router-dom';

/**
 * AuthLayout — full-page auth shell.
 * Left: branding panel (hidden on mobile). Right: form via <Outlet />.
 */
export function AuthLayout() {
  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Left branding panel — visible md+ */}
      <div className="hidden md:flex flex-col justify-between w-[42%] bg-[var(--surface)] border-r border-white/[0.06] p-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-sm font-bold text-white shadow-[0_0_24px_rgba(108,99,255,0.35)]">
            EF
          </div>
          <span className="font-display text-xl text-[var(--text)]">
            ExamFlow <em className="not-italic text-brand-400">AI</em>
          </span>
        </div>

        <div>
          <div
            className="w-full h-64 rounded-2xl mb-10"
            style={{
              background: 'radial-gradient(ellipse at 30% 50%, rgba(108,99,255,0.15) 0%, transparent 70%)',
              border: '1px solid rgba(108,99,255,0.15)',
            }}
          >
            <div className="p-6 space-y-3">
              {['AI-assisted answer evaluation', 'Smart MCQ auto-grading', 'Teacher override dashboard', 'Analytics & report cards'].map((f) => (
                <div key={f} className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
                  <span className="text-sm text-[var(--text-2)]">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <blockquote className="text-[var(--text-2)] text-sm leading-relaxed">
            "AI reduces evaluation workload while teachers maintain complete grading authority."
          </blockquote>
          <p className="text-xs text-[var(--text-3)] mt-2">ExamFlow AI — Smart Examination Platform</p>
        </div>
      </div>

      {/* Right form area */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <div className="w-full max-w-md fade-up">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
