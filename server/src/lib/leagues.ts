// League tiers, ordered Bronze -> Diamond (Duolingo-style).
export interface League {
  name: string;
  color: string;
  icon: string;
}

export const LEAGUES: League[] = [
  { name: 'Bronze', color: '#CD7F32', icon: '🥉' },
  { name: 'Silver', color: '#9FB0C3', icon: '🥈' },
  { name: 'Gold', color: '#FFC83D', icon: '🥇' },
  { name: 'Sapphire', color: '#3DA8FF', icon: '💎' },
  { name: 'Ruby', color: '#FF4D6D', icon: '❤️‍🔥' },
  { name: 'Emerald', color: '#3DD27E', icon: '🟢' },
  { name: 'Amethyst', color: '#A855F7', icon: '🔮' },
  { name: 'Pearl', color: '#E8D5C4', icon: '🪩' },
  { name: 'Obsidian', color: '#2B2D42', icon: '⬛' },
  { name: 'Diamond', color: '#6157FF', icon: '💠' },
];

export function leagueAt(tier: number): League {
  return LEAGUES[Math.max(0, Math.min(tier, LEAGUES.length - 1))];
}
