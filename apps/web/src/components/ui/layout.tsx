import { Layout as AntLayout } from 'antd';
import type { ComponentProps, ReactElement } from 'react';

export type LayoutProps = ComponentProps<typeof AntLayout>;
export type LayoutHeaderProps = ComponentProps<typeof AntLayout.Header>;
export type LayoutSiderProps = ComponentProps<typeof AntLayout.Sider>;
export type LayoutContentProps = ComponentProps<typeof AntLayout.Content>;

export function Layout(componentProps: LayoutProps): ReactElement {
  return <AntLayout {...componentProps} />;
}

export function LayoutHeader(componentProps: LayoutHeaderProps): ReactElement {
  return <AntLayout.Header {...componentProps} />;
}

export function LayoutSider(componentProps: LayoutSiderProps): ReactElement {
  return <AntLayout.Sider {...componentProps} />;
}

export function LayoutContent(componentProps: LayoutContentProps): ReactElement {
  return <AntLayout.Content {...componentProps} />;
}
