// Guide text for each biome page (/biomes/<slug>), keyed by slug. Written for Biomedle; facts checked against
// RESOLVE / WWF ecoregion descriptions, in our own words. Drafts for review: only some biomes have text so far.
// sections: [{ heading, paras: [string] }]; tip: one short paragraph on reading the biome in the puzzle.

export const BIOME_TEXTS = {
  tundra: {
    intro:
      'Tundra is the treeless land of the far north and the high mountains, where summers are too short and cold for trees to grow. For most of the year it is frozen; for a few weeks it turns green, wet and loud with birds.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Winters are long and dark, and the warmest month usually stays below about 10 °C. Under the surface, much of the ground is permafrost: soil that stays frozen all year. In summer only the top layer thaws, and because water can’t drain into the frozen ground below, the land fills with ponds, bogs and shallow lakes.',
          'Precipitation is low, often as little as in a desert, but the cold slows evaporation, so the tundra is rarely dry underfoot. Strong winds and a thin snow cover keep plants low to the ground.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Instead of trees there are mosses, lichens, sedges, grasses and dwarf shrubs such as willow and birch that grow only ankle-high. Many plants flower and set seed in a few weeks, and some grow in tight cushions that trap warmth.',
          'Caribou and reindeer migrate across it in huge herds, grazing on lichen. Musk oxen, Arctic foxes, lemmings and snowy owls live there all year. Each summer millions of geese, ducks and shorebirds arrive to nest, feeding on the swarms of insects that hatch from the meltwater pools.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Most tundra rings the Arctic Ocean, across the northern edges of North America, Europe and Asia, and along the coasts of Greenland. North of it lies ice; south of it the land slowly fills with stunted trees and becomes boreal forest. Similar treeless land above the tree line on high mountains is called alpine tundra; this map counts most of that alpine land as mountain grasslands instead.',
          'Tundra is changing fast. The Arctic is warming several times faster than the global average, permafrost is thawing, and shrubs are spreading north into what was open tundra.',
        ],
      },
    ],
    tip: 'Tundra is rare: only six countries have more than a sliver of it, all far north. Next to a big slice of boreal forest it points to a large northern country; without forest beside it, lean on the size hint.',
  },

  'tropical-moist': {
    intro:
      'Tropical rainforests are warm and wet all year, with no real winter and no long dry season. They cover a small part of the Earth’s land but hold more kinds of plants and animals than any other biome.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Temperatures stay around 25 to 30 °C through the year, and rain falls in most months, often more than two metres a year. The air is humid, and the forest makes much of its own rain: water taken up by the trees evaporates from their leaves and falls again nearby.',
          'The forest grows in layers. A few giant trees stand above a closed canopy 30 to 45 metres up, which takes most of the sunlight. Below it are smaller trees, palms and shrubs, and a dim forest floor where little grows except seedlings waiting for a gap.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'A single hectare can hold hundreds of tree species. Vines climb toward the light, and orchids, ferns and bromeliads grow on branches high above the ground. The soils are often poor: nutrients are held in the living plants and recycled quickly as leaves fall and rot.',
          'Most animals live in the canopy: monkeys, sloths, tree frogs, parrots, toucans and countless insects. On the ground there are jaguars, tapirs, okapis or tigers depending on the continent. Many species live in only one small area, which is why clearing a patch of rainforest can wipe out a species entirely.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Rainforests grow in a band near the equator: the Amazon and Congo basins, Central America, West Africa, Southeast Asia, New Guinea and northeast Australia, and on many tropical islands. This biome also includes cloud forests on tropical mountains, which are cooler but wrapped in mist most of the year.',
          'Large areas have been cleared for farming, cattle and plantations, but the biggest blocks, especially in the Amazon and the Congo, are still among the largest wild places on Earth.',
        ],
      },
    ],
    tip: 'Rainforest is the largest biome in more countries than any other. If it fills most of the ring, look near the equator, and use the size hint: small rainforest islands and huge rainforest countries look alike on the chart.',
  },

  desert: {
    intro:
      'Deserts and dry shrublands are places where far more water could evaporate than ever falls as rain. They are the largest land biome on Earth, and not all of them are hot or sandy.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Most deserts get less than 250 mm of rain a year, and some get almost none for years at a time. With little cloud or moisture in the air, days can be very hot and nights cold. Cold deserts, in the interiors of continents, have freezing winters and snow.',
          'Sand dunes cover only part of the world’s deserts. Much more is gravel plains, bare rock, salt flats and dry hills dotted with shrubs. The word xeric in the full biome name means adapted to dryness.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Desert plants save water in different ways: cacti and other succulents store it in thick stems, shrubs drop their leaves in drought, and many small plants survive as seeds that sprout, flower and die within weeks after a rare rain. Roots spread wide just below the surface or reach deep for groundwater.',
          'Many animals avoid the heat by being active at night or living in burrows. Camels, oryx and addax can go a long time without drinking. Kangaroo rats and jerboas get almost all their water from seeds. Lizards, snakes, scorpions and beetles are common; some beetles in the Namib drink fog that condenses on their backs.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'A belt of deserts lies around 20 to 30 degrees north and south of the equator, where dry air sinks: the Sahara, the Arabian Peninsula, the Thar, the Kalahari and Namib, and the Australian interior. Others form in the rain shadow of mountains, such as the deserts of Central Asia and western North America, or along cold coasts, such as the Atacama.',
        ],
      },
    ],
    tip: 'Deserts cover more land than any other biome in the puzzle. A ring that is mostly desert can be anywhere from North Africa to Central Asia, so lean on the other slices: a little mountain grassland, savanna or Mediterranean woodland tells you which edge of the desert belt you are on.',
  },
};
