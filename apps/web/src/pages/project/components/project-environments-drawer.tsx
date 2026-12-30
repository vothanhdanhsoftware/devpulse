import { useEffect, useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, Plus, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { EnvironmentItem, EnvironmentType } from '@devpulse/shared-types';
import {
  createEnvironmentSchema,
  type CreateEnvironmentInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import {
  Button,
  Card,
  Drawer,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Form,
  FormField,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Text,
  Tooltip,
  toast,
  type TableColumnsType,
} from '../../../components/ui';
import { TAG_COLORS } from '../../../configs';
import {
  useCreateEnvironmentMutation,
  useLocale,
  useProjectDetailQuery,
  useTranslation,
} from '../../../hooks';
import { copyToClipboard } from '../../../utils';
import type { ProjectEnvironmentsDrawerProps } from './project-components.types';

const ENVIRONMENT_TYPE_OPTIONS: Array<{
  value: EnvironmentType;
  label: EnvironmentType;
}> = [
  { value: 'DEVELOPMENT', label: 'DEVELOPMENT' },
  { value: 'STAGING', label: 'STAGING' },
  { value: 'PRODUCTION', label: 'PRODUCTION' },
];

export function ProjectEnvironmentsDrawer({
  project,
  workspaceId,
  canEdit,
  onClose,
}: ProjectEnvironmentsDrawerProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation(['project', 'common']);
  const projectDetailQuery = useProjectDetailQuery(workspaceId, project?.id);
  const createEnvMutation = useCreateEnvironmentMutation(workspaceId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const envForm = useForm<CreateEnvironmentInput>({
    resolver: zodResolver(createEnvironmentSchema),
    defaultValues: { name: '', type: 'DEVELOPMENT' },
  });

  useEffect(() => {
    setShowAddForm(false);
    setCopiedSlug(null);
    envForm.reset({ name: '', type: 'DEVELOPMENT' });
  }, [project?.id, envForm]);

  const handleCopySlug = async (slug: string) => {
    const copied = await copyToClipboard(slug);
    if (copied) {
      setCopiedSlug(slug);
      toast.success(t('toast.copySuccess', { value: slug }));
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 1500);
    } else {
      toast.error(t('toast.copyFailed'));
    }
  };

  const onCreateEnvSubmit = envForm.handleSubmit(async (values) => {
    if (!project) return;
    try {
      const created = await createEnvMutation.mutateAsync({
        projectId: project.id,
        payload: values,
      });
      toast.success(t('toast.envCreateSuccess', { name: created.name }));
      envForm.reset({ name: '', type: 'DEVELOPMENT' });
      setShowAddForm(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.envCreateFailed')));
    }
  });

  const environments = projectDetailQuery.data?.environments ?? [];

  const envColumns: TableColumnsType<EnvironmentItem> = [
    {
      title: t('environments.nameLabel'),
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <span className="font-medium text-base">{name}</span>,
    },
    {
      title: t('columns.slug'),
      dataIndex: 'slug',
      key: 'slug',
      render: (slug: string) => {
        const isCopied = copiedSlug === slug;
        return (
          <div className="inline-flex items-center gap-1">
            <code className="rounded bg-layout px-1.5 py-0.5 font-mono text-xs text-secondary">
              {slug}
            </code>
            <Tooltip title={isCopied ? t('actions.copiedSlug') : t('actions.copySlug')}>
              <Button
                type="text"
                size="small"
                aria-label={t('actions.copySlug')}
                icon={
                  isCopied ? (
                    <Check size={12} className="text-success" />
                  ) : (
                    <Copy size={12} className="text-muted" />
                  )
                }
                onClick={() => void handleCopySlug(slug)}
              />
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: t('environments.typeLabel'),
      dataIndex: 'type',
      key: 'type',
      width: 130,
      render: (type: EnvironmentType) => (
        <Tag color={TAG_COLORS.environmentType[type]} className="!m-0">
          {type}
        </Tag>
      ),
    },
    {
      title: t('environments.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 110,
      render: (iso: string) => (
        <span className="whitespace-nowrap text-xs text-secondary">
          {new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'vi-VN')}
        </span>
      ),
    },
  ];

  return (
    <Drawer
      title={t('environments.drawerTitle', { name: project?.name ?? '' })}
      open={Boolean(project)}
      onClose={() => {
        envForm.reset({ name: '', type: 'DEVELOPMENT' });
        setShowAddForm(false);
        onClose();
      }}
      width={560}
    >
      <Space direction="vertical" size={16} className="w-full">
        {project && (
          <div className="rounded-xl border border-solid border-border bg-layout p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5">
                <Text type="secondary" className="text-xs">
                  {t('columns.slug')}:
                </Text>
                <code className="rounded bg-surface px-2 py-0.5 font-mono text-xs text-secondary">
                  {project.slug}
                </code>
                <Tooltip
                  title={
                    copiedSlug === project.slug
                      ? t('actions.copiedSlug')
                      : t('actions.copySlug')
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    aria-label={t('actions.copySlug')}
                    icon={
                      copiedSlug === project.slug ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <Copy size={12} className="text-muted" />
                      )
                    }
                    onClick={() => void handleCopySlug(project.slug)}
                  />
                </Tooltip>
              </div>
              <Tag color={TAG_COLORS.environment} className="!m-0">
                {environments.length} {t('columns.environments').toLowerCase()}
              </Tag>
            </div>
            {project.description && (
              <Text type="secondary" className="mt-2 block text-xs">
                {project.description}
              </Text>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <Text strong className="text-sm">
            {t('environments.listTitle', { count: environments.length })}
          </Text>
          {canEdit && (
            <Button
              size="small"
              type={showAddForm ? 'default' : 'primary'}
              icon={showAddForm ? <X size={14} /> : <Plus size={14} />}
              onClick={() => {
                if (showAddForm) {
                  envForm.reset({ name: '', type: 'DEVELOPMENT' });
                }
                setShowAddForm((prev) => !prev);
              }}
            >
              {showAddForm ? t('common:actions.cancel') : t('environments.addButton')}
            </Button>
          )}
        </div>

        {canEdit && showAddForm && (
          <Card
            size="small"
            title={t('environments.addFormTitle')}
            className="!rounded-xl border border-solid border-border"
          >
            <Form layout="vertical" onSubmitCapture={(e) => void onCreateEnvSubmit(e)}>
              <FormField
                control={envForm.control}
                name="name"
                label={t('environments.nameLabel')}
                render={(field) => (
                  <Input {...field} placeholder={t('environments.namePlaceholder')} />
                )}
              />
              <FormField
                control={envForm.control}
                name="type"
                label={t('environments.typeLabel')}
                render={(field) => (
                  <Select<EnvironmentType>
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={ENVIRONMENT_TYPE_OPTIONS}
                  />
                )}
              />
              <div className="flex justify-end gap-2">
                <Button
                  onClick={() => {
                    envForm.reset({ name: '', type: 'DEVELOPMENT' });
                    setShowAddForm(false);
                  }}
                >
                  {t('common:actions.cancel')}
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<Plus size={14} />}
                  loading={createEnvMutation.isPending}
                >
                  {t('environments.addButton')}
                </Button>
              </div>
            </Form>
          </Card>
        )}

        <Table<EnvironmentItem>
          rowKey="id"
          columns={envColumns}
          dataSource={environments}
          loading={projectDetailQuery.isLoading}
          pagination={false}
          size="small"
          scroll={{ x: 460 }}
          locale={{
            emptyText: (
              <Empty image={EMPTY_IMAGE_SIMPLE} description={t('environments.empty')} />
            ),
          }}
        />
      </Space>
    </Drawer>
  );
}
