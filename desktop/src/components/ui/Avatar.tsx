const ANIMALS: Record<string, string> = {
  fox: '🦊', owl: '🦉', bear: '🐻', cat: '🐱', panda: '🐼',
  deer: '🦌', rabbit: '🐰', wolf: '🐺', koala: '🐨', tiger: '🐯',
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return Math.abs(h);
}

export function Avatar({ name, seed = 'fox', size = 44 }: { name: string; seed?: string; size?: number }) {
  const h = hash(name + seed);
  const hue1 = h % 360;
  const hue2 = (hue1 + 40) % 360;
  const emoji = ANIMALS[seed];
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white shadow-inner"
      style={{
        width: size,
        height: size,
        fontSize: emoji ? size * 0.5 : size * 0.42,
        background: `linear-gradient(135deg, hsl(${hue1} 75% 58%), hsl(${hue2} 80% 48%))`,
      }}
      title={name}
    >
      {emoji ?? name.charAt(0).toUpperCase()}
    </div>
  );
}
