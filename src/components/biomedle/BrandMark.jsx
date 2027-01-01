import React from 'react';

// The Biomedle ring logo (brand/make_svgs.py): desert, grassland, forest and tundra slices, no gaps.
const SLICES = [
  ['#FA647F', 'M32.000 1.000A31 31 0 0 1 54.598 53.221L43.080 42.405A15.2 15.2 0 0 0 32.000 16.800Z'],
  ['#F6FC38', 'M54.598 53.221A31 31 0 0 1 15.389 58.174L23.855 44.834A15.2 15.2 0 0 0 43.080 42.405Z'],
  ['#2FA32B', 'M15.389 58.174A31 31 0 0 1 2.517 22.420L17.544 27.303A15.2 15.2 0 0 0 23.855 44.834Z'],
  ['#4C82B6', 'M2.517 22.420A31 31 0 0 1 32.000 1.000L32.000 16.800A15.2 15.2 0 0 0 17.544 27.303Z'],
];

const BrandMark = ({ size = 28, className }) => (
  <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
    {SLICES.map(([fill, d]) => (
      <path key={fill} fill={fill} d={d} />
    ))}
  </svg>
);

export default BrandMark;
