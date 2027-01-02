// Photo and short description for each RESOLVE biome, shown when a donut slice is hovered or tapped.
// Photos are public domain or CC0 from Wikimedia Commons (licence checked per file on 2026-12-29),
// cropped to 16:9 and stored in photos/biomes in four sizes: <img>.webp (640x360) and <img>-960, -1280 and -1600.webp.
// The site loads them from S3 (README "Biome photos"). Credits are listed on the About page.
import { IMAGE_BASE } from './api';

const C = 'https://commons.wikimedia.org/wiki/File:';

export const BIOME_INFO = {
  'Tropical & Subtropical Moist Broadleaf Forests': {
    short: 'Tropical rainforests',
    img: 'tropical-moist',
    blurb: 'Rainforests: warm and wet all year, with tall evergreen trees and more kinds of plants and animals than any other biome.',
    place: 'Swains Island, American Samoa',
    credit: 'United States Coast Guard',
    license: 'Public domain',
    source: `${C}Swains_Island_2.jpg`,
  },
  'Tropical & Subtropical Dry Broadleaf Forests': {
    short: 'Tropical dry forests',
    img: 'tropical-dry',
    blurb: 'Warm forests with a long dry season. Many trees drop their leaves to save water until the rains return.',
    place: 'Baobabs near Morondava, Madagascar',
    credit: 'Felana Rasoarimanana',
    license: 'CC0',
    source: `${C}All%C3%A9e_des_Baobabs,_2026.jpg`,
  },
  'Tropical & Subtropical Coniferous Forests': {
    short: 'Tropical pine forests',
    img: 'tropical-conifer',
    blurb: 'Warm pine and pine–oak forests, mostly in Mexico, Central America and the Caribbean, with smaller patches in tropical Asia.',
    place: 'Benguet pine, Bukidnon, Philippines',
    credit: 'Obsidian Soul',
    license: 'CC0',
    source: `${C}Pinus_kesiya_(Benguet_pine)_in_Bukidnon,_Philippines_01.jpg`,
  },
  'Temperate Broadleaf & Mixed Forests': {
    short: 'Temperate broadleaf forests',
    img: 'temperate-broadleaf',
    blurb: 'Forests of oak, beech, maple and similar trees that lose their leaves in autumn, with four clear seasons.',
    place: 'Beech forest, Oberauroff, Germany',
    credit: 'Gerda Arendt',
    license: 'CC0',
    source: `${C}Oberauroff,_trail_in_beech_forest,_foliage.jpg`,
  },
  'Temperate Conifer Forests': {
    short: 'Temperate conifer forests',
    img: 'temperate-conifer',
    blurb: 'Evergreen forests of pine, fir, spruce and redwood in cool climates, from dry mountains to rainy coasts.',
    place: 'Old-growth fir, Siuslaw National Forest, Oregon',
    credit: 'US Forest Service',
    license: 'Public domain',
    source: `${C}Siuslaw_National_Forest,_old_growth_fir_forest_(36445933062).jpg`,
  },
  'Boreal Forests/Taiga': {
    short: 'Boreal forest (taiga)',
    img: 'boreal',
    blurb: 'The cold northern forest of spruce, fir and larch. Winters are long and snowy, summers short.',
    place: 'Boreal forest, Alaska',
    credit: 'Bureau of Land Management Alaska',
    license: 'Public domain',
    source: `${C}Winter_trail_in_the_boreal_forest_(53771594416).jpg`,
  },
  'Tropical & Subtropical Grasslands, Savannas & Shrublands': {
    short: 'Savannas',
    img: 'tropical-grassland',
    blurb: 'Savannas: warm grasslands with scattered trees, a wet and a dry season, and big herds of grazing animals.',
    place: 'Elephants, Maasai Mara, Kenya',
    credit: 'Larry Li',
    license: 'CC0',
    source: `${C}Family_life_of_elephants_(Unsplash).jpg`,
  },
  'Temperate Grasslands, Savannas & Shrublands': {
    short: 'Temperate grasslands',
    img: 'temperate-grassland',
    blurb: 'Prairies, steppes and pampas: open grassland with hot summers, cold winters and few trees.',
    place: 'American bison under a rainbow',
    credit: 'US Fish & Wildlife Service, Mountain-Prairie Region',
    license: 'Public domain',
    source: `${C}American_Bison_with_Rainbow_(48804798767).jpg`,
  },
  'Flooded Grasslands & Savannas': {
    short: 'Flooded grasslands',
    img: 'flooded-grassland',
    blurb: 'Grasslands that flood for part of each year, such as river deltas and huge marshes, rich in birds and fish.',
    place: 'Okavango Delta, Botswana',
    credit: 'Richardk85',
    license: 'CC0',
    source: `${C}Okavango-delta-sunrise-april-2025.jpg`,
  },
  'Montane Grasslands & Shrublands': {
    short: 'Mountain grasslands',
    img: 'montane-grassland',
    blurb: 'High-mountain grasslands and shrubs above the tree line, cool and often misty, like the Andean páramo.',
    place: 'Páramo, Los Nevados National Park, Colombia',
    credit: 'Kamilo1986',
    license: 'CC0',
    source: `${C}Traves%C3%ADa_Parque_nacional_natural_Los_Nevado_en_Colombia._Ruta_El_Cedral_%E2%80%93_Laguna_del_Ot%C3%BAn_%E2%80%93_Nevado_de_Santa_Isabel._09.jpg`,
  },
  Tundra: {
    short: 'Tundra',
    img: 'tundra',
    blurb: 'Treeless land in the far north, with frozen ground below and low mosses, grasses and shrubs on top.',
    place: 'Mulgrave Hills, Cape Krusenstern, Alaska',
    credit: 'US National Park Service',
    license: 'Public domain',
    source: `${C}Tundra_and_Mulgrave_Hills_(933fedb0-1dd8-b71c-079d-bd390237f5f2).jpg`,
  },
  'Mediterranean Forests, Woodlands & Scrub': {
    short: 'Mediterranean woodlands',
    img: 'mediterranean',
    blurb: 'Hot, dry summers and mild, wet winters. Tough evergreen shrubs and small trees, adapted to fire.',
    place: 'Chaparral, Wildomar, California',
    credit: 'Z3lvs',
    license: 'CC0',
    source: `${C}California_Coastal_Sage_Scrub_and_Chaparral_in_Wildomar_1.jpg`,
  },
  'Deserts & Xeric Shrublands': {
    short: 'Deserts',
    img: 'desert',
    blurb: 'Very dry land with little rain each year: sand and rock deserts, and sparse shrubs that survive drought.',
    place: 'Sand dunes',
    credit: 'Keith Hardy',
    license: 'CC0',
    source: `${C}Hiking_Through_Sand_Dunes_(Unsplash).jpg`,
  },
  Mangroves: {
    short: 'Mangroves',
    img: 'mangroves',
    blurb: 'Salt-tolerant forests on tropical coasts, with roots in the tide. They shelter young fish and protect shores.',
    place: 'Kanyakumari district, India',
    credit: 'Bharmitha Selvaraj',
    license: 'CC0',
    source: `${C}Mangrove_forest_in_kanyakumari_district.jpg`,
  },
  'N/A': {
    short: 'Rock and ice',
    img: 'rock-ice',
    blurb: 'Glaciers, ice caps and bare rock with almost no plant life.',
    place: 'Perito Moreno Glacier, Argentina',
    credit: 'Stch2022',
    license: 'CC0',
    source: `${C}Looking_out_from_the_observation_deck_of_the_Perito_Moreno_Glacier_in_Los_Glaciers_National_Park_in_Southern_Argentine_Patagonia.jpg`,
  },
};

