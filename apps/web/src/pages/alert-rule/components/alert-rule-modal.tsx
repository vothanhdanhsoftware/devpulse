import { useEffect, type ReactElement } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ALERT_DEFAULTS } from '@devpulse/shared-constants';
import {
  createAlertRuleSchema,
  type CreateAlertRuleInput,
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
  Switch,
  toast,
} from '../../../components/ui';
import {
  useCreateAlertRuleMutation,
  useTranslation,
  useUpdateAlertRuleMutation,
} from '../../../hooks';
import type { AlertRuleModalProps } from './alert-components.types';

export function AlertRuleModal({
  open,
  mode,
  initialRule,
  workspaceId,
  projects,
  channels,
  onClose,
}: AlertRuleModalProps): ReactElement {
  const { t } = useTranslation(['alert', 'common']);
  const createMutation = useCreateAlertRuleMutation(workspaceId);
  const updateMutation = useUpdateAlertRuleMutation(workspaceId);

  const form = useForm<CreateAlertRuleInput>({
    resolver: zodResolver(createAlertRuleSchema),
    defaultValues: {
      name: '',
      projectId: null,
      channelId: '',
      notifyOnDown: true,
      notifyOnRecovered: true,
      cooldownMinutes: ALERT_DEFAULTS.DEFAULT_COOLDOWN_MINUTES,
    },
  });

  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && initialRule) {
      form.reset({
        name: initialRule.name,
        projectId: initialRule.projectId,
        channelId: initialRule.channelId,
        notifyOnDown: initialRule.notifyOnDown,
        notifyOnRecovered: initialRule.notifyOnRecovered,
        cooldownMinutes: initialRule.cooldownMinutes,
      });
    } else {
      form.reset({
        name: '',
        projectId: null,
        channelId: channels[0]?.id ?? '',
        notifyOnDown: true,
        notifyOnRecovered: true,
        cooldownMinutes: ALERT_DEFAULTS.DEFAULT_COOLDOWN_MINUTES,
      });
    }
  }, [open, mode, initialRule, channels, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(values);
        toast.success(t('toast.ruleCreated', { name: created.name }));
      } else if (initialRule) {
        await updateMutation.mutateAsync({
          ruleId: initialRule.id,
          payload: values,
        });
        toast.success(t('toast.ruleUpdated'));
      }
      onClose();
    } catch (error) {
      const fallback =
        mode === 'create' ? t('toast.ruleCreateFailed') : t('toast.ruleUpdateFailed');
      toast.error(extractApiErrorMessage(error, fallback));
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      title={mode === 'create' ? t('ruleModal.createTitle') : t('ruleModal.editTitle')}
      open={open}
      onCancel={onClose}
      onOk={() => void onSubmit()}
      confirmLoading={isPending}
      okText={mode === 'create' ? t('createRuleButton') : t('common:actions.save')}
      okButtonProps={mode === 'create' ? { icon: <Plus size={14} /> } : undefined}
      cancelText={t('common:actions.cancel')}
      width={560}
    >
      <Form layout="vertical" onSubmitCapture={(e) => void onSubmit(e)}>
        <FormField
          control={form.control}
          name="name"
          label={t('ruleModal.nameLabel')}
          render={(field) => (
            <Input {...field} placeholder={t('ruleModal.namePlaceholder')} />
          )}
        />

        <FormField
          control={form.control}
          name="channelId"
          label={t('ruleModal.channelLabel')}
          render={(field) => (
            <Select<string>
              value={field.value || undefined}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('ruleModal.channelPlaceholder')}
              className="w-full"
              options={channels.map((ch) => ({
                value: ch.id,
                label: `${ch.name} (${ch.type})`,
              }))}
            />
          )}
        />

        <FormField
          control={form.control}
          name="projectId"
          label={t('ruleModal.projectLabel')}
          render={(field) => (
            <Select<string | undefined>
              allowClear
              value={field.value ?? undefined}
              onChange={(val) => field.onChange(val ?? null)}
              onBlur={field.onBlur}
              placeholder={t('allProjects')}
              className="w-full"
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
            />
          )}
        />

        <FormField
          control={form.control}
          name="cooldownMinutes"
          label={t('ruleModal.cooldownLabel')}
          render={(field) => (
            <InputNumber
              value={field.value}
              onChange={(val) =>
                field.onChange(
                  typeof val === 'number' ? val : ALERT_DEFAULTS.DEFAULT_COOLDOWN_MINUTES,
                )
              }
              onBlur={field.onBlur}
              min={ALERT_DEFAULTS.MIN_COOLDOWN_MINUTES}
              max={ALERT_DEFAULTS.MAX_COOLDOWN_MINUTES}
              className="w-full"
            />
          )}
        />

        <Row gutter={[12, 0]}>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="notifyOnDown"
              label={t('ruleModal.notifyOnDownLabel')}
              render={(field) => (
                <Switch checked={field.value} onChange={field.onChange} />
              )}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              control={form.control}
              name="notifyOnRecovered"
              label={t('ruleModal.notifyOnRecoveredLabel')}
              render={(field) => (
                <Switch checked={field.value} onChange={field.onChange} />
              )}
            />
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
