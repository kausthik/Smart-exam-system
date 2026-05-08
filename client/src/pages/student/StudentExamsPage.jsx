import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, BookOpen, Play, CheckCircle, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useSubmission } from '@/hooks/feature/useSubmission';
import { useExamSessionStore } from '@/store/examSession.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { examService } from '@/services/exam.service';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export function StudentExamsPage() {
  const navigate  = useNavigate();
  const [search, setSearch]     = useState('');
  const [startTarget, setStartTarget] = useState(null); 

  const { startExam, useMySubmissions } = useSubmission();
  const { init, resume } = useExamSessionStore();

  const { data, isLoading } = useQuery({
    queryKey: ['student-exams'],
   queryFn: () => examService.getPublished().then((r) => r.data),
  });
  console.log("this is exam data", data);

  const { data: mySubmissions = [] } = useMySubmissions();
  const submissionMap = Object.fromEntries(
    (mySubmissions ?? []).map((s) => [s.exam?._id ?? s.exam, s])
  );

  const exams = (data?.exams ?? []).filter((e) =>
    search ? e.title.toLowerCase().includes(search.toLowerCase()) : true
  );

  const handleStart = async (exam) => {
    try {
      const { data: res } = await startExam.mutateAsync(exam._id);
      if (res.resumed) {
        resume(res.submission, res.exam);
        toast('Resuming your previous session', { icon: '🔄' });
      } else {
        init(res.submission._id, exam._id, res.exam, Date.now());
      }
      navigate('/student/exam');
    } catch {
      // error toasted by hook
    }
  };

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        title="Available Exams"
        subtitle="Exams published by your teachers"
      />

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-3)]" />
        <input
          type="text"
          placeholder="Search exams…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-base pl-9 py-2.5 text-sm w-full"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/5 rounded w-1/3" />
                <div className="h-3 bg-white/5 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : exams.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No exams available"
          description="Your teachers haven't published any exams yet."
        />
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => {
            const submission  = submissionMap[exam._id];
            const isSubmitted = submission && submission.status !== 'in-progress';
            const isInProgress = submission?.status === 'in-progress';

            return (
              <div key={exam._id} className={clsx(
                'card p-5 flex items-center gap-4 transition-colors',
                isSubmitted ? 'opacity-70' : 'hover:border-white/[0.14]'
              )}>
      
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                  isSubmitted ? 'bg-emerald-500/10' : 'bg-brand-500/10'
                )}>
                  {isSubmitted
                    ? <CheckCircle size={18} className="text-emerald-400" />
                    : <BookOpen size={18} className="text-brand-400" />
                  }
                </div>

            
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-[var(--text)]">{exam.title}</p>
                    {isInProgress && (
                      <Badge variant="warning">In progress</Badge>
                    )}
                    {isSubmitted && (
                      <Badge variant="success">Submitted</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--text-2)]">
                    <span>{exam.subject}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {exam.durationMinutes}m
                    </span>
                    <span>{exam.totalMarks} marks</span>
                    <span>{exam.questions?.length ?? 0} questions</span>
                  </div>
                  {exam.description && (
                    <p className="text-xs text-[var(--text-3)] mt-1 truncate">{exam.description}</p>
                  )}
                </div>

   
                <div className="shrink-0">
                  {isSubmitted ? (
                    <Button variant="ghost" size="sm" onClick={() => navigate('/student/results')}>
                      View result
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => setStartTarget(exam)}
                      loading={startExam.isPending}
                    >
                      <Play size={13} />
                      {isInProgress ? 'Resume' : 'Start'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!startTarget}
        onClose={() => setStartTarget(null)}
        onConfirm={() => { handleStart(startTarget); setStartTarget(null); }}
        loading={startExam.isPending}
        title={`Start: ${startTarget?.title ?? ''}`}
        message={`You have ${startTarget?.durationMinutes} minutes. Once started, the timer cannot be paused. Make sure you're in a quiet environment before beginning.`}
        confirmLabel="Start exam"
        variant="primary"
      />
    </div>
  );
}
