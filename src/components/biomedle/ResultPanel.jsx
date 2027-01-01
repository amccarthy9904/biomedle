import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { msUntilNextPuzzle } from '../../game/logic';
import { formatCountdown } from '../../game/archive';
import { recoloredMapUrl } from '../../game/recolor';
import { biomePath, biomeShort, mainBiome } from '../../game/biomeInfo';
import { mapColor } from '../../game/biomes';
import { ISLAND_MAPS } from '../../game/islandMaps';

// Link to the guide page of the answer's largest biome, shown under the map once the game is over.
const MainBiomeLink = ({ biomes }) => {
  const name = mainBiome(biomes);
  if (!name || !biomePath(name)) return null;
  const swatch = <span className="biome-page__swatch" style={{ background: mapColor(name) }} aria-hidden="true" />;
  return (
    <p className="result__biome result__biome--chip" data-testid="main-biome">
      <Link to={biomePath(name)}>{swatch}<span>Main biome: <strong>{biomeShort(name)}</strong> →</span></Link>
    </p>
  );
};

// Ticks once a second; when the puzzle day turns over it calls onElapsed so the new puzzle loads.
const Countdown = ({ onElapsed }) => {
  const [ms, setMs] = useState(msUntilNextPuzzle());
  const [due, setDue] = useState(false);
  useEffect(() => {
    const t = setInterval(() => {
      const left = msUntilNextPuzzle();
      // A jump upward means midnight passed since the last tick.
      setMs((prev) => {
        if (left > prev + 1000) setDue(true);
        return left;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (due && onElapsed) onElapsed();
  }, [due, onElapsed]);
  return <span className="countdown" data-testid="countdown">{formatCountdown(ms)}</span>;
};

// In colourblind mode, the map is repainted in the colourblind palette; until that's ready, or if it
// fails, the original map shows.
const useMapSrc = (image, biomes, colorblind) => {
  const [recolored, setRecolored] = useState(null);
  useEffect(() => {
    setRecolored(null);
    if (!image || !biomes || !colorblind) return undefined;
    let live = true;
    let url = null;
    recoloredMapUrl(image, biomes)
      .then((u) => { url = u; if (live) setRecolored(u); else URL.revokeObjectURL(u); })
      .catch(() => {});
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [image, biomes, colorblind]);
  return colorblind && recolored ? recolored : image;
};

const ResultPanel = ({ status, answerKey, answerName, guessCount, limit, hard, image, imageError, answerBiomes, colorblind, onShare, onStats, archive, carried, onRandomPast, onNextPuzzle, onPlayToday }) => {
  const mapSrc = useMapSrc(image, answerBiomes, colorblind);
  const [copied, setCopied] = useState('');
  const won = status === 'won';
  const islands = ISLAND_MAPS[answerKey];

  const share = async () => {
    const result = await onShare();
    setCopied(result);
    setTimeout(() => setCopied(''), 2500);
  };

  return (
    <section className={`result ${won ? 'result--won' : 'result--lost'}`} aria-live="polite">
      <div className="result__text">
        <p className="result__kicker">{won ? `Solved in ${guessCount}/${limit}` : 'Out of guesses'}{hard ? ' · Hard mode' : ''}</p>
        <h2 className="result__answer">{answerName}</h2>
      </div>
      <figure className="result__map">
        {image ? (
          <div className="result__map-frame">
            <img src={mapSrc} alt={`Biome map of ${answerName}`} />
            {islands?.labels.map(([name, left, top]) => (
              <span key={name} className="result__map-label" style={{ left: `${left}%`, top: `${top}%` }}>{name}</span>
            ))}
          </div>
        ) : (
          <div className="result__map-placeholder">{imageError ? 'Map unavailable right now' : 'Loading map…'}</div>
        )}
        <figcaption>Biome map of {answerName}{image && islands ? `. ${islands.note}` : ''}</figcaption>
      </figure>
      <MainBiomeLink biomes={answerBiomes} />
      <div className="result__actions">
        <button type="button" className="btn btn--primary" onClick={share}>
          {copied || 'Share result'}
        </button>
        <button type="button" className="btn" onClick={onStats}>
          Statistics
        </button>
      </div>
      {archive ? (
        <p className="result__next result__links">
          <Link to="/biomedle">Back to today</Link>
          <button type="button" className="linklike" onClick={onRandomPast}>Random past puzzle</button>
          <Link to="/biomedle/archive">Archive</Link>
        </p>
      ) : (
        <>
          {carried ? (
            <p className="result__next">
              <button type="button" className="btn btn--primary" onClick={onPlayToday}>Play today’s puzzle</button>
            </p>
          ) : (
            <p className="result__next">
              Next country in <Countdown onElapsed={onNextPuzzle} />
            </p>
          )}
          <p className="result__next result__links">
            <Link to="/biomedle/archive">Previous puzzles</Link>
          </p>
        </>
      )}
    </section>
  );
};

export default ResultPanel;
