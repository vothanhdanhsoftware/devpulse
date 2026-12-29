import type { ReactElement } from 'react';
import { Card } from './ui';
import type { SummaryCardProps, SummaryCardTone } from './summary-card.types';

const TONE_CLASSES: Record<SummaryCardTone, string> = {
  primary: 'bg-layout text-primary',
  success: 'bg-layout text-success',
  warning: 'bg-layout text-warning',
  error: 'bg-layout text-error',
  info: 'bg-layout text-info',
};

export function SummaryCard({
  label,
  value,
  icon,
  tone = 'primary',
}: SummaryCardProps): ReactElement {
  return (
    <Card className="h-full !rounded-xl border border-solid border-border transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold uppercase tracking-wide text-subtle">
            {label}
          </div>
          <div className="mt-1.5 text-2xl font-bold leading-tight text-base">{value}</div>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_CLASSES[tone]}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
