import React from 'react';
import { pageColor } from '../../game/biomes';
import { useSettings } from './SettingsContext';

/** The small colour square beside a biome's name on the biome pages and the result link. */
const BiomeSwatch = ({ name }) => {
  useSettings(); // re-renders the swatch when the theme changes
  return <span className="biome-page__swatch" style={{ background: pageColor(name) }} aria-hidden="true" />;
};

export default BiomeSwatch;
