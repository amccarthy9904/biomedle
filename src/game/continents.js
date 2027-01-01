// Continent of each of the 197 countries in countries.js, for the continent achievements.
// Six continents; the Americas split into North (with Central America and the Caribbean) and South.
// Transcontinental choices: Russia and Cyprus count as Europe; Türkiye, Georgia, Armenia, Azerbaijan and
// Kazakhstan as Asia; Egypt as Africa. continents.test.js checks that every country has exactly one.

export const CONTINENTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];

const LISTS = {
  Africa: [
    'algeria', 'angola', 'benin', 'botswana', 'burkina faso', 'burundi', 'cabo verde', 'cameroon',
    'central african republic', 'chad', 'comoros', 'congo', 'congo, democratic republic of the', "côte d'ivoire",
    'djibouti', 'egypt', 'equatorial guinea', 'eritrea', 'eswatini', 'ethiopia', 'gabon', 'gambia', 'ghana',
    'guinea', 'guinea-bissau', 'kenya', 'lesotho', 'liberia', 'libya', 'madagascar', 'malawi', 'mali',
    'mauritania', 'mauritius', 'morocco', 'mozambique', 'namibia', 'niger', 'nigeria', 'rwanda',
    'sao tome and principe', 'senegal', 'seychelles', 'sierra leone', 'somalia', 'south africa', 'south sudan',
    'sudan', 'tanzania, united republic of', 'togo', 'tunisia', 'uganda', 'zambia', 'zimbabwe',
  ],
  Asia: [
    'afghanistan', 'armenia', 'azerbaijan', 'bahrain', 'bangladesh', 'bhutan', 'brunei darussalam', 'cambodia',
    'china', 'georgia', 'india', 'indonesia', 'iran, islamic republic of', 'iraq', 'israel', 'japan', 'jordan',
    'kazakhstan', "korea, democratic people's republic of", 'korea, republic of', 'kuwait', 'kyrgyzstan',
    "lao people's democratic republic", 'lebanon', 'malaysia', 'maldives', 'mongolia', 'myanmar', 'nepal', 'oman',
    'pakistan', 'palestine, state of', 'philippines', 'qatar', 'saudi arabia', 'singapore', 'sri lanka',
    'syrian arab republic', 'taiwan, province of china', 'tajikistan', 'thailand', 'timor-leste', 'türkiye',
    'turkmenistan', 'united arab emirates', 'uzbekistan', 'viet nam', 'yemen',
  ],
  Europe: [
    'albania', 'andorra', 'austria', 'belarus', 'belgium', 'bosnia and herzegovina', 'bulgaria', 'croatia',
    'cyprus', 'czechia', 'denmark', 'estonia', 'finland', 'france', 'germany', 'greece', 'holy see', 'hungary',
    'iceland', 'ireland', 'italy', 'kosovo', 'latvia', 'liechtenstein', 'lithuania', 'luxembourg', 'malta',
    'moldova, republic of', 'monaco', 'montenegro', 'netherlands', 'north macedonia', 'norway', 'poland',
    'portugal', 'romania', 'russia', 'san marino', 'serbia', 'slovakia', 'slovenia', 'spain', 'sweden',
    'switzerland', 'ukraine', 'united kingdom of great britain and northern ireland',
  ],
  'North America': [
    'antigua and barbuda', 'bahamas', 'barbados', 'belize', 'canada', 'costa rica', 'cuba', 'dominica',
    'dominican republic', 'el salvador', 'grenada', 'guatemala', 'haiti', 'honduras', 'jamaica', 'mexico',
    'nicaragua', 'panama', 'saint kitts and nevis', 'saint lucia', 'saint vincent and the grenadines',
    'trinidad and tobago', 'united states of america',
  ],
  'South America': [
    'argentina', 'bolivia, plurinational state of', 'brazil', 'chile', 'colombia', 'ecuador', 'guyana',
    'paraguay', 'peru', 'suriname', 'uruguay', 'venezuela, bolivarian republic of',
  ],
  Oceania: [
    'australia', 'fiji', 'kiribati', 'marshall islands', 'micronesia, federated states of', 'nauru',
    'new zealand', 'palau', 'papua new guinea', 'samoa', 'solomon islands', 'tonga', 'tuvalu', 'vanuatu',
  ],
};

export const CONTINENT_COUNTRIES = LISTS;

export const CONTINENT_OF = new Map(
  Object.entries(LISTS).flatMap(([continent, keys]) => keys.map((k) => [k, continent])),
);
