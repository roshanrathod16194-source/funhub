import {
  Plane,
  UtensilsCrossed,
  Shirt,
  Trophy,
  Music,
  Palette,
  Cpu,
  Leaf,
  Dumbbell,
  Gamepad2,
  Camera,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export type Category = {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
};

export const CATEGORIES: Category[] = [
  { key: 'travel', label: 'Travel', icon: Plane, color: 'from-sky-400 to-blue-500' },
  { key: 'food', label: 'Food', icon: UtensilsCrossed, color: 'from-amber-400 to-orange-500' },
  { key: 'fashion', label: 'Fashion', icon: Shirt, color: 'from-pink-400 to-rose-500' },
  { key: 'sports', label: 'Sports', icon: Trophy, color: 'from-emerald-400 to-teal-500' },
  { key: 'music', label: 'Music', icon: Music, color: 'from-violet-400 to-purple-500' },
  { key: 'art', label: 'Art', icon: Palette, color: 'from-fuchsia-400 to-pink-500' },
  { key: 'tech', label: 'Tech', icon: Cpu, color: 'from-slate-400 to-slate-600' },
  { key: 'nature', label: 'Nature', icon: Leaf, color: 'from-lime-400 to-green-500' },
  { key: 'fitness', label: 'Fitness', icon: Dumbbell, color: 'from-cyan-400 to-sky-500' },
  { key: 'gaming', label: 'Gaming', icon: Gamepad2, color: 'from-indigo-400 to-violet-500' },
  { key: 'photography', label: 'Photography', icon: Camera, color: 'from-stone-400 to-stone-600' },
  { key: 'lifestyle', label: 'Lifestyle', icon: Sparkles, color: 'from-brand-400 to-amber-400' },
];

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);

export function categoryLabel(key: string | null | undefined): string {
  if (!key) return 'Lifestyle';
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export function categoryIcon(key: string | null | undefined): LucideIcon {
  return CATEGORIES.find((c) => c.key === key)?.icon ?? Sparkles;
}
