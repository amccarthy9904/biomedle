import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { biomeColor, sortedBiomes, formatShare } from '../../game/biomes';
import { themeColor } from './SettingsContext';
import { biomeInfo, biomeImage, biomeShort } from '../../game/biomeInfo';

ChartJS.register(ArcElement, Tooltip);

// Card for the hovered or tapped slice: photo, name, share and a short description. It sits centered on the
// donut, below the pointer in the top half of the ring and above it in the bottom half, so the pointer stays clear.
const BiomeTip = ({ tip }) => {
  const info = biomeInfo(tip.name);
  const img = biomeImage(tip.name);
  return (
    <div className={`biome-tip biome-tip--${tip.below ? 'below' : 'above'}`} style={{ top: tip.y }} role="tooltip">
      {img && <img className="biome-tip__img" src={img} alt="" width="640" height="360" />}
      <div className="biome-tip__body">
        <div className="biome-tip__head">
          <span className="swatch" style={{ background: biomeColor(tip.name) }} aria-hidden="true" />
          <span className="biome-tip__name">{biomeShort(tip.name)}</span>
          <span className="biome-tip__pct">{tip.pct}</span>
        </div>
        {info && <p className="biome-tip__blurb">{info.blurb}</p>}
        {info && <p className="biome-tip__place">{info.place}</p>}
      </div>
    </div>
  );
};

const BiomeChart = ({ biomes, size = 'large', centerLabel }) => {
  const entries = sortedBiomes(biomes);
  const [tip, setTip] = useState(null);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const ringRef = useRef(null);
  const pointerY = useRef(null); // pointer height inside the ring, so the card never covers it
  const trackPointer = (e) => {
    const r = ringRef.current?.getBoundingClientRect();
    if (r) pointerY.current = e.clientY - r.top;
  };
  // On touch screens a tap outside the donut closes the card.
  useEffect(() => {
    if (!tip) return undefined;
    const close = (e) => {
      if (!ringRef.current?.contains(e.target)) setTip(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [tip]);
  // Chart.js external tooltip: hide its own box and position ours at the slice.
  const external = useCallback(
    ({ tooltip }) => {
      if (tooltip.opacity === 0 || !tooltip.dataPoints?.length) {
        setTip(null);
        return;
      }
      const i = tooltip.dataPoints[0].dataIndex;
      const [name, share] = entriesRef.current[i] || [];
      if (!name) return;
      const y = pointerY.current ?? tooltip.caretY;
      const below = y < tooltip.chart.height / 2;
      setTip((t) =>
        t && t.name === name && t.below === below ? t : { name, pct: formatShare(share), y, below },
      );
    },
    [],
  );
  const data = {
    labels: entries.map(([name]) => biomeShort(name)),
    datasets: [
      {
        data: entries.map(([, share]) => Math.round(share * 1000) / 10),
        backgroundColor: entries.map(([name]) => biomeColor(name)),
        borderColor: themeColor('--chart-line', '#172019'),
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
      tooltip: { enabled: false, external },
    },
  };
  const summary = entries.map(([name, share]) => `${biomeShort(name)} ${formatShare(share)}`).join(', ');

  return (
    <div className={`biome-chart biome-chart--${size}`}>
      <div
        className="biome-chart__ring"
        role="img"
        aria-label={`Biome mix: ${summary}`}
        ref={ringRef}
        onPointerMove={trackPointer}
        onPointerDown={trackPointer}
        onMouseLeave={() => setTip(null)}
      >
        <Doughnut data={data} options={options} />
        {centerLabel && <div className="biome-chart__center">{centerLabel}</div>}
        {tip && <BiomeTip tip={tip} />}
      </div>
      {size === 'large' && (
        <ul className="biome-legend">
          {entries.map(([name, share]) => (
            <li key={name}>
              <span className="swatch" style={{ background: biomeColor(name) }} aria-hidden="true" />
              <span className="biome-legend__name">{biomeShort(name)}</span>
              <span className="biome-legend__pct">{formatShare(share)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BiomeChart;
