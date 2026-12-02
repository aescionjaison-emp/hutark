'use client';

export type SiteLang = 'en' | 'zh';

const LANG_STORAGE_KEY = 'hutark_site_lang';
const LANG_EVENT = 'hutark_lang_changed';

export const languageStore = {
  getLang(): SiteLang {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'zh' ? 'zh' : 'en';
  },

  setLang(lang: SiteLang) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
  },

  subscribe(callback: (lang: SiteLang) => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<SiteLang>).detail;
      callback(detail || languageStore.getLang());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_STORAGE_KEY) {
        callback(languageStore.getLang());
      }
    };
    window.addEventListener(LANG_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LANG_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  },
};
