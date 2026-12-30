import { useMemo, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Bell, CheckCircle2, Clock } from 'lucide-react';
import { formatDurationSeconds } from '@devpulse/shared-utils';
import { ROUTES, TAG_COLORS } from '../configs';
import { useAuth, useIncidentsQuery, useLocale, useTranslation } from '../hooks';
import { Badge, Button, Empty, EMPTY_IMAGE_SIMPLE, Popover, Tag, Text } from './ui';

const MAX_POPOVER_ITEMS = 6;

export function NotificationBell(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { locale } = useLocale();
  const { t } = useTranslation(['layout', 'incident']);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const incidentsQuery = useIncidentsQuery(currentWorkspace?.id);
  const incidents = useMemo(() => incidentsQuery.data ?? [], [incidentsQuery.data]);

  const activeCount = useMemo(
    () =>
      incidents.filter((item) => item.status === 'OPEN' || item.status === 'ACKNOWLEDGED')
        .length,
    [incidents],
  );

  const displayItems = useMemo(() => {
    const active = incidents.filter((item) => item.status !== 'RESOLVED');
    const resolved = incidents.filter((item) => item.status === 'RESOLVED');
    return [...active, ...resolved].slice(0, MAX_POPOVER_ITEMS);
  }, [incidents]);

  const handleGoToIncidents = () => {
    setOpen(false);
    navigate(ROUTES.INCIDENTS);
  };

  const content = (
    <div className="w-80">
      <div className="mb-2 flex items-center justify-between gap-2 border-0 border-b border-solid border-border pb-2">
        <span className="text-sm font-semibold text-base">
          {t('header.notifications')}
        </span>
        {activeCount > 0 && (
          <Tag color="error" className="!m-0 rounded-full text-[11px]">
            {t('header.activeCount', { count: activeCount })}
          </Tag>
        )}
      </div>

      {displayItems.length === 0 ? (
        <div className="py-3">
          <Empty image={EMPTY_IMAGE_SIMPLE} description={t('header.noNotifications')} />
        </div>
      ) : (
        <>
          <div className="max-h-80 space-y-1 overflow-y-auto pr-0.5">
            {displayItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={handleGoToIncidents}
                className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border-0 bg-transparent p-2 text-left transition-colors hover:bg-layout"
              >
                <div className="mt-0.5 shrink-0">
                  {item.status === 'OPEN' ? (
                    <AlertTriangle size={15} className="text-error" />
                  ) : item.status === 'ACKNOWLEDGED' ? (
                    <Clock size={15} className="text-warning" />
                  ) : (
                    <CheckCircle2 size={15} className="text-success" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-base">
                      {item.title}
                    </span>
                    <Tag
                      color={TAG_COLORS.incidentStatus[item.status]}
                      className="!m-0 shrink-0 text-[10px]"
                    >
                      {t(`incident:status.${item.status}`)}
                    </Tag>
                  </div>
                  <Text type="secondary" className="mt-0.5 block truncate text-[11px]">
                    {item.projectName} · {item.environmentName}
                  </Text>
                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-subtle">
                    <span>
                      {new Date(item.startedAt).toLocaleTimeString(
                        locale === 'en' ? 'en-US' : 'vi-VN',
                        { hour: '2-digit', minute: '2-digit' },
                      )}
                    </span>
                    <span className="font-mono">
                      {formatDurationSeconds(item.durationSeconds)}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-2 border-0 border-t border-solid border-border pt-2">
            <Button
              type="link"
              size="small"
              block
              onClick={handleGoToIncidents}
              className="!flex !items-center !justify-center gap-1"
            >
              <span>{t('header.viewAllIncidents')}</span>
              <ArrowRight size={13} />
            </Button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
    >
      <Button
        type="text"
        aria-label={t('header.notifications')}
        title={t('header.notifications')}
        icon={
          <Badge count={activeCount} overflowCount={99} size="small">
            <Bell size={18} className="text-secondary" />
          </Badge>
        }
      />
    </Popover>
  );
}
