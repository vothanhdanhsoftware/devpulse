import type { vi } from './locales/vi';

/** Toàn bộ key dịch hợp lệ — lấy từ bộ từ điển tiếng Việt (bản gốc). */
export type TranslationKey = keyof typeof vi;

export type Dictionary = Record<TranslationKey, string>;
