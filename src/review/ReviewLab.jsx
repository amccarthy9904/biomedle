// Review lab: /biomedle/demo on the development server (npm run review). Lists every scenario in scenarios.js;
// each "Open" saves that scenario's data and loads its page. /biomedle/demo?scenario=<id> does the same
// directly (the e2e tests use it). It shows today's answers, so it must never ship: App.jsx adds the route only
// when import.meta.env.DEV is true.
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import GameTemplate from '../components/biomedle/GameTemplate';
import AchievementToast from '../components/biomedle/AchievementToast';
import CspDemo from './CspDemo';
import ScheduleDemo from './ScheduleDemo';
import { SCENARIOS, countryName, reviewContext, runScenario } from './scenarios';
import { CONTINENTS } from '../game/continents';
import { LADDERS } from '../game/achievements';
import { BIOME_INFO, biomeShort } from '../game/biomeInfo';
import { biomeColor, biomeLabel } from '../game/biomes';

// A full page load, so settings (read once at start-up) apply too. Only once: StrictMode runs effects twice, and a
// second navigation would abort the first.
let opening = false;
window.addEventListener('pageshow', () => { opening = false; }); // Back can restore this page as it was left
const open = (id) => {
  if (opening) return;
  opening = true;
  const path = runScenario(id, localStorage);
  if (path) window.location.assign(path);
  else opening = false;
};

/** A category: only its name until clicked. */
const Category = ({ title, count, isOpen, onToggle, children }) => (
  <section className="card review-category">
    <h3>
      <button type="button" className="review-category__toggle" aria-expanded={isOpen} onClick={onToggle}>
        <span className="review-category__arrow" aria-hidden="true">▸</span>
        {title}
        {count !== undefined && <span className="muted small">{count}</span>}
      </button>
    </h3>
    {isOpen && <div className="review-category__body">{children}</div>}
  </section>
);

const ReviewLab = () => {
  const [params] = useSearchParams();
  const [expanded, setExpanded] = useState(() => params.getAll('open'));
  const auto = params.get('scenario');
  const [toast, setToast] = useState(null);
  if (params.has('crash')) throw new Error('Review lab: crash on purpose');
  const c = reviewContext();

  useEffect(() => {
    if (auto) open(auto);
  }, [auto]);

  if (auto) return <p data-testid="review-redirecting">Opening {auto}…</p>;

  if (params.has('csp')) return <CspDemo />;
  if (params.has('schedule')) return <ScheduleDemo />;

  const groups = [...new Set(SCENARIOS.map((s) => s.group))];
  // Expanded categories live in the address (?open=Archive), so Back from a scenario shows them as they were.
  // Not through the router: ScrollToTop would jump to the top on every click.
  const toggle = (title) => {
    const now = expanded.includes(title) ? expanded.filter((t) => t !== title) : [...expanded, title];
    setExpanded(now);
    const query = new URLSearchParams(now.map((t) => ['open', t])).toString();
    window.history.replaceState(window.history.state, '', query ? `?${query}` : window.location.pathname);
  };
  const category = (title) => ({ title, isOpen: expanded.includes(title), onToggle: () => toggle(title) });
  const samples = ['wins:10', 'streak:7', 'guesses:100', 'oneGuess:1', 'hardWins:1', 'continents:all', `continent:${CONTINENTS[0]}`];

  return (
    <GameTemplate>
      <div className="game review">
        <section className="card">
          <h2>Review lab</h2>
          <p className="muted">Development server only: this page is not in production builds.</p>
          <p data-testid="review-answers">
            Today: <strong data-testid="answer">{countryName(c.answer)}</strong> ({c.continent}) · hard{' '}
            <strong data-testid="hard-answer">{countryName(c.hardAnswer)}</strong>
            <br />
            Yesterday: <strong data-testid="yesterday-answer">{countryName(c.yesterdayAnswer)}</strong> · hard{' '}
            <strong data-testid="yesterday-hard-answer">{countryName(c.yesterdayHardAnswer)}</strong>
          </p>
          <p className="muted small">
            “Open” replaces this browser’s saved Biomedle data with the scenario’s, then loads the page.
          </p>
        </section>
        {groups.map((g) => {
          const list = SCENARIOS.filter((s) => s.group === g);
          return (
            <Category key={g} {...category(g)} count={list.length}>
              <ul className="review-list">
                {list.map((s) => (
                  <li key={s.id} className="review-item">
                    <div>
                      <strong>{s.label}</strong>
                      {s.about && <p className="muted small">{s.about}</p>}
                    </div>
                    <button type="button" className="btn" onClick={() => open(s.id)}>Open</button>
                  </li>
                ))}
              </ul>
            </Category>
          );
        })}
        <Category {...category('Biome names')}>
          <p className="muted small">The game shows the short name; the full name is on the About and biome pages.</p>
          <ul className="biome-legend" data-testid="review-biome-names">
            {Object.keys(BIOME_INFO).map((name) => (
              <li key={name}>
                <span className="swatch" style={{ background: biomeColor(name) }} aria-hidden="true" />
                <span className="biome-legend__name">
                  {biomeShort(name)}
                  <br />
                  <span className="muted small">{biomeLabel(name)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Category>
        <Category {...category('Achievement popups')}>
          <p className="muted small">Shows one popup without changing any data.</p>
          <p className="review-popups">
            {samples.map((id) => (
              <button key={id} type="button" className="btn" onClick={() => setToast(id)}>{id}</button>
            ))}
          </p>
          <p className="muted small">Ladders: {LADDERS.map((l) => `${l.icon} ${l.tiers.join(' → ')}`).join(' · ')}</p>
        </Category>
      </div>
      {toast && <AchievementToast key={toast} id={toast} onDone={() => setToast(null)} />}
    </GameTemplate>
  );
};

export default ReviewLab;
