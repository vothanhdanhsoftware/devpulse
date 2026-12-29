import { Modal as AntModal } from 'antd';
import { Check, Trash2, X } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';

export type ModalProps = ComponentProps<typeof AntModal>;

export function Modal({
  centered = true,
  okButtonProps,
  cancelButtonProps,
  ...rest
}: ModalProps): ReactElement {
  const defaultOkIcon = okButtonProps?.danger ? (
    <Trash2 size={14} />
  ) : (
    <Check size={14} />
  );

  return (
    <AntModal
      centered={centered}
      okButtonProps={{
        icon: defaultOkIcon,
        ...okButtonProps,
      }}
      cancelButtonProps={{
        icon: <X size={14} />,
        ...cancelButtonProps,
      }}
      {...rest}
    />
  );
}
