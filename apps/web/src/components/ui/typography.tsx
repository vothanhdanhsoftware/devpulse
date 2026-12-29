import { Typography as AntTypography } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type TitleProps = ComponentProps<typeof AntTypography.Title>;
export type TextProps = ComponentProps<typeof AntTypography.Text>;

export function Title(componentProps: TitleProps): ReactElement {
  return <AntTypography.Title {...componentProps} />;
}

export function Text(componentProps: TextProps): ReactElement {
  return <AntTypography.Text {...componentProps} />;
}
