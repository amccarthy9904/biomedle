import React from 'react';
import { biomeColor } from '../../game/biomes';
import { useSettings } from './SettingsContext';

/** The small colour square beside a biome's name on the biome pages and the result link. */
const BiomeSwatch = ({ name }) => {
  useSettings(); // re-renders the swatch when the theme or palette changes
  return <span className="biome-page__swatch" style={{ background: biomeColor(name) }} aria-hidden="true" />;
};

export default BiomeSwatch;
