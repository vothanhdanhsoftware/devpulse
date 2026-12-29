import { Input as AntInput } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type InputProps = ComponentProps<typeof AntInput>;
export type PasswordInputProps = ComponentProps<typeof AntInput.Password>;

export function Input(componentProps: InputProps): ReactElement {
  return <AntInput {...componentProps} />;
}

export function PasswordInput(componentProps: PasswordInputProps): ReactElement {
  return <AntInput.Password {...componentProps} />;
}
