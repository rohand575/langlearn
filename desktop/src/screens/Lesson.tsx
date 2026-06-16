import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Heart, Check, Flame } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../store/app';
import type { Exercise, LessonDetail, LessonRewards } from '../lib/types';
import { ExerciseView } from './exercises/ExerciseView';
import { grade, isComplete, correctAnswerText } from './exercises/grade';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Mascot } from '../components/Mascot';
import { ProgressBar } from '../components/ui/ProgressBar';
import { FullScreenLoader } from '../components/ui/Spinner';
import { sfx } from '../lib/sound';
import { stopSpeaking } from '../lib/tts';
import { cn } from '../lib/cn';

const REFILL_COST = 350;

export function Lesson() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const user = useApp((s) => s.user)!;
  const setUser = useApp((s) => s.setUser);

  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [queue, setQueue] = useState<Exercise[]>([]);
  const [pos, setPos] = useState(0);
  const [value, setValue] = useState<any>(null);
  const [checked, setChecked] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [hearts, setHearts] = useState(user.hearts);
  const [combo, setCombo] = useState(0);
  const [rewards, setRewards] = useState<LessonRewards | null>(null);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const initialTotal = lesson?.exercises.length ?? 0;
  const current = queue[pos];

  useEffect(() => {
    if (!lessonId) return;
    api
      .lesson(lessonId)
      .then((r) => {
        setLesson(r.lesson);
        setQueue(r.lesson.exercises);
        setHearts(user.hearts);
        if (user.hearts <= 0) setOutOfHearts(true);
      })
      .catch(() => navigate('/'));
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const finish = useCallback(async () => {
    if (!lessonId) return;
    setSubmitting(true);
    try {
      const res = await api.completeLesson(lessonId, {
        correct: initialTotal,
        total: initialTotal + wrong,
        wrong,
      });
      setUser(res.user);
      setRewards(res.rewards);
      sfx.complete();
      fireConfetti();
    } catch {
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  }, [lessonId, initialTotal, wrong, setUser, navigate]);

  function check() {
    if (checked || !current || !isComplete(current, value)) return;
    const ok = grade(current, value);
    setChecked(true);
    setLastCorrect(ok);
    if (ok) {
      sfx.correct();
      setCombo((c) => c + 1);
    } else {
      sfx.wrong();
      setCombo(0);
      setWrong((w) => w + 1);
      setHearts((h) => h - 1);
      setQueue((q) => [...q, current]); // re-ask later
    }
  }

  function next() {
    if (!lastCorrect && hearts <= 0) {
      setOutOfHearts(true);
      return;
    }
    const np = pos + 1;
    setChecked(false);
    setValue(null);
    setLastCorrect(false);
    if (np >= queue.length) finish();
    else setPos(np);
  }

  // Enter key drives check / continue.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Enter' || rewards || outOfHearts) return;
      e.preventDefault();
      if (checked) next();
      else check();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  async function doRefill() {
    try {
      const { user: u } = await api.refillHearts();
      setUser(u);
      setHearts(u.hearts);
      setOutOfHearts(false);
    } catch {
      navigate('/shop');
    }
  }

  if (!lesson) return <FullScreenLoader label="Loading lesson…" />;
  if (rewards) return <LessonComplete rewards={rewards} unitColor={lesson.skill.unit.color} onDone={() => navigate('/')} />;

  const canCheck = current && isComplete(current, value);

  return (
    <div className="flex h-full flex-col bg-bg">
      {/* Top bar */}
      <div className="flex items-center gap-4 px-6 py-5">
        <button onClick={() => setConfirmQuit(true)} className="text-subtle transition-colors hover:text-ink">
          <X size={28} />
        </button>
        <ProgressBar value={queue.length ? pos / queue.length : 0} color={lesson.skill.unit.color} height={18} />
        <div className="flex items-center gap-1.5 font-display text-xl font-extrabold text-danger">
          <Heart size={24} fill="#FF4D6D" />
          {Math.max(0, hearts)}
        </div>
      </div>

      <AnimatePresence>
        {combo >= 3 && !checked && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-auto flex items-center gap-1 rounded-full bg-streak/15 px-3 py-1 text-sm font-extrabold text-streak"
          >
            <Flame size={16} fill="#FF8A3D" /> Combo ×{combo}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exercise area */}
      <div className="flex-1 overflow-y-auto scroll-area">
        <div className="mx-auto w-full max-w-2xl px-6 py-6">
          {current && (
            <motion.div key={`${current.id}-${pos}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
              <ExerciseView exercise={current} value={value} onChange={setValue} checked={checked} />
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer */}
      <Footer
        checked={checked}
        correct={lastCorrect}
        canCheck={!!canCheck}
        submitting={submitting}
        solution={current ? correctAnswerText(current) : ''}
        onCheck={check}
        onContinue={next}
      />

      {/* Quit confirm */}
      <Modal open={confirmQuit} onClose={() => setConfirmQuit(false)} width={420}>
        <div className="text-center">
          <Mascot mood="sad" size={96} className="mx-auto" />
          <h3 className="mt-2 font-display text-xl font-extrabold text-ink">Quit this lesson?</h3>
          <p className="mb-5 mt-1 text-muted">Your progress in this lesson won't be saved.</p>
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={() => setConfirmQuit(false)}>
              Keep learning
            </Button>
            <Button variant="danger" fullWidth onClick={() => navigate('/')}>
              Quit
            </Button>
          </div>
        </div>
      </Modal>

      {/* Out of hearts */}
      <Modal open={outOfHearts} closable={false} width={420}>
        <div className="text-center">
          <Mascot mood="sad" size={96} className="mx-auto" />
          <h3 className="mt-2 font-display text-xl font-extrabold text-ink">You're out of hearts!</h3>
          <p className="mb-5 mt-1 text-muted">
            Refill to keep going, or practice older words to earn your hearts back over time.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              fullWidth
              disabled={user.gems < REFILL_COST}
              onClick={doRefill}
            >
              Refill hearts · {REFILL_COST} 💎 {user.gems < REFILL_COST && '(not enough)'}
            </Button>
            <Button variant="outline" fullWidth onClick={() => navigate('/review')}>
              Practice instead
            </Button>
            <Button variant="ghost" fullWidth onClick={() => navigate('/')}>
              Quit lesson
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Footer({
  checked,
  correct,
  canCheck,
  submitting,
  solution,
  onCheck,
  onContinue,
}: {
  checked: boolean;
  correct: boolean;
  canCheck: boolean;
  submitting: boolean;
  solution: string;
  onCheck: () => void;
  onContinue: () => void;
}) {
  return (
    <div
      className={cn(
        'border-t-2 transition-colors',
        checked ? (correct ? 'border-success/30 bg-success/10' : 'border-danger/30 bg-danger/10') : 'border-line bg-surface'
      )}
    >
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-6 py-5">
        <div className="min-h-[44px] flex-1">
          {checked &&
            (correct ? (
              <div className="flex items-center gap-2 font-display text-lg font-extrabold text-success">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success text-white">
                  <Check size={20} strokeWidth={3} />
                </span>
                Nicely done!
              </div>
            ) : (
              <div className="font-bold text-danger">
                <div className="text-sm uppercase tracking-wide">Correct solution</div>
                <div className="text-lg">{solution}</div>
              </div>
            ))}
        </div>
        {!checked ? (
          <Button variant="success" size="lg" disabled={!canCheck} onClick={onCheck} className="min-w-[160px]">
            Check
          </Button>
        ) : (
          <Button
            variant={correct ? 'success' : 'danger'}
            size="lg"
            loading={submitting}
            onClick={onContinue}
            className="min-w-[160px]"
          >
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}

function LessonComplete({
  rewards,
  unitColor,
  onDone,
}: {
  rewards: LessonRewards;
  unitColor: string;
  onDone: () => void;
}) {
  const stats = [
    { label: 'Total XP', value: `+${rewards.xp}`, color: '#FFC83D' },
    { label: 'Accuracy', value: `${Math.round(rewards.accuracy * 100)}%`, color: '#3DD27E' },
    { label: 'Gems', value: `+${rewards.gems}`, color: '#3DA8FF' },
  ];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 bg-bg px-6 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
        <Mascot mood="cheer" size={150} float />
      </motion.div>
      <div>
        <h1 className="font-display text-4xl font-extrabold text-ink">Lesson complete!</h1>
        {rewards.streakIncreased && (
          <p className="mt-2 flex items-center justify-center gap-1 text-lg font-bold text-streak">
            <Flame size={20} fill="#FF8A3D" /> Streak extended — keep it up!
          </p>
        )}
        {rewards.leveledUp && <p className="mt-1 text-lg font-bold text-brand">You reached a new level! 🎉</p>}
      </div>

      <div className="flex gap-4">
        {stats.map((s) => (
          <div key={s.label} className="w-32 rounded-2xl border-2 p-0.5" style={{ borderColor: s.color }}>
            <div className="rounded-[14px] py-1 text-xs font-extrabold uppercase tracking-wide text-white" style={{ background: s.color }}>
              {s.label}
            </div>
            <div className="py-3 font-display text-3xl font-extrabold" style={{ color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <Button size="lg" className="min-w-[260px]" style={{ background: unitColor, borderColor: unitColor }} onClick={onDone}>
        Continue
      </Button>
    </div>
  );
}

function fireConfetti() {
  const colors = ['#6157FF', '#3DD27E', '#FFC83D', '#FF8A3D', '#3DA8FF'];
  const end = Date.now() + 800;
  (function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors });
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors });
}
