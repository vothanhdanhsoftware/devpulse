import { Modal as AntModal } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type ModalProps = ComponentProps<typeof AntModal>;

export function Modal(componentProps: ModalProps): ReactElement {
  return <AntModal {...componentProps} />;
}
