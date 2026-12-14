export const SETTINGS_KEY = 'hopia_settings';

export interface AppSettings {
  hideZeroEntries: boolean;
  thousandsSeparator: boolean;
  nameA: string;
  nameB: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  hideZeroEntries: false,
  thousandsSeparator: true,
  nameA: 'Dataset A',
  nameB: 'Dataset B',
};

export const MAX_DATASET_NAME = 24;

export function parseSettings(value: unknown): AppSettings {
  const raw = value && typeof value === 'object' ? (value as Partial<Record<keyof AppSettings, unknown>>) : {};
  const flag = (key: 'hideZeroEntries' | 'thousandsSeparator') => (typeof raw[key] === 'boolean' ? raw[key] : DEFAULT_SETTINGS[key]) as boolean;
  const name = (key: 'nameA' | 'nameB') => {
    const value = typeof raw[key] === 'string' ? (raw[key] as string).trim().slice(0, MAX_DATASET_NAME) : '';
    return value || DEFAULT_SETTINGS[key];
  };
  return { hideZeroEntries: flag('hideZeroEntries'), thousandsSeparator: flag('thousandsSeparator'), nameA: name('nameA'), nameB: name('nameB') };
}

export function loadSettings(): AppSettings {
  try {
    return parseSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null'));
  } catch {
    return DEFAULT_SETTINGS;
  }
}
