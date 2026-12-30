import { Building2, CalendarDays, Github, Mail } from 'lucide-react';
import { Avatar, Tag } from '../../../components/ui';
import { useLocale, useTranslation } from '../../../hooks';
import type { ProfileCoverCardProps } from './profile-components.types';

export function ProfileCoverCard({ user, workspaceCount }: ProfileCoverCardProps) {
  const { t } = useTranslation('auth');
  const { locale } = useLocale();

  const initial = user.fullName.trim().charAt(0).toUpperCase() || '?';
  const joinedLabel = user.createdAt
    ? new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(new Date(user.createdAt))
    : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-solid border-border bg-surface shadow-sm">
      {/* Cover Banner */}
      <div className="relative h-32 bg-gradient-to-r from-auth-from via-auth-to to-primary sm:h-40">
        <div className="absolute inset-0 bg-gradient-to-t from-auth-from/50 to-transparent" />
      </div>

      {/* Avatar & Identity Row */}
      <div className="relative px-6 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
            <div className="-mt-12 inline-flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-solid border-surface bg-primary shadow-md sm:-mt-14">
              <Avatar
                size={88}
                src={user.avatarUrl ?? undefined}
                className="!bg-primary text-3xl font-bold"
              >
                {initial}
              </Avatar>
            </div>

            <div className="pt-1 sm:pt-3">
              <h2 className="m-0 text-xl font-bold tracking-tight text-base sm:text-2xl">
                {user.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={14} className="text-muted" />
                  {user.email}
                </span>
                {joinedLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-muted" />
                    {t('profile.joinedAt', { date: joinedLabel })}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} className="text-muted" />
                  {t('profile.workspacesCount', { count: workspaceCount })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:pb-1">
            {user.hasGithub && (
              <Tag
                color="geekblue"
                className="!m-0 inline-flex items-center gap-1.5 px-2.5 py-1"
              >
                <Github size={13} />
                {t('profile.badges.githubConnected')}
              </Tag>
            )}
            <Tag
              color="blue"
              className="!m-0 inline-flex items-center gap-1.5 px-2.5 py-1"
            >
              <Mail size={13} />
              {t('profile.badges.emailAccount')}
            </Tag>
          </div>
        </div>
      </div>
    </div>
  );
}
