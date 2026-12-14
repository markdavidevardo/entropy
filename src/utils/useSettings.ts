import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatPlain, formatValue } from './matcher';
import { DEFAULT_SETTINGS, SETTINGS_KEY, loadSettings, type AppSettings } from './settings';

interface SettingsContextValue {
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => {},
});

export const useSettings = () => useContext(SettingsContext);

export function useSettingsState(): SettingsContextValue {
  const [settings, setSettings] = useState(loadSettings);
  const updateSettings = useCallback((changes: Partial<AppSettings>) => setSettings(current => ({ ...current, ...changes })), []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Settings save failed', error);
    }
  }, [settings]);

  return useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);
}

export function useNumberFormat() {
  const { thousandsSeparator } = useSettings().settings;
  return useMemo(
    () => ({
      value: (amount: number, decimals = 2) => formatValue(amount, { grouping: thousandsSeparator, decimals }),
      plain: (amount: number) => formatPlain(amount, thousandsSeparator),
    }),
    [thousandsSeparator]
  );
}

export function useDatasetNames() {
  const { nameA, nameB } = useSettings().settings;
  return useMemo(() => ({ a: nameA, b: nameB }), [nameA, nameB]);
}
