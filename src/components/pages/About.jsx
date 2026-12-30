import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from './PageLayout';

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
        Protecting Half the Terrestrial Realm”, BioScience 67(6)). Biome shares are computed per country.
      </li>
      <li>
        <strong>Country boundaries:</strong> FAO Global Administrative Unit Layers (GAUL) 2015 and the US Department
        of State Large Scale International Boundaries (LSIB) 2017.
      </li>
      <li>
        <strong>Processing and maps:</strong> Google Earth Engine.
      </li>
    </ul>
    <p>
      Areas are approximate and boundaries follow the datasets above; they are not a statement about any disputed
      border or status. The list of 196 answerable countries is the 193 UN member states plus the Holy See, Taiwan and
      Palestine.
    </p>
    <p>
      The biome map shows the main natural biome of each region, so smaller or patchy habitats can be missing. For
      example, the Philippines and Australia have mangroves, and Norway and Switzerland have glaciers, but the map
      shows none there.
    </p>
    <h2>Your data</h2>
    <p>
      Biomedle has no accounts. Your progress and statistics stay in your browser. Details are in the{' '}
      <Link to="/privacy">privacy policy</Link>.
    </p>
  </PageLayout>
);

export default About;
