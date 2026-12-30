import type { ReactNode } from 'react';

export type SummaryCardTone = 'primary' | 'success' | 'warning' | 'error' | 'info';

export interface SummaryCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: SummaryCardTone;
}
