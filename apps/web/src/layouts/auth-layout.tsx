import { Activity } from 'lucide-react';
import { LanguageSwitcher } from '../components/language-switcher';
import { Card, Text, Title } from '../components/ui';
import type { AuthLayoutProps } from './auth-layout.types';

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-auth-from to-auth-to p-6">
      <div className="absolute right-6 top-5">
        <LanguageSwitcher />
      </div>

      <div className="mb-6 flex items-center gap-2.5 text-inverse">
        <Activity size={28} className="text-brand-accent" />
        <span className="text-2xl font-bold tracking-tight">DevPulse</span>
      </div>

      <Card className="w-full max-w-[420px] rounded-xl shadow-auth">
        <div className="mb-6">
          <Title level={3} className="!m-0">
            {title}
          </Title>
          <Text type="secondary">{subtitle}</Text>
        </div>

        {children}
      </Card>
    </div>
  );
}
