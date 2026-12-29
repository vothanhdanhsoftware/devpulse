import { useEffect, useState, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  MONITOR_DEFAULTS,
  MONITOR_HTTP_METHODS,
  MONITOR_INTERVAL_PRESETS,
} from '@devpulse/shared-constants';
import type { HttpMethod } from '@devpulse/shared-types';
import {
  createMonitorSchema,
  type CreateMonitorInput,
} from '@devpulse/shared-validation';
import { extractApiErrorMessage } from '../../../apis';
import {
  Col,
  Form,
  FormField,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  toast,
} from '../../../components/ui';
import {
  useCreateMonitorMutation,
  useProjectDetailQuery,
  useTranslation,
  useUpdateMonitorMutation,
} from '../../../hooks';
import type { MonitorModalProps } from './monitor-components.types';

const METHOD_OPTIONS: Array<{ value: HttpMethod; label: HttpMethod }> =
  MONITOR_HTTP_METHODS.map((method) => ({ value: method, label: method }));

export function MonitorModal({
  open,
  mode,
  initialMonitor,
  workspaceId,
  projects,
  onClose,
}: MonitorModalProps): ReactElement {
  const { t } = useTranslation(['monitor', 'common']);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(
    undefined,
  );

  const createMutation = useCreateMonitorMutation(workspaceId);
  const updateMutation = useUpdateMonitorMutation(workspaceId);
  const projectDetailQuery = useProjectDetailQuery(workspaceId, selectedProjectId);

  const form = useForm<CreateMonitorInput>({
    resolver: zodResolver(createMonitorSchema),
    defaultValues: {
      name: '',
      environmentId: '',
      url: '',
      method: 'GET',
      intervalSeconds: MONITOR_DEFAULTS.DEFAULT_INTERVAL_SECONDS,
      timeoutMs: MONITOR_DEFAULTS.DEFAULT_TIMEOUT_MS,
      expectedStatus: MONITOR_DEFAULTS.DEFAULT_EXPECTED_STATUS,
      failureThreshold: MONITOR_DEFAULTS.DEFAULT_FAILURE_THRESHOLD,
    },
  });

  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && initialMonitor) {
      setSelectedProjectId(initialMonitor.projectId);
      form.reset({
        name: initialMonitor.name,
        environmentId: initialMonitor.environmentId,
        url: initialMonitor.url,
        method: initialMonitor.method,
        intervalSeconds: initialMonitor.intervalSeconds,
        timeoutMs: initialMonitor.timeoutMs,
        expectedStatus: initialMonitor.expectedStatus,
        failureThreshold: initialMonitor.failureThreshold,
      });
    } else {
      const defaultProjectId = projects[0]?.id;
      setSelectedProjectId(defaultProjectId);
      form.reset({
        name: '',
        environmentId: '',
        url: '',
        method: 'GET',
        intervalSeconds: MONITOR_DEFAULTS.DEFAULT_INTERVAL_SECONDS,
        timeoutMs: MONITOR_DEFAULTS.DEFAULT_TIMEOUT_MS,
        expectedStatus: MONITOR_DEFAULTS.DEFAULT_EXPECTED_STATUS,
        failureThreshold: MONITOR_DEFAULTS.DEFAULT_FAILURE_THRESHOLD,
      });
    }
  }, [open, mode, initialMonitor, projects, form]);

  const environments = projectDetailQuery.data?.environments ?? [];

  useEffect(() => {
    if (
      open &&
      mode === 'create' &&
      environments.length > 0 &&
      !form.getValues('environmentId')
    ) {
      form.setValue('environmentId', environments[0].id);
    }
  }, [open, mode, environments, form]);

  const intervalOptions = MONITOR_INTERVAL_PRESETS.map((seconds) => ({
    value: seconds,
    label: t(`intervals.${seconds}`),
  }));

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(values);
        toast.success(t('toast.createSuccess', { name: created.name }));
      } else if (initialMonitor) {
        await updateMutation.mutateAsync({
          monitorId: initialMonitor.id,
          payload: {
            name: values.name,
            url: values.url,
            method: values.method,
            intervalSeconds: values.intervalSeconds,
            timeoutMs: values.timeoutMs,
            expectedStatus: values.expectedStatus,
            failureThreshold: values.failureThreshold,
          },
        });
        toast.success(t('toast.updateSuccess'));
      }
      onClose();
    } catch (error) {
      const fallback =
        mode === 'create' ? t('toast.createFailed') : t('toast.updateFailed');
      toast.error(extractApiErrorMessage(error, fallback));
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      title={mode === 'create' ? t('modal.createTitle') : t('modal.editTitle')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={isPending}
      okText={mode === 'create' ? t('createButton') : t('common:actions.save')}
      okButtonProps={mode === 'create' ? { icon: <Plus size={14} /> } : undefined}
      cancelText={t('common:actions.cancel')}
      width={600}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('modal.nameLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('modal.namePlaceholder')} />
          )}
        />

        {mode === 'create' && (
          <Row gutter={[12, 0]}>
            <Col xs={24} sm={12}>
              <div className="mb-6">
                <label className="mb-2 block text-sm text-base">
                  {t('modal.projectLabel')}
                </label>
                <Select<string | undefined>
                  value={selectedProjectId}
                  placeholder={t('modal.projectPlaceholder')}
                  className="w-full"
                  options={projects.map((p) => ({ value: p.id, label: p.name }))}
                  onChange={(projectId) => {
                    setSelectedProjectId(projectId);
                    form.setValue('environmentId', '');
                  }}
                />
              </div>
            </Col>
            <Col xs={24} sm={12}>
              <FormField
                control={form.control}
                name="environmentId"
                label={t('modal.environmentLabel')}
                render={(field) => (
                  <Select<string>
                    value={field.value || undefined}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    loading={projectDetailQuery.isLoading}
                    disabled={!selectedProjectId}
                    placeholder={t('modal.environmentPlaceholder')}
                    className="w-full"
                    options={environments.map((env) => ({
                      value: env.id,
                      label: `${env.name} (${env.type})`,
                    }))}
                  />
                )}
              />
            </Col>
          </Row>
        )}

        <Row gutter={[12, 0]}>
          <Col xs={24} sm={7}>
            <FormField
              control={form.control}
              name="method"
              label={t('modal.methodLabel')}
              render={(field) => (
                <Select<HttpMethod>
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={METHOD_OPTIONS}
                  className="w-full"
                />
              )}
            />
          </Col>
          <Col xs={24} sm={17}>
            <FormField
              control={form.control}
              name="url"
              label={t('modal.urlLabel')}
              render={(field) => (
                <Input {...field} placeholder={t('modal.urlPlaceholder')} />
              )}
            />
          </Col>
        </Row>

        <Row gutter={[12, 0]}>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="intervalSeconds"
              label={t('modal.intervalLabel')}
              render={(field) => (
                <Select<number>
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={intervalOptions}
                  className="w-full"
                />
              )}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="timeoutMs"
              label={t('modal.timeoutLabel')}
              render={(field) => (
                <InputNumber
                  value={field.value}
                  onChange={(val) =>
                    field.onChange(
                      typeof val === 'number' ? val : MONITOR_DEFAULTS.DEFAULT_TIMEOUT_MS,
                    )
                  }
                  onBlur={field.onBlur}
                  min={MONITOR_DEFAULTS.MIN_TIMEOUT_MS}
                  max={MONITOR_DEFAULTS.MAX_TIMEOUT_MS}
                  step={500}
                  className="w-full"
                />
              )}
            />
          </Col>
        </Row>

        <Row gutter={[12, 0]}>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="expectedStatus"
              label={t('modal.expectedStatusLabel')}
              render={(field) => (
                <InputNumber
                  value={field.value}
                  onChange={(val) =>
                    field.onChange(
                      typeof val === 'number'
                        ? val
                        : MONITOR_DEFAULTS.DEFAULT_EXPECTED_STATUS,
                    )
                  }
                  onBlur={field.onBlur}
                  min={MONITOR_DEFAULTS.MIN_EXPECTED_STATUS}
                  max={MONITOR_DEFAULTS.MAX_EXPECTED_STATUS}
                  className="w-full"
                />
              )}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="failureThreshold"
              label={t('modal.failureThresholdLabel')}
              render={(field) => (
                <InputNumber
                  value={field.value}
                  onChange={(val) =>
                    field.onChange(
                      typeof val === 'number'
                        ? val
                        : MONITOR_DEFAULTS.DEFAULT_FAILURE_THRESHOLD,
                    )
                  }
                  onBlur={field.onBlur}
                  min={MONITOR_DEFAULTS.MIN_FAILURE_THRESHOLD}
                  max={MONITOR_DEFAULTS.MAX_FAILURE_THRESHOLD}
                  className="w-full"
                />
              )}
            />
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
