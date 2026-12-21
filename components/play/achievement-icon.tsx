import {
  BookOpen,
  Brush,
  Compass,
  Copy,
  Crown,
  FileText,
  Flame,
  Gamepad2,
  Hand,
  Keyboard,
  LayoutGrid,
  Layers,
  Mail,
  Map,
  Moon,
  MoonStar,
  Palette,
  PawPrint,
  PenLine,
  Plane,
  ScrollText,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { AchievementIcon as IconName } from "@/lib/shared/achievements";

const icons: Record<IconName, LucideIcon> = {
  hand: Hand,
  layers: Layers,
  copy: Copy,
  mail: Mail,
  file: FileText,
  moon: Moon,
  owl: MoonStar,
  compass: Compass,
  book: BookOpen,
  grid: LayoutGrid,
  keyboard: Keyboard,
  zap: Zap,
  flame: Flame,
  trophy: Trophy,
  brush: Brush,
  palette: Palette,
  pen: PenLine,
  paw: PawPrint,
  scroll: ScrollText,
  map: Map,
  gamepad: Gamepad2,
  plane: Plane,
  crown: Crown,
};

export function AchievementIcon({ name, size = 20 }: { name: IconName; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
