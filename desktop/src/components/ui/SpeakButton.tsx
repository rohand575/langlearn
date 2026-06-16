import { Volume2, Turtle } from 'lucide-react';
import { speakGerman } from '../../lib/tts';
import { cn } from '../../lib/cn';

export function SpeakButton({
  text,
  size = 'lg',
  slow,
}: {
  text: string;
  size?: 'sm' | 'lg';
  slow?: boolean;
}) {
  const big = size === 'lg';
  return (
    <button
      onClick={() => speakGerman(text, { slow })}
      className={cn(
        'btn-3d shrink-0 text-white',
        slow ? 'bg-info border-info-dark' : 'bg-brand border-brand-dark',
        big ? 'h-16 w-16 rounded-2xl' : 'h-10 w-10 rounded-xl'
      )}
      title={slow ? 'Play slowly' : 'Play audio'}
    >
      {slow ? <Turtle size={big ? 28 : 18} /> : <Volume2 size={big ? 30 : 20} fill="currentColor" />}
    </button>
  );
}
