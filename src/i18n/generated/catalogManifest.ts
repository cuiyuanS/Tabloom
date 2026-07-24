import type { MessageCatalog } from '../catalog';
import en from '../catalogs/en.json';
import zhCN from '../catalogs/zh-CN.json';
import type { AppLanguage } from '../locales';

export const CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {
  en,
  'zh-CN': zhCN,
};
