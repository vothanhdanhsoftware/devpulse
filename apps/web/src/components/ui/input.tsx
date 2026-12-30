import { Input as AntInput } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type InputProps = ComponentProps<typeof AntInput>;
export type PasswordInputProps = ComponentProps<typeof AntInput.Password>;
export type TextAreaProps = ComponentProps<typeof AntInput.TextArea>;

export function Input({ allowClear, disabled, ...rest }: InputProps): ReactElement {
  return <AntInput allowClear={allowClear ?? !disabled} disabled={disabled} {...rest} />;
}

export function PasswordInput({
  allowClear,
  disabled,
  ...rest
}: PasswordInputProps): ReactElement {
  return (
    <AntInput.Password
      allowClear={allowClear ?? !disabled}
      disabled={disabled}
      {...rest}
    />
  );
}

export function TextArea({ allowClear, disabled, ...rest }: TextAreaProps): ReactElement {
  return (
    <AntInput.TextArea
      allowClear={allowClear ?? !disabled}
      disabled={disabled}
      {...rest}
    />
  );
}
