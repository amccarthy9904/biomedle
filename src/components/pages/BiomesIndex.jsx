import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from './PageLayout';
import { BIOME_INFO, biomeImage, biomeImageSet, biomePath } from '../../game/biomeInfo';
import { biomeStats } from '../../game/biomeStats';
import { mapColor } from '../../game/biomes';

const pct = (x) => (x >= 0.01 ? `${Math.round(x * 100) || '<1'}%` : '<1%');

const BiomesIndex = () => (
  <PageLayout title="The biomes in Biomedle">
    <p>
      Every Biomedle puzzle is a ring chart of a country’s biomes: broad natural zones defined by climate and the plants
      that grow there. These guides explain each one, where it is found, and how to read it in the puzzle.
    </p>
    <ul className="biome-grid">
      {Object.entries(BIOME_INFO).map(([name, info]) => (
        <li key={name} className="biome-card">
          <Link to={biomePath(name)} className="biome-card__link">
            <img
              src={biomeImage(name)}
              srcSet={biomeImageSet(name)}
              sizes="(min-width: 520px) 230px, 80vw"
              alt=""
              width="640"
              height="360"
              loading="lazy"
            />
            <span className="biome-card__name">
              <span className="biome-page__swatch" style={{ background: mapColor(name) }} aria-hidden="true" />
              {info.short}
            </span>
            <span className="biome-card__meta small muted">{pct(biomeStats(name).worldShare)} of all land</span>
          </Link>
        </li>
      ))}
    </ul>
  </PageLayout>
);

export default BiomesIndex;
