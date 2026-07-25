import type { MessageCatalog } from '../catalog';
import catalog0 from '../catalogs/en.json';
import catalog1 from '../catalogs/zh-CN.json';
import type { AppLanguage } from '../locales';

export const CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {
  en: catalog0,
  'zh-CN': catalog1,
};
