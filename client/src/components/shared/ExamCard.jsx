import { Clock, BookOpen, Users, MoreVertical, Send, Trash2, Edit2, CheckCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Badge } from '@/components/ui/Badge';
import clsx from 'clsx';

const STATUS_VARIANT = {
  draft:     'default',
  published: 'info',
  active:    'success',
  completed: 'warning',
};

const STATUS_LABEL = {
  draft:     'Draft',
  published: 'Published',
  active:    'Active',
  completed: 'Completed',
};

export function ExamCard({ exam, onEdit, onDelete, onPublish }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const mcqCount  = exam.questions?.filter((q) => q.type === 'mcq').length ?? 0;
  const subCount  = exam.questions?.filter((q) => q.type === 'subjective').length ?? 0;
  const canPublish = exam.status === 'draft';
  const canEdit    = ['draft', 'published'].includes(exam.status);
  const canDelete  = ['draft', 'published'].includes(exam.status);

  return (
    <div className="card p-5 flex flex-col gap-4 hover:border-white/[0.14] transition-colors duration-150">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={STATUS_VARIANT[exam.status]}>{STATUS_LABEL[exam.status]}</Badge>
          </div>
          <h3 className="text-sm font-semibold text-[var(--text)] truncate">{exam.title}</h3>
          <p className="text-xs text-[var(--text-2)] mt-0.5">{exam.subject}</p>
        </div>

        {/* Actions menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((s) => !s)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-3)] hover:text-[var(--text)] hover:bg-white/5 transition-colors"
          >
            <MoreVertical size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 z-10 w-44 bg-[var(--surface-2)] border border-white/[0.1] rounded-xl shadow-2xl py-1.5 overflow-hidden">
              {canEdit && (
                <MenuItem icon={Edit2} label="Edit" onClick={() => { onEdit(exam); setMenuOpen(false); }} />
              )}
              {canPublish && (
                <MenuItem icon={Send} label="Publish" onClick={() => { onPublish(exam._id); setMenuOpen(false); }} color="text-emerald-400" />
              )}
              {exam.status === 'published' && (
                <MenuItem icon={CheckCircle} label="Already published" onClick={() => setMenuOpen(false)} color="text-[var(--text-3)]" disabled />
              )}
              {canDelete && (
                <MenuItem icon={Trash2} label="Delete" onClick={() => { onDelete(exam._id); setMenuOpen(false); }} color="text-red-400" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 text-xs text-[var(--text-2)]">
        <span className="flex items-center gap-1.5">
          <Clock size={12} className="text-[var(--text-3)]" />
          {exam.durationMinutes}m
        </span>
        <span className="flex items-center gap-1.5">
          <BookOpen size={12} className="text-[var(--text-3)]" />
          {(exam.questions?.length ?? 0)} Qs
        </span>
        <span className="text-[var(--text-3)]">{mcqCount} MCQ · {subCount} Subj.</span>
        <span className="ml-auto font-medium text-brand-400">{exam.totalMarks} marks</span>
      </div>

      {/* Scheduled date if set */}
      {exam.scheduledAt && (
        <p className="text-[10px] text-[var(--text-3)] border-t border-white/[0.06] pt-2">
          Scheduled: {new Date(exam.scheduledAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, color = 'text-[var(--text-2)]', disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors',
        disabled ? 'opacity-40 cursor-default' : 'hover:bg-white/5',
        color
      )}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}
