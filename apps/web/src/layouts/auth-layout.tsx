import { Card, Typography } from 'antd';
import { Activity } from 'lucide-react';
import { LanguageSwitcher } from '../components/language-switcher';
import type { AuthLayoutProps } from './auth-layout.types';

const { Title, Text } = Typography;

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        position: 'relative',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      }}
    >
      <div style={{ position: 'absolute', top: 20, right: 24 }}>
        <LanguageSwitcher />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 24,
          color: '#fff',
        }}
      >
        <Activity size={28} color="#60a5fa" />
        <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>
          DevPulse
        </span>
      </div>

      <Card
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 12,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>
            {title}
          </Title>
          <Text type="secondary">{subtitle}</Text>
        </div>

        {children}
      </Card>
    </div>
  );
}
