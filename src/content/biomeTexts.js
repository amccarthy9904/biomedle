// Guide text for each biome page (/biomes/<slug>), keyed by slug. Written for Biomedle; facts checked against
// RESOLVE / WWF ecoregion descriptions, in our own words. Tips must stay true to src/game/countryData.json and never name countries.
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
  'tropical-dry': {
    intro:
      'Tropical dry forests grow where it is warm all year but rain comes in one season. For several months almost no rain falls, and many of the trees drop their leaves to get through the drought.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Temperatures are tropical, but the year is split in two. In the wet season the forest is green and dense; in the dry season, which can last five to eight months, much of the canopy turns brown and bare, and sunlight reaches the floor. Total rainfall is often half that of a rainforest or less.',
          'The trees are shorter than in a rainforest and the canopy is more open. Fires and grazing can turn dry forest into scrub or savanna, and the boundary between them is often blurred.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Many trees flower in the dry season, when their bare branches make the blossoms easy for pollinators to find. Others store water in swollen trunks, like baobabs and bottle trees, or have thick bark that survives fire. Teak and other valuable hardwoods come from these forests.',
          'Animals follow the seasons: some migrate to wetter places, others breed when the rains return. Western Madagascar’s dry forests are home to many lemurs, and India’s dry forests shelter tigers, leopards and deer. Mexico’s Pacific dry forests hold an unusually high number of plants and animals found nowhere else.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The largest areas are in India and Southeast Asia, Mexico and Central America, Bolivia and parts of Brazil, western Madagascar and many tropical islands in the Caribbean and the Pacific.',
          'Dry forests have been cleared even more than rainforests, because the climate and soils suit farming and cattle. Only a small fraction of the original forest is left in many regions, which makes it one of the most threatened tropical biomes.',
        ],
      },
    ],
    tip: 'Several small islands are dry forest from coast to coast, so a ring that is all dry forest is mostly a question of size. Where it shares the ring with rainforest or savanna, think of the tropics with a strong dry season.',
  },

  'tropical-conifer': {
    intro:
      'Tropical pine forests are the rarest forest biome on the map: conifers, mostly pines, growing in warm places where you might expect broadleaf trees instead.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'These forests grow in the tropics and subtropics, usually where something makes life hard for broadleaf trees: a long dry season, poor sandy or rocky soil, frequent fire, or the cool air of mountains. Pines cope with all of these better than most tropical trees.',
          'Many are open woodlands of tall pines over grass, kept open by regular low fires. In the mountains they mix with oaks into pine–oak forests, often wrapped in cloud.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Mexico has more pine species than any other country, and its mountains also hold dozens of oaks. The forests are rich in orchids, bromeliads and mushrooms. Caribbean pine grows on sand and limestone across the lowlands of Central America and the Caribbean islands.',
          'The best-known visitors are monarch butterflies: each winter, millions fly from Canada and the United States to cluster on fir trees in a few mountain forests in central Mexico. The forests are also home to many hummingbirds, parrots and jays.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Most of this biome is in Mexico, Central America and the Caribbean, from the Sierra Madre mountains to the pine savannas of the Mosquito Coast and the pine islands of the Bahamas. Smaller areas grow in the Himalayan foothills, the mountains of the Philippines and Sumatra.',
        ],
      },
    ],
    tip: 'This biome is a tiny share of the world, so even a modest slice is a strong clue. Paired with rainforest and dry forest, it points to the Americas between Mexico and the Caribbean.',
  },

  'temperate-broadleaf': {
    intro:
      'Temperate broadleaf and mixed forests are the familiar woods of four seasons: oak, beech, maple and chestnut, green in summer, bright in autumn and bare in winter.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Winters are cold but not severe, summers are warm, and rain or snow falls through the year. That steady moisture and a long growing season make these forests tall and productive, and the fallen leaves build deep, fertile soils.',
          'Where winters get colder or soils poorer, conifers such as pine, fir and hemlock mix in, which is why the biome is called broadleaf and mixed.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'In spring, wildflowers carpet the forest floor before the trees leaf out and shade it. Typical trees include oak, beech, maple, birch, hickory, linden and chestnut; East Asia’s forests are especially rich, with many trees that also survive as garden plants elsewhere.',
          'Deer, wild boar, foxes, squirrels, badgers and black bears are common, along with woodpeckers, owls and many songbirds.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The biome covers much of Europe, eastern North America and East Asia, with smaller areas in southern Chile, New Zealand and southeastern Australia.',
          'Because the climate and soils are so good for farming, most of the original forest was cleared centuries ago. Much of what stands today is regrown forest among fields, towns and cities.',
        ],
      },
    ],
    tip: 'This is the largest biome in many countries, most of them in Europe. A ring mostly of broadleaf forest with a small conifer or Mediterranean slice is typical of Europe; with grassland or boreal forest beside it, look farther east.',
  },

  'temperate-conifer': {
    intro:
      'Temperate conifer forests are evergreen forests of pine, fir, spruce, cedar and redwood in mild or mountainous parts of the temperate zone. They include the tallest and the oldest trees on Earth.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Conifers win where summers are dry, soils are thin, or winters are snowy, as on many mountain ranges. On some coasts the opposite happens: very wet, mild weather produces temperate rainforest, with huge trees draped in moss.',
          'Winters are cool to cold, and in the mountains much of the year’s precipitation falls as snow.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Coast redwoods grow over 110 metres tall, and giant sequoias are the largest trees by volume. Bristlecone pines in the dry mountains of the western United States live for more than 4,000 years. In Europe, spruce, fir and larch cover the slopes of the Alps and Carpathians.',
          'Elk, mountain lions, bears, wolves and lynx roam these forests, and salmon returning upriver carry nutrients from the sea deep into the coastal forests. Woodpeckers, crossbills and owls depend on the old trees.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The largest areas are in western North America, from the Pacific Northwest and the Rockies down to the Sierra Nevada. Others cover European mountains such as the Alps, the Carpathians and the Balkans, the Himalaya, the mountains of China and Japan, and smaller patches around the Mediterranean.',
        ],
      },
    ],
    tip: 'In Europe this biome marks high mountains, and it is the largest slice in a few Alpine countries. A big conifer slice with broadleaf forest beside it often means Alpine terrain; with desert and grassland, think of western North America or Central Asia.',
  },

  boreal: {
    intro:
      'Boreal forest, also called taiga, is the great northern forest of spruce, pine, fir and larch that circles the globe below the Arctic. It is the largest forest biome on land.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Winters are long and very cold, often below −30 °C, and summers are short but can be warm. Snow covers the ground for half the year or more. Cold, waterlogged ground means dead plants rot slowly, so huge amounts of carbon are stored in the soil and in peat bogs.',
          'Wildfires are a natural part of the forest’s life. Many pines and spruces have cones that open in the heat of a fire, so a burned forest seeds itself again.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'A few conifer species dominate vast areas, with birch, aspen and willow in the gaps. In eastern Siberia, larches, conifers that drop their needles each autumn, survive cold that no evergreen could. The ground is covered with mosses, lichens and berries.',
          'Moose, wolves, lynx, brown bears and wolverines live here, along with reindeer and caribou in winter. Each summer, billions of songbirds arrive to nest, which has earned the boreal forest the name of North America’s bird nursery.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The boreal belt stretches across Alaska and Canada, Scandinavia and Finland, and the whole width of Russia. North of it lies tundra, south of it temperate forest or grassland.',
          'In this map the biome also includes some northern birch woodland and heath without tall conifers, so a few places look more open than the name suggests.',
        ],
      },
    ],
    tip: 'Only eight countries have more than a sliver of boreal forest, all of them far north. A big boreal slice narrows the field fast; the size hint and any tundra or temperate slice beside it do the rest.',
  },

  'tropical-grassland': {
    intro:
      'Savannas are warm grasslands dotted with trees, with a wet season and a long dry season. Together with tropical shrublands they cover more land than any other biome except deserts.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'It is warm all year. In the wet season the grass grows tall and green; in the dry season it turns gold, and fires sweep across the plains. Fire, grazing animals and the long drought stop the trees from closing into forest.',
          'The mix of grass and trees changes from place to place: from almost treeless plains to woodland with grass beneath, and to dry thorny shrubland at the desert edge.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Grasses grow back quickly after fire or grazing because their growing points sit near the ground. Trees such as acacias and baobabs survive with thick bark, deep roots and thorns. Brazil’s Cerrado is one of the richest savannas in the world for plants.',
          'African savannas hold the largest herds of big animals left on Earth: elephants, giraffes, zebras, wildebeest and buffalo, followed by lions, cheetahs and hyenas. Every year more than a million wildebeest migrate across the Serengeti and Maasai Mara following the rain.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Savannas cover huge parts of Africa south of the Sahara, the Cerrado of central Brazil, the Llanos of Venezuela and Colombia, northern Australia and parts of India.',
        ],
      },
    ],
    tip: 'Savanna is the largest slice in many countries, most of them in Africa. What sits beside it tells you where: rainforest points towards the equator, desert towards the dry edges of the tropics, and flooded grassland to a few big river basins.',
  },

  'temperate-grassland': {
    intro:
      'Temperate grasslands are the open plains of the middle latitudes: the prairies of North America, the steppes of Eurasia and the pampas of South America. Hot summers, cold winters and too little rain for forest keep them covered in grass.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'These grasslands lie far from the sea or in the rain shadow of mountains. Summers are warm to hot, winters can be bitterly cold, and the rain is moderate: more than in a desert, less than a forest needs. Drought, fire and grazing animals keep trees out.',
          'Grass roots reach deep and die back each year, building some of the darkest, most fertile soils on Earth. That is why most of these grasslands are now farmland.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Tall-grass prairie once grew higher than a person; drier short-grass steppe barely reaches the ankle. Wildflowers bloom among the grasses from spring to autumn.',
          'Bison once roamed the prairies in tens of millions, and saiga antelope and wild horses still cross the Central Asian steppe. Prairie dogs, marmots and other burrowing animals, hawks and eagles, and ground-nesting birds are typical.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The main areas are the Great Plains of North America, the steppe belt from Ukraine through Kazakhstan to Mongolia and northern China, the pampas of Argentina and Uruguay, and the Patagonian steppe.',
          'Temperate grassland is one of the least protected biomes. Most of the original prairie and much of the steppe has been ploughed for wheat, maize and other crops.',
        ],
      },
    ],
    tip: 'Temperate grassland is the largest slice in a handful of countries, all in the middle latitudes. Next to desert and mountain grassland it points to Central Asia or the Middle East; next to forest, think of the Americas or the eastern edge of Europe.',
  },

  'flooded-grassland': {
    intro:
      'Flooded grasslands are plains that are under water for part of every year. They are some of the richest places on Earth for birds, fish and big wildlife.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'The land is very flat, and when rivers rise or the rains come, water spreads across it for weeks or months. As the floods drain away the plains dry out, and in some places only scattered pools are left. The yearly rhythm of flood and drought shapes everything that lives there.',
          'Some flooded grasslands are inland river deltas and swamps; others are salt marshes and salt pans on dry coasts or in deserts.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Grasses, sedges, reeds and papyrus dominate, with water lilies and floating plants in the channels. Islands of trees grow on the slightly higher ground.',
          'The Pantanal has the highest density of jaguars in the world and huge numbers of caimans and capybaras. The Okavango Delta draws elephants, lechwe antelope and hippos, and the Sudd swamps host enormous herds of migrating antelope. Wading birds such as storks, herons and cranes gather in their thousands.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The best-known examples are the Pantanal in South America, the Okavango Delta in southern Africa, the Sudd on the White Nile, the inner Niger Delta, the Everglades in Florida and the Rann of Kutch in India. Smaller areas lie along the deltas and salt marshes of North Africa and the Middle East.',
        ],
      },
    ],
    tip: 'Flooded grassland is never the largest slice in any country, and only one country has more than a quarter of its land in it. Even a small slice is a useful clue: it means a big river basin, a delta or a salt marsh.',
  },

  'montane-grassland': {
    intro:
      'Mountain grasslands and shrublands grow high above the tree line on tropical and subtropical mountains and high plateaus, where it is too cold and windy for forest.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'The air is thin, the sunlight is strong, and the temperature can swing from frost at night to warm sun at midday. On tropical mountains this happens almost every day of the year, which people describe as “summer every day and winter every night.”',
          'Some of these grasslands are wet and misty, like the páramo of the northern Andes; others are dry and cold, like the high plateaus of Tibet and the Altiplano.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Plants here look strange. Giant lobelias and groundsels on the East African peaks and frailejones in the Andes grow as tall rosettes, with hairy leaves that protect them from frost and strong light. Cushion plants and tussock grasses hug the ground.',
          'Vicuñas and alpacas graze the Andes, yaks and Tibetan antelope the Tibetan Plateau. The Ethiopian Highlands are home to gelada monkeys and the Ethiopian wolf, found nowhere else. Many species live on a single mountain range, like islands in the sky.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The biome covers the Tibetan Plateau and the mountains of Central Asia, the high Andes, the Ethiopian Highlands, the high peaks of East Africa, the Drakensberg in southern Africa and the mountains of New Guinea.',
          'Mountain grasslands are a vital source of water: rain and snowmelt soaked up by their soils feed rivers that millions of people depend on downstream.',
        ],
      },
    ],
    tip: 'Mountain grassland appears in many rings but is the largest slice in only two countries. It usually means high ground; next to desert and temperate grassland, look to Central Asia, and next to rainforest or savanna, to the Andes or East Africa.',
  },

  mediterranean: {
    intro:
      'Mediterranean woodlands and scrub grow where summers are hot and dry and winters are mild and wet. The biome covers only a few percent of the land but holds a remarkable share of the world’s plant species.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Almost all the rain falls in winter, and summer brings months of drought and heat. This climate occurs in only five regions of the world, mostly on the western sides of continents, around 30 to 40 degrees from the equator.',
          'Fire is frequent, and many plants are adapted to it: some resprout from roots after burning, and some seeds only germinate after a fire.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Typical plants are small, tough-leaved evergreens that save water in the dry summer: olive, cork oak, holm oak, laurel, rosemary, lavender and thyme. Each region has its own scrub: maquis and garrigue around the Mediterranean, chaparral in California, matorral in Chile, fynbos in South Africa and kwongan in Australia.',
          'The Cape fynbos alone has about 9,000 plant species, most of them found nowhere else. Animals include tortoises, lizards, many birds of prey, wild goats and, in Australia, a remarkable number of honey-eating birds.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'The five regions are the Mediterranean Basin, California, central Chile, the southwestern tip of South Africa, and southwestern and southern Australia. The Mediterranean Basin is by far the largest.',
          'People have shaped these landscapes for thousands of years, with olive groves, vineyards and grazing, and today cities and farmland press hard on what is left.',
        ],
      },
    ],
    tip: 'Many small countries are entirely Mediterranean, so a ring that is all this biome is mostly a size question. A Mediterranean slice next to desert points to the edges of the five regions; next to broadleaf or conifer forest, think of southern Europe.',
  },

  mangroves: {
    intro:
      'Mangroves are forests that grow in the sea. Along warm, sheltered coasts, salt-tolerant trees stand in the tide, with their roots in salty mud that floods twice a day.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'Mangroves line tropical and subtropical shores, estuaries and river deltas, where waves are gentle and fine mud builds up. The water is salty, the mud holds little oxygen, and the tide rises and falls around the trees every day.',
          'They cover only a tiny share of the world’s land, but they protect coasts from storms and erosion, and their mud stores more carbon per hectare than almost any forest.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Mangrove trees have arching stilt roots that brace them in the mud, or roots that poke up like snorkels to breathe at low tide. Many push out salt through their leaves. Some release seedlings that have already sprouted on the parent tree and float away to take root elsewhere.',
          'The tangled roots are nurseries for young fish, crabs and shrimp, many of which later live on coral reefs or in the open sea. The Sundarbans of India and Bangladesh, the largest mangrove forest, is home to tigers that swim between islands. Mudskippers, fiddler crabs, herons and kingfishers are common everywhere.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Mangroves grow along tropical and subtropical coasts of the Americas, Africa, Asia and Australia: the deltas of South and Southeast Asia, West and East Africa, northern Australia, and the coasts of Central and South America and the Caribbean.',
          'Because the source map shows the main biome of each region, narrow mangrove strips are sometimes left out, and in a few places mapped mangroves were replaced with the nearest other biome where satellite images show none.',
        ],
      },
    ],
    tip: 'Mangroves are never the largest slice in any country, but they show up as a thin slice in dozens of rings. Even a few percent of mangroves points to a low tropical coastline, often a small coastal country or an island.',
  },

  'rock-ice': {
    intro:
      'Rock and ice is not a biome in the usual sense: it marks glaciers, ice caps and bare rock where almost nothing grows. The biome data labels these areas separately, and Biomedle shows them as their own slice.',
    sections: [
      {
        heading: 'What it is like',
        paras: [
          'These are the coldest and highest places on land: ice caps and valley glaciers, and the bare rock and scree of the highest peaks. Snow falls more than it melts, or the ground is too steep, cold and dry for soil to form.',
          'Glaciers are slow rivers of ice. They carve valleys, carry rock for long distances and, when they melt in summer, feed rivers far below.',
        ],
      },
      {
        heading: 'Plants and animals',
        paras: [
          'Life is sparse but not absent. Lichens grow on bare rock, and algae can colour snow pink or red in summer. Tiny ice worms live inside some glaciers, and springtails and mites survive in the cracks.',
          'Larger animals pass through rather than live there: mountain goats and snow leopards on rocky slopes, and birds that fly over high passes.',
        ],
      },
      {
        heading: 'Where it is found',
        paras: [
          'Most of the world’s ice is in Antarctica and Greenland, which are not among Biomedle’s 196 countries. Within them, rock and ice covers the ice caps of the North Atlantic, the Patagonian ice fields in the southern Andes, and the high Himalaya, Karakoram and Pamirs.',
          'The map shows the main biome of each region, so smaller glaciers, such as many in the Alps and Scandinavia, don’t appear. Mountain glaciers almost everywhere are shrinking as the climate warms.',
        ],
      },
    ],
    tip: 'Only five countries have more than a sliver of rock and ice, and even the largest share is only about a tenth of the land. A visible rock-and-ice slice means very high mountains or a northern ice cap.',
  },
};
