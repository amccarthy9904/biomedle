import React, { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import GameTemplate from '../biomedle/GameTemplate';
import AdSlot from '../../ads/AdSlot';
import { BIOME_INFO, biomeBySlug, biomeImage, biomePath, biomeShort } from '../../game/biomeInfo';
import { biomeLabel, mapColor } from '../../game/biomes';
import { biomeStats } from '../../game/biomeStats';
import { devVariant } from '../../game/devVariant';
import { BIOME_TEXTS } from '../../content/biomeTexts';
import '../biomedle/Game.css';
import './Pages.css';

// Desktop side rail for the vertical ad. Rendered only on wide screens (checked on mount), so phones never load it.
const WIDE = '(min-width: 1100px)';
const useWide = () => {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return wide;
};

const pct = (x) => (x >= 0.1 ? `${Math.round(x * 100)}%` : x >= 0.01 ? `${(x * 100).toFixed(1)}%` : `${(x * 100).toFixed(2)}%`);
const km2 = (x) => (x >= 1e6 ? `${(x / 1e6).toFixed(1)} million km²` : `${Math.round(x).toLocaleString('en-US')} km²`);

const ORDER = Object.keys(BIOME_INFO);

export const BiomeArticle = ({ name }) => {
  const info = BIOME_INFO[name];
  const text = BIOME_TEXTS[info.img];
  const stats = biomeStats(name);
  const i = ORDER.indexOf(name);
  const related = [ORDER[(i + ORDER.length - 1) % ORDER.length], ORDER[(i + 1) % ORDER.length]];
  return (
    <article className="page card biome-page">
      <p className="small">
        <Link to="/biomes">← All biomes</Link>
      </p>
      <h2 className="biome-page__title">
        <span className="biome-page__swatch" style={{ background: mapColor(name) }} aria-hidden="true" />
        {info.short}
      </h2>
      {info.short !== biomeLabel(name) && <p className="muted small biome-page__full">Full name in the data: {biomeLabel(name)}</p>}
      <figure className="biome-page__photo">
        <img src={biomeImage(name)} alt={`${info.short}: ${info.place}`} width="1280" height="720" />
        <figcaption className="small muted">
          {info.place}. Photo: <a href={info.source} target="_blank" rel="noopener noreferrer">{info.credit}</a> ({info.license})
        </figcaption>
      </figure>
      <p className="biome-page__intro">{text ? text.intro : info.blurb}</p>

      <section className="biome-facts" aria-label="In Biomedle’s data">
        <h3>In Biomedle’s data</h3>
        <dl>
          <div><dt>Share of all land</dt><dd>{pct(stats.worldShare)}</dd></div>
          <div><dt>Area</dt><dd>{km2(stats.areaKm2)}</dd></div>
          <div><dt>Countries with some</dt><dd>{stats.countriesWith} of 196</dd></div>
          <div><dt>Main biome in</dt><dd>{stats.countriesMain} {stats.countriesMain === 1 ? 'country' : 'countries'}</dd></div>
        </dl>
      </section>

      {text ? (
        text.sections.map((s) => (
          <section key={s.heading}>
            <h3>{s.heading}</h3>
            {s.paras.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </section>
        ))
      ) : (
        <p className="muted biome-page__draft">[Draft: the full guide for this biome isn’t written yet.]</p>
      )}

      {text?.tip && (
        <aside className="biome-tip">
          <h3>Spotting it in the puzzle</h3>
          <p>{text.tip}</p>
        </aside>
      )}

      <p className="small biome-page__more">
        More biomes:{' '}
        {related.map((r, k) => (
          <React.Fragment key={r}>
            {k > 0 && ' · '}
            <Link to={biomePath(r)}>{biomeShort(r)}</Link>
          </React.Fragment>
        ))}
        {' · '}<Link to="/biomedle">Play today’s puzzle</Link>
      </p>
    </article>
  );
};

/** /biomes/:slug. Layout (review only): ?rail=right (default) | left | none. */
const BiomePage = () => {
  const { slug } = useParams();
  const name = biomeBySlug(slug);
  const wide = useWide();
  if (!name) return <Navigate to="/biomes" replace />;
  const rail = devVariant('rail', 'right');
  const showRail = wide && rail !== 'none';
  return (
    <GameTemplate>
      <div className={`biome-layout${showRail ? ` biome-layout--rail biome-layout--rail-${rail}` : ''}`}>
        <div className="biome-layout__main">
          <BiomeArticle name={name} />
          <AdSlot name="biomeBottom" className="ad-slot--page" />
        </div>
        {showRail && (
          <div className="biome-layout__rail">
            <AdSlot name="biomeSide" vertical />
          </div>
        )}
      </div>
    </GameTemplate>
  );
};

export default BiomePage;
