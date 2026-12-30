import { ArrowRight, Building2 } from 'lucide-react';
import { Button, Card, Tag, Text } from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useTranslation } from '../../../hooks';
import type { ProfileWorkspacesCardProps } from './profile-components.types';

export function ProfileWorkspacesCard({
  workspaces,
  currentWorkspaceId,
  onSelectWorkspace,
}: ProfileWorkspacesCardProps) {
  const { t } = useTranslation('auth');

  return (
    <Card
      className="!rounded-xl border border-solid border-border"
      title={
        <div>
          <div className="text-base font-semibold text-base">
            {t('profile.workspaces.title')}
          </div>
          <Text type="secondary" className="text-xs font-normal">
            {t('profile.workspaces.subtitle')}
          </Text>
        </div>
      }
    >
      <div className="divide-y divide-border">
        {workspaces.map((ws) => {
          const isCurrent = ws.id === currentWorkspaceId;
          return (
            <div
              key={ws.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Building2 size={16} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-base">{ws.name}</span>
                    <Tag color={TAG_COLORS.role[ws.role]} className="!m-0">
                      {ws.role}
                    </Tag>
                  </div>
                  <div className="font-mono text-xs text-muted">{ws.slug}</div>
                </div>
              </div>

              {isCurrent ? (
                <Tag color="success" className="!m-0">
                  {t('profile.workspaces.current')}
                </Tag>
              ) : (
                <Button
                  size="small"
                  icon={<ArrowRight size={13} />}
                  onClick={() => onSelectWorkspace(ws.id)}
                >
                  {t('profile.workspaces.switchButton')}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
