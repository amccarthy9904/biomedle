import React from 'react';
import PageLayout from './PageLayout';
import { GUESS_LIMIT } from '../../game/logic';
import { ANSWER_POOL } from '../../game/answerPool';

const HowToPlay = () => (
  <PageLayout title="How to play Biomedle">
    <p>
      Biomedle is a daily geography puzzle. Guess the mystery country in {GUESS_LIMIT} tries. The ring chart shows
      how its land is split between <strong>biomes</strong>: broad natural zones such as deserts, tundra or tropical
      forest. You also see the country’s total area.
    </p>
    <h2>Reading your hints</h2>
    <ul>
      <li>
        <strong>Biome match (for example 62%).</strong> How much of your guess’s biome mix overlaps the mystery
        country’s. 100% means an identical mix.
      </li>
      <li>
        <strong>Size (↑ ↓ ≈).</strong> The mystery country is bigger (↑), smaller (↓) or about the same size (≈) as
        your guess.
      </li>
      <li>
        <strong>Colours.</strong> Yellow is 75% or more, orange is 40–74%, grey is under 40%.
      </li>
    </ul>
    <h2>Winning</h2>
    <p>
      Guess right and you’ll see the country’s biome map. A new country appears every day at midnight US Eastern time, the same
      for everyone, and you can share your result without spoiling the answer.
    </p>
    <h2>Which countries can be the answer?</h2>
    <p>
      Any of the {ANSWER_POOL.length} countries can be the answer: the 193 UN member states plus Vatican City, Taiwan,
      Palestine and Kosovo. Territories aren’t included.
    </p>
    <p className="muted small">
      Biome data: RESOLVE Ecoregions 2017, processed with Google Earth Engine. Areas are approximate. See the About
      page for full attribution.
    </p>
  </PageLayout>
);

export default HowToPlay;
