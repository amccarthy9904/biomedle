import React from 'react';
import { biomeColor, sortedBiomes, formatShare, formatArea } from '../../game/biomes';
import { biomeShort } from '../../game/biomeInfo';

const AREA_TEXT = {
  bigger: { icon: '↑', label: 'Mystery country is bigger' },
  smaller: { icon: '↓', label: 'Mystery country is smaller' },
  same: { icon: '≈', label: 'About the same size' },
};

// The row's green gets brighter with the match score (CSS mixes --cold and --hot by --m).
const scoreStyle = (row) => (row.data && !row.correct ? { '--m': `${row.score}%` } : undefined);

const CompositionBar = ({ biomes }) => (
  <div className="composition" aria-hidden="true">
    {sortedBiomes(biomes).map(([name, share]) => (
      <span
        key={name}
        title={`${biomeShort(name)} ${formatShare(share)}`}
        style={{ width: `${share * 100}%`, background: biomeColor(name) }}
      />
    ))}
  </div>
);

const GuessRow = ({ row, index, highlight }) => {
  const area = AREA_TEXT[row.area];
  return (
    <li className={`guess-row${row.correct ? ' is-correct' : ''}`} style={scoreStyle(row)}>
      <span className="guess-row__num">{index}</span>
      <div className="guess-row__main">
        <div className="guess-row__top">
          <span className="guess-row__name">{row.name}</span>
          {row.data && <span className="guess-row__area">{formatArea(row.data.areaKm2)}</span>}
        </div>
        {row.data ? (
          <CompositionBar biomes={row.data.biomes} />
        ) : (
          <div className="guess-row__nodata">{row.pending ? 'Loading…' : 'No biome data for this country'}</div>
        )}
      </div>
      <div className="guess-row__hints">
        {row.correct ? (
          <span className="pill pill--correct">Correct!</span>
        ) : (
          <>
            {row.data && (
              <span className={`pill${highlight ? ' pill--new' : ''}`} title="Biome similarity to the mystery country">
                {row.score}%
              </span>
            )}
            {row.data && area && (
              <span className="pill pill--icon" title={area.label} aria-label={area.label}>
                {area.icon}
              </span>
            )}
          </>
        )}
      </div>
    </li>
  );
};

const GuessList = ({ rows, limit, highlightKey }) => {
  if (!rows.length) {
    return (
      <p className="guess-list__empty">
        Guess any country. Each guess shows how much of its biome mix matches the mystery country, and whether the
        mystery country is bigger or smaller.
      </p>
    );
  }
  return (
    <ol className="guess-list" reversed aria-label={`Your guesses, ${rows.length} of ${limit}`}>
      {rows
        .map((row, i) => ({ row, n: i + 1 }))
        .reverse()
        .map(({ row, n }) => (
          <GuessRow key={row.key} row={row} index={n} highlight={row.key === highlightKey} />
        ))}
    </ol>
  );
};

export default GuessList;
