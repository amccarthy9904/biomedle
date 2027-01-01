import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, applySettingsToElement, loadSettings, saveSettings } from '../../game/settings';
import { store } from '../../game/storage';
import { setColorblindPalette } from '../../game/biomes';

const SettingsContext = createContext({ settings: DEFAULT_SETTINGS, update: () => {}, panelOpen: false, setPanelOpen: () => {} });

const hasDom = typeof window !== 'undefined' && typeof document !== 'undefined';

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const s = hasDom ? loadSettings(store) : { ...DEFAULT_SETTINGS };
    setColorblindPalette(s.colorblind);
    if (hasDom) applySettingsToElement(document.documentElement, s);
    return s;
  });

  // Apply before the re-render, so components that read theme colours or the palette while rendering
  // already see the new values.
  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      setColorblindPalette(next.colorblind);
      if (hasDom) {
        applySettingsToElement(document.documentElement, next);
        saveSettings(store, next);
      }
      return next;
    });
  }, []);

  // Whether the Settings window is open lives here, above the game, because switching hard mode remounts the
  // puzzle and the window must stay open through that.
  const [panelOpen, setPanelOpen] = useState(false);
  const value = useMemo(() => ({ settings, update, panelOpen, setPanelOpen }), [settings, update, panelOpen]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);

/** A CSS custom property from the themed game root, e.g. themeColor('--surface', '#172019'). */
export const themeColor = (name, fallback) => {
  if (!hasDom) return fallback;
  const el = document.querySelector('.bm') || document.documentElement;
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
};
