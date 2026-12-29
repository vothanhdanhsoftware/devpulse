import { theme, type ThemeConfig } from 'antd';
import { COLORS } from './colors';

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif";

/**
 * Cấu hình theme Ant Design cho toàn dự án.
 * Mọi màu đều lấy từ `COLORS` (configs/colors.ts), không hard-code màu tại đây.
 */
export const appTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: COLORS.primary,
    colorSuccess: COLORS.success,
    colorWarning: COLORS.warning,
    colorError: COLORS.error,
    colorInfo: COLORS.info,
    colorTextBase: COLORS.text.base,
    colorTextSecondary: COLORS.text.secondary,
    colorTextTertiary: COLORS.text.subtle,
    colorTextQuaternary: COLORS.text.muted,
    colorBgLayout: COLORS.background.layout,
    colorBgContainer: COLORS.background.container,
    colorBorder: COLORS.border,
    colorBorderSecondary: COLORS.border,
    borderRadius: 8,
    fontFamily: FONT_FAMILY,
  },
  components: {
    Layout: {
      siderBg: COLORS.background.sider,
      lightSiderBg: COLORS.background.sider,
      headerBg: COLORS.background.container,
      headerPadding: '0 24px',
      bodyBg: COLORS.background.layout,
      triggerBg: COLORS.background.sider,
      triggerColor: COLORS.text.secondary,
    },
    Menu: {
      itemBg: COLORS.background.sider,
      subMenuItemBg: COLORS.background.sider,
      itemColor: COLORS.text.secondary,
      itemHoverColor: COLORS.text.base,
      itemHoverBg: COLORS.menu.itemHoverBg,
      itemSelectedColor: COLORS.primary,
      itemSelectedBg: COLORS.menu.itemSelectedBg,
      itemActiveBg: COLORS.menu.itemActiveBg,
      activeBarBorderWidth: 0,
    },
    Card: {
      colorBorderSecondary: COLORS.border,
    },
    Table: {
      headerBg: COLORS.background.layout,
      headerColor: COLORS.text.secondary,
      borderColor: COLORS.border,
    },
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
    },
  },
};

/**
 * Đẩy toàn bộ bảng màu `COLORS` thành CSS variables (`--dp-*`)
 * để cả Tailwind CSS và CSS thuần đều dùng chung một nguồn màu duy nhất.
 */
export function applyThemeCssVariables(
  root: HTMLElement = document.documentElement,
): void {
  const variables: Record<string, string> = {
    '--dp-color-primary': COLORS.primary,
    '--dp-color-success': COLORS.success,
    '--dp-color-warning': COLORS.warning,
    '--dp-color-error': COLORS.error,
    '--dp-color-info': COLORS.info,
    '--dp-color-text': COLORS.text.base,
    '--dp-color-text-secondary': COLORS.text.secondary,
    '--dp-color-text-muted': COLORS.text.muted,
    '--dp-color-text-subtle': COLORS.text.subtle,
    '--dp-color-text-inverse': COLORS.text.inverse,
    '--dp-color-bg-layout': COLORS.background.layout,
    '--dp-color-bg-container': COLORS.background.container,
    '--dp-color-bg-sider': COLORS.background.sider,
    '--dp-color-auth-from': COLORS.background.authFrom,
    '--dp-color-auth-to': COLORS.background.authTo,
    '--dp-color-border': COLORS.border,
    '--dp-color-brand-accent': COLORS.brand.accent,
    '--dp-font-family': FONT_FAMILY,
  };

  for (const [name, value] of Object.entries(variables)) {
    root.style.setProperty(name, value);
  }
}
