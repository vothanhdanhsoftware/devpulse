import type { ReactElement } from 'react';
import { Copy } from 'lucide-react';
import { Alert, Button, Modal, toast } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { ApiKeyRevealModalProps } from './api-key-components.types';

export function ApiKeyRevealModal({
  plainKey,
  onClose,
}: ApiKeyRevealModalProps): ReactElement {
  const { t } = useTranslation('apiKey');

  const handleCopy = async () => {
    if (!plainKey) return;
    await navigator.clipboard.writeText(plainKey);
    toast.success(t('actions.copied'));
  };

  return (
    <Modal
      title={t('revealModal.title')}
      open={Boolean(plainKey)}
      onCancel={onClose}
      footer={
        <Button type="primary" onClick={onClose}>
          {t('revealModal.doneButton')}
        </Button>
      }
    >
      <Alert
        type="warning"
        showIcon
        message={t('revealModal.warningTitle')}
        description={t('revealModal.warningDesc')}
        className="mb-4"
      />
      <div className="flex items-center gap-2 rounded-lg border border-solid border-border bg-layout p-3">
        <code className="flex-1 break-all text-xs font-semibold text-base">
          {plainKey}
        </code>
        <Button size="small" icon={<Copy size={14} />} onClick={() => void handleCopy()}>
          {t('actions.copy')}
        </Button>
      </div>
    </Modal>
  );
}
