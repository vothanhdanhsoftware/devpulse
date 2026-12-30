import { Form as AntForm } from 'antd';
import type { FormItemProps as AntFormItemProps, FormProps as AntFormProps } from 'antd';
import type { ReactElement, ReactNode } from 'react';

export type { FormInstance } from 'antd';

export type FormProps<Values = unknown> = Omit<AntFormProps<Values>, 'children'> & {
  children?: ReactNode;
};
export type FormItemProps = AntFormItemProps;

export function Form<Values = unknown>(componentProps: FormProps<Values>): ReactElement {
  return <AntForm<Values> {...componentProps} />;
}

export function FormItem(componentProps: FormItemProps): ReactElement {
  return <AntForm.Item {...componentProps} />;
}

export const useForm = AntForm.useForm;
