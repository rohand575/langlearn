import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Gem, Heart, Snowflake, Shirt, Rocket, Wrench } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useApp } from '../store/app';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const HEART_COST = 350;
const FREEZE_COST = 200;

export function Shop() {
  const user = useApp((s) => s.user)!;
  const setUser = useApp((s) => s.setUser);

  const [busy, setBusy] = useState<null | 'hearts' | 'freeze'>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function flashError(message: string) {
    setError(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setError(null), 4000);
  }

  async function purchase(kind: 'hearts' | 'freeze') {
    setError(null);
    setBusy(kind);
    try {
      const { user: next } = kind === 'hearts' ? await api.refillHearts() : await api.buyFreeze();
      setUser(next);
    } catch (err) {
      flashError(err instanceof ApiError ? err.message : 'Purchase failed. Try again.');
    } finally {
      setBusy(null);
    }
  }

  const heartsFull = user.hearts >= user.maxHearts;
  const heartLabel = heartsFull ? 'Hearts full' : user.gems < HEART_COST ? 'Not enough gems' : 'Buy';
  const freezeMax = user.freezeCount >= 2;
  const freezeLabel = freezeMax ? 'Maxed out' : user.gems < FREEZE_COST ? 'Not enough gems' : 'Buy';

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold text-ink">Shop</h1>
        <span className="flex items-center gap-1.5 rounded-full bg-info/15 px-3.5 py-1.5 font-display text-sm font-extrabold text-info">
          <Gem size={16} /> {user.gems.toLocaleString()}
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-bold text-danger">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <ShopItem
          icon={<Heart size={26} />}
          color="#FF4D6D"
          title="Heart Refill"
          description={`Restore all your hearts (${user.hearts}/${user.maxHearts}).`}
          cost={HEART_COST}
        >
          <Button
            variant="danger"
            onClick={() => purchase('hearts')}
            loading={busy === 'hearts'}
            disabled={heartsFull || user.gems < HEART_COST}
            className="min-w-[150px]"
          >
            {heartLabel}
          </Button>
        </ShopItem>

        <ShopItem
          icon={<Snowflake size={26} />}
          color="#3DA8FF"
          title="Streak Freeze"
          description={`Protects your streak for one missed day. Owned ${user.freezeCount}/2.`}
          cost={FREEZE_COST}
        >
          <Button
            variant="primary"
            onClick={() => purchase('freeze')}
            loading={busy === 'freeze'}
            disabled={freezeMax || user.gems < FREEZE_COST}
            className="min-w-[150px]"
          >
            {freezeLabel}
          </Button>
        </ShopItem>

        <ComingSoon icon={<Shirt size={26} />} color="#A855F7" title="Fox outfits" description="Dress up Felix with seasonal looks." />
        <ComingSoon icon={<Rocket size={26} />} color="#FFC83D" title="XP Boost" description="Earn double XP for 15 minutes." />
        <ComingSoon icon={<Wrench size={26} />} color="#3DD27E" title="Streak Repair" description="Bring back a streak you just lost." />
      </div>
    </div>
  );
}

function ShopItem({
  icon,
  color,
  title,
  description,
  cost,
  children,
}: {
  icon: ReactNode;
  color: string;
  title: string;
  description: string;
  cost: number;
  children: ReactNode;
}) {
  return (
    <Card className="flex items-center gap-4">
      <span
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
        style={{ background: `${color}1f`, color }}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display font-extrabold text-ink">{title}</h3>
        <p className="text-sm leading-snug text-muted">{description}</p>
        <span className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold text-info">
          <Gem size={14} /> {cost}
        </span>
      </div>
      <div className="shrink-0">{children}</div>
    </Card>
  );
}

function ComingSoon({
  icon,
  color,
  title,
  description,
}: {
  icon: ReactNode;
  color: string;
  title: string;
  description: string;
}) {
  return (
    <Card className="flex items-center gap-4 opacity-60">
      <span
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl grayscale"
        style={{ background: `${color}1f`, color }}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display font-extrabold text-ink">{title}</h3>
        <p className="text-sm leading-snug text-muted">{description}</p>
      </div>
      <span className="shrink-0 rounded-full bg-surface2 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-subtle">
        Coming soon
      </span>
    </Card>
  );
}
