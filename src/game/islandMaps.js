// Scattered island countries whose map shows enlarged islands instead of true positions: the names to put on the map
// ([name, left %, top %], the label's centre) and the note for the caption. The image itself may hold only biome-coloured
// pixels, because the guess animation and the colourblind palette read every coloured pixel.
// Written from labels.json of the map scripts in biomedle_data; the positions must match the uploaded images.

export const ISLAND_MAPS = {
  'tuvalu': {
    note: 'Islands enlarged, not to scale.',
    labels: [
      ['Nanumea', 10.0, 46.2],
      ['Niutao', 30.0, 46.2],
      ['Nanumaga', 49.9, 46.2],
      ['Nui', 69.9, 46.2],
      ['Vaitupu', 89.9, 46.2],
      ['Nukufetau', 19.9, 96.2],
      ['Funafuti', 39.9, 96.2],
      ['Nukulaelae', 59.9, 96.2],
      ['Niulakita', 79.9, 96.2],
    ],
  },
  'maldives': {
    note: 'The island chain from north to south, in three parts.',
    labels: [
      ['North', 16.7, 97.7],
      ['Centre', 50.0, 97.7],
      ['South', 83.3, 97.7],
    ],
  },
  'marshall islands': {
    note: '12 of the larger atolls, enlarged, not to scale.',
    labels: [
      ['Enewetak', 12.5, 30.4],
      ['Bikini', 37.5, 30.4],
      ['Rongelap', 62.5, 30.4],
      ['Kwajalein', 87.5, 30.4],
      ['Wotje', 12.5, 63.7],
      ['Maloelap', 37.5, 63.7],
      ['Ailinglaplap', 62.5, 63.7],
      ['Majuro', 87.5, 63.7],
      ['Arno', 12.5, 97.1],
      ['Jaluit', 37.5, 97.1],
      ['Mili', 62.5, 97.1],
      ['Ebon', 87.5, 97.1],
    ],
  },
  'kiribati': {
    note: '12 of the larger islands, enlarged, not to scale.',
    labels: [
      ['Kiritimati', 12.5, 30.4],
      ['Tabuaeran', 37.5, 30.4],
      ['Teraina', 62.5, 30.4],
      ['Malden', 87.5, 30.4],
      ['Kanton', 12.5, 63.7],
      ['Butaritari', 37.5, 63.7],
      ['Abaiang', 62.5, 63.7],
      ['Tarawa', 87.5, 63.7],
      ['Abemama', 12.5, 97.1],
      ['Nonouti', 37.5, 97.1],
      ['Tabiteuea', 62.5, 97.1],
      ['Nikunau', 87.5, 97.1],
    ],
  },
  'mauritius': {
    note: 'Smaller islands enlarged, not to scale.',
    labels: [
      ['Mauritius', 34.1, 97.1],
      ['Rodrigues', 84.7, 28.6],
      ['Agalega', 84.7, 64.3],
      ['Cargados Carajos', 84.7, 97.1],
    ],
  },
  'palau': {
    note: 'Smaller islands enlarged, not to scale.',
    labels: [
      ['Main islands', 34.3, 97.1],
      ['Sonsorol', 85.7, 44.3],
      ['Tobi', 85.7, 77.1],
    ],
  },
  'micronesia, federated states of': {
    note: 'Main islands of the four states, not to scale.',
    labels: [
      ['Yap', 25.0, 47.3],
      ['Chuuk', 75.0, 47.3],
      ['Pohnpei', 25.0, 97.3],
      ['Kosrae', 75.0, 97.3],
    ],
  },
  'seychelles': {
    note: 'Main islands, enlarged, not to scale.',
    labels: [
      ['Inner Islands', 26.9, 58.7],
      ['Aldabra', 76.9, 50.7],
      ['Cosmoledo', 12.5, 97.3],
      ['Astove', 37.5, 97.3],
      ['Farquhar', 62.5, 97.3],
      ['Coëtivy', 87.5, 97.3],
    ],
  },
  'tonga': {
    note: 'Main islands, not to scale.',
    labels: [
      ['Tongatapu and ʻEua', 25.0, 57.3],
      ['Vavaʻu', 75.0, 57.3],
      ['Haʻapai', 12.5, 97.3],
      ['Tofua and Kao', 37.5, 97.3],
      ['Niuafoʻou', 62.5, 97.3],
      ['Niuatoputapu', 87.5, 97.3],
    ],
  },
};
