// Review lab scenario "small-islands": the answers from the day the weighted schedule starts, small islands in bold.
import React from 'react';
import GameTemplate from '../components/biomedle/GameTemplate';
import { ANSWER_POOL } from '../game/answerPool';
import { JOINS, SMALL_ISLANDS, answerFor, dateKey } from '../game/logic';
import { countryName } from './scenarios';

const DAYS = 731; // four cycles: every small island once, every other country four times
const FIRST = Date.parse(`${JOINS.kosovo}T00:00:00Z`);

const ScheduleDemo = () => {
  const rows = Array.from({ length: DAYS }, (_, i) => {
    const date = dateKey(new Date(FIRST + i * 86400000));
    return { date, normal: answerFor(date, ANSWER_POOL), hard: answerFor(date, ANSWER_POOL, true) };
  });
  const islandDays = (mode) => rows.filter((r) => SMALL_ISLANDS.includes(r[mode])).length;
  const cell = (k) => (SMALL_ISLANDS.includes(k) ? <strong>{countryName(k)}</strong> : countryName(k));
  return (
    <GameTemplate>
      <section className="card">
        <h2>Answers from {JOINS.kosovo}</h2>
        <p>
          {DAYS} days. Small islands (bold) are the answer on <span data-testid="islands-normal">{islandDays('normal')}</span>{' '}
          days in normal mode and <span data-testid="islands-hard">{islandDays('hard')}</span> in hard mode: each once,
          every other country four times.
        </p>
        <p className="muted small">Small islands: {SMALL_ISLANDS.map(countryName).join(', ')}.</p>
        <table data-testid="schedule">
          <thead><tr><th>Day</th><th>Normal</th><th>Hard</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.date}><td>{r.date}</td><td>{cell(r.normal)}</td><td>{cell(r.hard)}</td></tr>)}
          </tbody>
        </table>
      </section>
    </GameTemplate>
  );
};

export default ScheduleDemo;
