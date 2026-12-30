import type { ReactElement } from 'react';
import type {
  Control,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form';

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: TName;
  label?: string;
  extra?: string;
  className?: string;
  render: (field: ControllerRenderProps<TFieldValues, TName>) => ReactElement;
}
