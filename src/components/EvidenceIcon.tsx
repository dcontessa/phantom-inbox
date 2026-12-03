import { Bookmark, FileText, History, Link2, Phone, User, type LucideIcon } from 'lucide-react';
import type { EvidenceIcon as IconName } from '../data/scenarios';

const ICONS: Record<IconName, LucideIcon> = {
  user: User,
  file: FileText,
  phone: Phone,
  link: Link2,
  history: History,
  bookmark: Bookmark,
};

export function EvidenceIcon({ name, size = 24 }: { name: IconName; size?: number }) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" size={size} strokeWidth={1.6} />;
}
