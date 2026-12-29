import React from 'react';
import Modal from './Modal';
import { useSettings } from './SettingsContext';

const Toggle = ({ id, label, hint, checked, onChange }) => (
  <div className="setting">
    <div className="setting__text">
      <label htmlFor={id} className="setting__label">{label}</label>
      {hint && <p className="setting__hint" id={`${id}-hint`}>{hint}</p>}
    </div>
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className={`switch${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch__knob" aria-hidden="true" />
    </button>
  </div>
);

const SettingsModal = ({ onClose }) => {
  const { settings, update } = useSettings();
  return (
    <Modal title="Settings" onClose={onClose} className="modal--settings">
      <fieldset className="setting setting--appearance">
        <legend className="setting__label">Appearance</legend>
        <div className="segmented" role="radiogroup" aria-label="Appearance">
          {[['dark', 'Dark'], ['light', 'Light']].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={settings.theme === value}
              className={`segmented__opt${settings.theme === value ? ' is-on' : ''}`}
              onClick={() => update({ theme: value })}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <Toggle
        id="setting-colorblind"
        label="Colourblind mode"
        hint="Biome colours that stay distinct with red-green or blue-yellow colour blindness, on charts and maps"
        checked={settings.colorblind}
        onChange={(v) => update({ colorblind: v })}
      />
      <Toggle
        id="setting-contrast"
        label="High contrast"
        hint="Stronger text, borders and backgrounds"
        checked={settings.highContrast}
        onChange={(v) => update({ highContrast: v })}
      />
      <Toggle
        id="setting-quick"
        label="Quick mode"
        hint="Skip the animation after each guess (Space also skips it)"
        checked={settings.quickMode}
        onChange={(v) => update({ quickMode: v })}
      />
    </Modal>
  );
};

export default SettingsModal;
