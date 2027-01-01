import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from './PageLayout';
import { BIOME_INFO } from '../../game/biomeInfo';
import { biomeLabel } from '../../game/biomes';

const About = () => (
  <PageLayout title="About Biomedle">
    <p>
      Biomedle is a free daily puzzle about the natural world. Each day there is one mystery country, shown only as a
      pie chart of its biomes (deserts, grasslands, tropical forests, tundra and so on) and its area. You get ten
      guesses, with hints about how similar each guess’s biomes are and whether the answer is bigger or smaller. It is
      a small independent project made by arm.
    </p>
    <p>
      New to the game? Read <Link to="/how-to-play">how to play</Link>.
    </p>
    <h2>Data sources and attribution</h2>
    <ul>
      <li>
        <strong>Biomes:</strong> RESOLVE Ecoregions 2017 (Dinerstein et al., 2017, “An Ecoregion-Based Approach to
        Protecting Half the Terrestrial Realm”, BioScience 67(6)), from{' '}
        <a href="https://ecoregions.appspot.com/">ecoregions.appspot.com</a>, licensed under{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We compute each country’s biome shares from
        it and redraw it as maps, with the corrections described below.
      </li>
      <li>
        <strong>Country boundaries:</strong> US Department of State Large Scale International Boundaries (LSIB) 2017,
        public domain.
      </li>
      <li>
        <strong>Land areas of nine scattered island countries</strong> (such as Tuvalu and Maldives):{' '}
        <a href="https://data.worldbank.org/indicator/AG.LND.TOTL.K2">World Bank</a>, 2024, from FAO data, licensed
        under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Other areas are measured from the
        boundaries.
      </li>
      <li>
        <strong>Land cover, used to correct mangroves and to draw scattered islands:</strong>{' '}
        <a href="https://esa-worldcover.org/">ESA WorldCover</a> 2021, licensed under{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. © ESA WorldCover project. Contains modified
        Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium.
      </li>
      <li>
        <strong>Processing and maps:</strong> Google Earth Engine.
      </li>
      <li>
        <strong>Biome photos:</strong> public domain or CC0 images from Wikimedia Commons, cropped:
        <ul>
          {Object.entries(BIOME_INFO).map(([name, info]) => (
            <li key={name}>
              {biomeLabel(name)}: <a href={info.source}>{info.place}</a>, {info.credit} ({info.license})
            </li>
          ))}
        </ul>
      </li>
    </ul>
    <p>
      Areas are approximate and boundaries follow the datasets above; they are not a statement about any disputed
      border or status. The list of 197 answerable countries is the 193 UN member states plus Vatican City, Taiwan,
      Palestine and Kosovo.
    </p>
    <p>
      The biome map shows the main natural biome of each region, so smaller or patchy habitats can be missing. For
      example, the Philippines and Australia have mangroves, and Norway and Switzerland have glaciers, but the map
      shows none there. We corrected the source map for a few small countries where other evidence clearly disagrees with
      it. For example, it covers most of Saint Kitts and Nevis with mangroves that satellite images don’t show, so those
      areas use the nearest other biome instead.
    </p>
    <h2>Your data</h2>
    <p>
      Biomedle has no accounts. Your progress and statistics stay in your browser. Details are in the{' '}
      <Link to="/privacy">privacy policy</Link>.
    </p>
  </PageLayout>
);

export default About;
