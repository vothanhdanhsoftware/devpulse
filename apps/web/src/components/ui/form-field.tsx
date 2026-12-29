import type { ReactElement } from 'react';
import { Controller, type FieldPath, type FieldValues } from 'react-hook-form';
import { FormItem } from './form';
import type { FormFieldProps } from './form-field.types';

export type { FormFieldProps };

export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  extra,
  className,
  render,
}: FormFieldProps<TFieldValues, TName>): ReactElement {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem
          label={label}
          extra={extra}
          className={className}
          validateStatus={fieldState.error ? 'error' : undefined}
          help={fieldState.error?.message}
        >
          {render(field)}
        </FormItem>
      )}
    />
  );
}
