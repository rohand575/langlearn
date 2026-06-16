import { motion } from 'framer-motion';

export type Mood = 'happy' | 'cheer' | 'sad' | 'think' | 'sleep' | 'neutral';

interface Props {
  mood?: Mood;
  size?: number;
  float?: boolean;
  className?: string;
}

const ORANGE = '#FF8A3D';
const ORANGE_DARK = '#F2731F';
const CREAM = '#FFF3E8';
const INK = '#2B2D42';

/** Felix the Fox — Fuchs's mascot, drawn as an inline SVG with mood variants. */
export function Mascot({ mood = 'happy', size = 120, float, className }: Props) {
  const Wrap: any = float ? motion.div : 'div';
  const floatProps = float
    ? { animate: { y: [0, -8, 0] }, transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }
    : {};

  return (
    <Wrap className={className} style={{ width: size, height: size }} {...floatProps}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
        {/* Ears */}
        <path d="M20 46 L30 14 L52 36 Z" fill={ORANGE} />
        <path d="M100 46 L90 14 L68 36 Z" fill={ORANGE} />
        <path d="M28 38 L33 20 L44 34 Z" fill={CREAM} />
        <path d="M92 38 L87 20 L76 34 Z" fill={CREAM} />

        {/* Head */}
        <path
          d="M60 24 C84 24 98 40 98 60 C98 82 82 98 60 98 C38 98 22 82 22 60 C22 40 36 24 60 24 Z"
          fill={ORANGE}
        />
        {/* Cheek/muzzle patch */}
        <path
          d="M60 52 C76 52 86 64 86 76 C86 89 74 100 60 100 C46 100 34 89 34 76 C34 64 44 52 60 52 Z"
          fill={CREAM}
        />

        {/* Eyes */}
        {mood === 'sleep' || mood === 'cheer' ? (
          <>
            <path d="M40 56 q7 -8 14 0" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M66 56 q7 -8 14 0" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        ) : mood === 'sad' ? (
          <>
            <circle cx="47" cy="56" r="5.5" fill={INK} />
            <circle cx="73" cy="56" r="5.5" fill={INK} />
            <path d="M40 47 q7 3 13 1" stroke={ORANGE_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M67 48 q7 -2 13 -1" stroke={ORANGE_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="47" cy="55" r="6.5" fill={INK} />
            <circle cx="73" cy="55" r="6.5" fill={INK} />
            <circle cx="49" cy="53" r="2" fill="#fff" />
            <circle cx="75" cy="53" r="2" fill="#fff" />
            {mood === 'think' && (
              <path d="M40 45 q7 -3 13 0" stroke={ORANGE_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
            )}
          </>
        )}

        {/* Nose */}
        <path d="M60 66 m-6 0 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0" fill={INK} />
        <path d="M60 71 v5" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />

        {/* Mouth */}
        {mood === 'cheer' ? (
          <path d="M50 76 q10 14 20 0" stroke={INK} strokeWidth="3" fill={INK} strokeLinecap="round" />
        ) : mood === 'sad' ? (
          <path d="M52 84 q8 -8 16 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === 'sleep' ? (
          <path d="M54 80 h12" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M52 78 q8 8 16 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        )}

        {mood === 'sleep' && (
          <text x="92" y="34" fontSize="14" fill={INK} fontWeight="bold" opacity="0.7">
            z
          </text>
        )}
      </svg>
    </Wrap>
  );
}
