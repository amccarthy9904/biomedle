import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { biomeColor, biomeLabel, sortedBiomes, formatShare } from '../../game/biomes';
import { themeColor } from './SettingsContext';

ChartJS.register(ArcElement, Tooltip);

const BiomeChart = ({ biomes, size = 'large', centerLabel }) => {
  const entries = sortedBiomes(biomes);
  const data = {
    labels: entries.map(([name]) => biomeLabel(name)),
    datasets: [
      {
        data: entries.map(([, share]) => Math.round(share * 1000) / 10),
        backgroundColor: entries.map(([name]) => biomeColor(name)),
        borderColor: themeColor('--surface', '#172019'),
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: '58%',
    animation: { duration: 500 },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%` } },
    },
  };
  const summary = entries.map(([name, share]) => `${biomeLabel(name)} ${formatShare(share)}`).join(', ');

  return (
    <div className={`biome-chart biome-chart--${size}`}>
      <div className="biome-chart__ring" role="img" aria-label={`Biome mix: ${summary}`}>
        <Doughnut data={data} options={options} />
        {centerLabel && <div className="biome-chart__center">{centerLabel}</div>}
      </div>
      {size === 'large' && (
        <ul className="biome-legend">
          {entries.map(([name, share]) => (
            <li key={name}>
              <span className="swatch" style={{ background: biomeColor(name) }} aria-hidden="true" />
              <span className="biome-legend__name">{biomeLabel(name)}</span>
              <span className="biome-legend__pct">{formatShare(share)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BiomeChart;