export const biomeInfo = (name) => BIOME_INFO[name];
/** Short everyday name, e.g. 'Savannas' for 'Tropical & Subtropical Grasslands, Savannas & Shrublands'. */
export const biomeShort = (name) => BIOME_INFO[name]?.short || name;
/** URL slug of the biome's guide page (/biomes/<slug>); same as its photo's file name. */
export const biomeSlug = (name) => BIOME_INFO[name]?.img;
export const biomePath = (name) => (BIOME_INFO[name] ? `/biomes/${BIOME_INFO[name].img}` : null);
/** Data key ('Tundra', 'N/A', …) for a slug, or undefined. */
export const biomeBySlug = (slug) => Object.keys(BIOME_INFO).find((k) => BIOME_INFO[k].img === slug);
/** The biome with the largest share in a { biome: share } map. */
export const mainBiome = (biomes) =>
  Object.entries(biomes || {}).reduce((best, e) => (!best || e[1] > best[1] ? e : best), null)?.[0];
// Photos are served like the map images: from S3 through CloudFront, not from Amplify.
const photoUrl = (img, width) => `${IMAGE_BASE}/biomes/${img}${width === 640 ? '' : `-${width}`}.webp`;
export const PHOTO_WIDTHS = [640, 960, 1280, 1600];
export const biomeImage = (name) => (BIOME_INFO[name] ? photoUrl(BIOME_INFO[name].img, 640) : null);
/** srcset with every photo size, so the browser picks the smallest one that is sharp for the space and screen. */
export const biomeImageSet = (name) =>
  (BIOME_INFO[name] ? PHOTO_WIDTHS.map((w) => `${photoUrl(BIOME_INFO[name].img, w)} ${w}w`).join(', ') : undefined);
