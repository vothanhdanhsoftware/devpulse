import { useState, type ReactElement } from 'react';
import { Check, CheckCheck, Copy, EyeOff, RotateCcw } from 'lucide-react';
import {
  Button,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Space,
  Tag,
  Text,
  toast,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import { useLocale, useTranslation } from '../../../hooks';
import { copyToClipboard } from '../../../utils';
import type { TelemetryErrorDrawerProps } from './telemetry-components.types';

export function TelemetryErrorDrawer({
  error,
  canManage,
  acting,
  onChangeStatus,
  onClose,
}: TelemetryErrorDrawerProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation('telemetry');
  const [copiedStack, setCopiedStack] = useState(false);

  const handleCopyStack = async (stack: string) => {
    const copied = await copyToClipboard(stack);
    if (copied) {
      setCopiedStack(true);
      toast.success(t('toast.copySuccess'));
      window.setTimeout(() => setCopiedStack(false), 1500);
    } else {
      toast.error(t('toast.copyFailed'));
    }
  };

  return (
    <Drawer
      title={error ? `${t('drawer.title')} — ${error.name}` : t('drawer.title')}
      open={Boolean(error)}
      onClose={onClose}
      width={660}
      extra={
        error &&
        canManage && (
          <Space size={8}>
            {error.status !== 'RESOLVED' ? (
              <Button
                type="primary"
                size="small"
                loading={acting}
                icon={<CheckCheck size={14} />}
                onClick={() => onChangeStatus(error, 'RESOLVED')}
              >
                {t('actions.resolve')}
              </Button>
            ) : (
              <Button
                size="small"
                loading={acting}
                icon={<RotateCcw size={14} />}
                onClick={() => onChangeStatus(error, 'OPEN')}
              >
                {t('actions.reopen')}
              </Button>
            )}
            {error.status === 'OPEN' && (
              <Button
                size="small"
                loading={acting}
                icon={<EyeOff size={14} />}
                onClick={() => onChangeStatus(error, 'IGNORED')}
              >
                {t('actions.ignore')}
              </Button>
            )}
          </Space>
        )
      }
    >
      {error && (
        <Space direction="vertical" size={20} className="w-full">
          <div className="rounded-xl border border-solid border-border bg-layout p-3.5">
            <Space size={6} wrap className="mb-2">
              <Tag color={TAG_COLORS.errorGroupStatus[error.status]} className="!m-0">
                {t(`errorStatus.${error.status}`)}
              </Tag>
              <Tag
                color={TAG_COLORS.environmentType[error.environmentType]}
                className="!m-0"
              >
                {error.projectName} · {error.environmentName}
              </Tag>
              <Tag color="volcano" className="!m-0 font-semibold">
                {error.occurrenceCount}×
              </Tag>
            </Space>
            <div className="text-sm font-semibold text-base">{error.name}</div>
            <Text type="danger" className="mt-1 block break-words text-xs">
              {error.message}
            </Text>
          </div>

          <Descriptions column={2} size="small" bordered>
            <DescriptionsItem label={t('drawer.endpoint')}>
              {error.method || error.route ? (
                <code className="font-mono text-xs">
                  {error.method ? `${error.method} ` : ''}
                  {error.route ?? ''}
                </code>
              ) : (
                '—'
              )}
            </DescriptionsItem>
            <DescriptionsItem label={t('drawer.httpStatus')}>
              {error.statusCode ?? '—'}
            </DescriptionsItem>
            <DescriptionsItem label={t('drawer.firstSeen')}>
              {new Date(error.firstSeenAt).toLocaleString(
                locale === 'en' ? 'en-US' : 'vi-VN',
              )}
            </DescriptionsItem>
            <DescriptionsItem label={t('drawer.lastSeen')}>
              {new Date(error.lastSeenAt).toLocaleString(
                locale === 'en' ? 'en-US' : 'vi-VN',
              )}
            </DescriptionsItem>
          </Descriptions>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Text strong className="text-sm">
                {t('drawer.stackTrace')}
              </Text>
              {error.stack && (
                <Button
                  size="small"
                  icon={
                    copiedStack ? (
                      <Check size={13} className="text-success" />
                    ) : (
                      <Copy size={13} />
                    )
                  }
                  onClick={() => void handleCopyStack(error.stack!)}
                >
                  {copiedStack ? t('actions.copiedStack') : t('actions.copyStack')}
                </Button>
              )}
            </div>
            {error.stack ? (
              <pre className="m-0 max-h-80 overflow-auto rounded-xl border border-solid border-border bg-layout p-3.5 font-mono text-xs leading-relaxed text-secondary">
                {error.stack}
              </pre>
            ) : (
              <Text type="secondary" className="text-xs">
                {t('drawer.noStack')}
              </Text>
            )}
          </div>
        </Space>
      )}
    </Drawer>
  );
}
