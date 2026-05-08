import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useExam } from '@/hooks/feature/useExam';
import { ExamCard } from '@/components/shared/ExamCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BookOpen } from 'lucide-react';
import clsx from 'clsx';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function TeacherExamsPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const { useMyExams, deleteExam, publishExam } = useExam();
  const { data, isLoading } = useMyExams({ status: statusFilter || undefined });

  const exams = (data?.exams ?? []).filter((e) =>
    search
      ? e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.subject.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        title="My Exams"
        subtitle={`${data?.total ?? 0} exam${data?.total !== 1 ? 's' : ''} total`}
        action={
          <Button onClick={() => navigate('/teacher/exams/new')}>
            <Plus size={15} /> New exam
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-3)]" />
          <input
            type="text"
            placeholder="Search exams…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-9 py-2.5 text-sm w-full"
          />
        </div>

        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-[var(--surface)] border border-white/[0.08] rounded-xl p-1">
          {STATUS_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
                statusFilter === value
                  ? 'bg-brand-500 text-white shadow'
                  : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-white/5'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse space-y-3">
              <div className="h-3 bg-white/5 rounded w-1/3" />
              <div className="h-4 bg-white/5 rounded w-2/3" />
              <div className="h-3 bg-white/5 rounded w-1/2" />
              <div className="h-3 bg-white/5 rounded w-full mt-4" />
            </div>
          ))}
        </div>
      ) : exams.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search ? 'No exams match your search' : 'No exams yet'}
          description={search ? 'Try a different search term.' : 'Create your first exam to get started.'}
          action={!search ? { label: 'Create exam', onClick: () => navigate('/teacher/exams/new') } : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map((exam) => (
            <ExamCard
              key={exam._id}
              exam={exam}
              onEdit={(e) => navigate(`/teacher/exams/${e._id}/edit`)}
              onDelete={(id) => setDeleteId(id)}
              onPublish={(id) => publishExam.mutate(id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          deleteExam.mutate(deleteId, { onSettled: () => setDeleteId(null) });
        }}
        loading={deleteExam.isPending}
        title="Delete exam"
        message="This exam will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete exam"
      />
    </div>
  );
}
