export const BRAND_STORAGE_KEY = 'growaansh_cms_data';
export const BRAND_EVENT = 'growaansh:cms-updated';

export const DEFAULT_BRAND_CONFIG = {
  companyName: 'GROWAANSH',
  subtitle: 'Multipurpose Pvt. Ltd.',
  primaryColor: '#0056B3',
  secondaryColor: '#1DB954',
  logoSize: 52,
  nameFontSize: 22,
  customLogoUrl: '',
};

const readStoredData = () => {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.localStorage.getItem(BRAND_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

export const readBrandConfig = () => ({
  ...DEFAULT_BRAND_CONFIG,
  ...(readStoredData().brandConfig || {}),
});

export const persistBrandConfig = (brandConfig) => {
  if (typeof window === 'undefined') return;

  const storedData = readStoredData();
  const nextData = { ...storedData, brandConfig };
  window.localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(nextData));
  window.dispatchEvent(
    new CustomEvent(BRAND_EVENT, {
      detail: { brandConfig },
    })
  );
};
