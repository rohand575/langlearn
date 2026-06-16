import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Crown, Lock, Star, BookOpen, Dumbbell } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseTree, SkillDetail, UnitNode, LessonNode } from '../lib/types';
import { FullScreenLoader } from '../components/ui/Spinner';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { sfx } from '../lib/sound';
import { cn } from '../lib/cn';

export function Learn() {
  const [tree, setTree] = useState<CourseTree | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guidebookSkill, setGuidebookSkill] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.course().then(setTree).catch((e) => setError(e.message));
  }, []);

  const currentLessonId = useMemo(() => {
    if (!tree) return null;
    for (const u of tree.units)
      for (const s of u.skills)
        for (const l of s.lessons) if (l.unlocked && !l.completed) return l.id;
    return null;
  }, [tree]);

  if (error)
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-center text-muted">
        <p className="font-bold text-danger">Couldn't load your course.</p>
        <p className="text-sm">{error}</p>
        <Button variant="outline" onClick={() => location.reload()}>Retry</Button>
      </div>
    );
  if (!tree) return <FullScreenLoader label="Loading your path…" />;

  return (
    <div className="pb-16">
      {tree.units.map((unit) => (
        <UnitSection
          key={unit.id}
          unit={unit}
          currentLessonId={currentLessonId}
          onOpenGuidebook={setGuidebookSkill}
          onStartLesson={(id) => navigate(`/lesson/${id}`)}
        />
      ))}

      <GuidebookModal skillId={guidebookSkill} onClose={() => setGuidebookSkill(null)} />
    </div>
  );
}

function UnitSection({
  unit,
  currentLessonId,
  onOpenGuidebook,
  onStartLesson,
}: {
  unit: UnitNode;
  currentLessonId: string | null;
  onOpenGuidebook: (id: string) => void;
  onStartLesson: (id: string) => void;
}) {
  // Flatten this unit's lessons with a continuous index for the winding offset.
  let idx = 0;
  const rows = unit.skills.map((skill) => ({
    skill,
    lessons: skill.lessons.map((l) => ({ lesson: l, i: idx++ })),
  }));

  return (
    <section className="mb-10">
      <div
        className="sticky top-0 z-10 mb-8 flex items-center justify-between rounded-2xl px-5 py-4 text-white shadow-card"
        style={{ background: unit.color }}
      >
        <div>
          <div className="text-xs font-extrabold uppercase tracking-widest text-white/80">
            {unit.level} · Unit {unit.order}
          </div>
          <h2 className="font-display text-xl font-extrabold">{unit.title}</h2>
          <p className="text-sm text-white/85">{unit.subtitle}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl">{unit.icon}</div>
          <div className="mt-1 text-xs font-bold text-white/85">
            {unit.lessonsCompleted}/{unit.lessonsTotal}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        {rows.map(({ skill, lessons }) => (
          <div key={skill.id} className="flex w-full flex-col items-center gap-5">
            <button
              onClick={() => onOpenGuidebook(skill.id)}
              className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-extrabold text-muted shadow-card transition-colors hover:text-ink"
            >
              {skill.completed && <Crown size={16} className="text-gold" fill="#FFC83D" />}
              {skill.title}
              <BookOpen size={15} className="text-subtle" />
            </button>
            {lessons.map(({ lesson, i }) => (
              <PathNode
                key={lesson.id}
                lesson={lesson}
                color={unit.color}
                offset={Math.sin(i * 0.8) * 96}
                isCurrent={lesson.id === currentLessonId}
                onStart={onStartLesson}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function PathNode({
  lesson,
  color,
  offset,
  isCurrent,
  onStart,
}: {
  lesson: LessonNode;
  color: string;
  offset: number;
  isCurrent: boolean;
  onStart: (id: string) => void;
}) {
  const locked = !lesson.unlocked;
  return (
    <div className="relative flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
      {isCurrent && (
        <motion.div
          initial={{ y: 4, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute -top-9 z-10 rounded-xl bg-surface px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-brand shadow-cardhover"
        >
          Start
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-surface" />
        </motion.div>
      )}
      <motion.button
        whileHover={!locked ? { scale: 1.06 } : {}}
        whileTap={!locked ? { scale: 0.94 } : {}}
        onClick={() => {
          if (locked) {
            sfx.wrong();
            return;
          }
          sfx.tap();
          onStart(lesson.id);
        }}
        className={cn(
          'relative flex h-[68px] w-[68px] items-center justify-center rounded-full transition-shadow',
          locked ? 'cursor-not-allowed bg-surface2' : 'shadow-[0_6px_0_rgba(0,0,0,0.18)]'
        )}
        style={!locked ? { background: lesson.completed ? color : color } : {}}
        title={lesson.title}
      >
        {isCurrent && (
          <span className="absolute inset-0 animate-ping rounded-full opacity-30" style={{ background: color }} />
        )}
        {locked ? (
          <Lock className="text-subtle" size={26} />
        ) : lesson.completed ? (
          lesson.bestScore === 100 ? (
            <Crown className="text-white" size={30} fill="rgba(255,255,255,0.45)" />
          ) : (
            <Check className="text-white" size={32} strokeWidth={3.5} />
          )
        ) : isCurrent ? (
          <Star className="text-white" size={30} fill="white" />
        ) : (
          <Dumbbell className="text-white" size={26} />
        )}
      </motion.button>
    </div>
  );
}

function GuidebookModal({ skillId, onClose }: { skillId: string | null; onClose: () => void }) {
  const [detail, setDetail] = useState<SkillDetail | null>(null);
  useEffect(() => {
    setDetail(null);
    if (skillId) api.skill(skillId).then((r) => setDetail(r.skill)).catch(() => {});
  }, [skillId]);

  return (
    <Modal open={!!skillId} onClose={onClose} width={520}>
      {!detail ? (
        <div className="py-10 text-center text-muted">Loading…</div>
      ) : (
        <div>
          <div className="mb-1 text-xs font-extrabold uppercase tracking-widest text-brand">{detail.unit.level} · {detail.unit.title}</div>
          <h3 className="mb-3 font-display text-2xl font-extrabold text-ink">{detail.title}</h3>
          <div className="mb-5 rounded-2xl bg-brand/8 p-4 text-[15px] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: renderTip(detail.tip) }} />
          <h4 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-subtle">Vocabulary</h4>
          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto scroll-area pr-1">
            {detail.words.map((w) => (
              <div key={w.id} className="rounded-xl border border-line bg-surface2 px-3 py-2">
                <div className="font-bold text-ink">
                  {w.gender && <span className="text-subtle">{w.gender} </span>}
                  {w.de}
                </div>
                <div className="text-sm text-muted">{w.en}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

// Minimal, safe markdown for tips (**bold** and *italics* only).
function renderTip(md: string): string {
  return md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}
