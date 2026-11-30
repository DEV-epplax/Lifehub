import type {
  CountryMilitaryInfo,
  CountryMonument,
  CountryNationalSymbols,
  CountryPopularPlace,
  CountrySeasonsInfo,
  CountryStateDivision,
} from '../src/types/countries.ts';

export interface CuratedCountryEnrichment {
  governmentType?: string;
  drivingSide?: string;
  totalStatesCount?: number;
  divisionLabel?: string;
  states?: CountryStateDivision[];
  monuments?: CountryMonument[];
  popularPlaces?: CountryPopularPlace[];
  military?: CountryMilitaryInfo;
  seasons?: CountrySeasonsInfo;
  nationalSymbols?: CountryNationalSymbols;
}

const CURATED_COUNTRIES: Record<string, CuratedCountryEnrichment> = {
  IND: {
    governmentType: 'Federal Parliamentary Constitutional Republic',
    drivingSide: 'Left',
    totalStatesCount: 36,
    divisionLabel: '28 States & 8 Union Territories',
    nationalSymbols: {
      anthem: 'Jana Gana Mana',
      animal: 'Bengal Tiger',
      bird: 'Indian Peacock',
      flower: 'Lotus',
      emblem: 'Lion Capital of Ashoka',
    },
    monuments: [
      { name: 'Taj Mahal', location: 'Agra, Uttar Pradesh', note: 'UNESCO World Heritage white marble mausoleum built in the 17th century.' },
      { name: 'Red Fort (Lal Qila)', location: 'New Delhi', note: 'Historic 17th-century sandstone fort complex and site of Independence Day addresses.' },
      { name: 'Qutub Minar', location: 'New Delhi', note: '72.5-metre brick minaret and UNESCO World Heritage complex.' },
      { name: 'Hawa Mahal', location: 'Jaipur, Rajasthan', note: 'Iconic five-storey pink sandstone palace facade with 953 jharokha windows.' },
      { name: 'Gateway of India', location: 'Mumbai, Maharashtra', note: 'Basalt waterfront arch monument overlooking the Arabian Sea.' },
      { name: 'Konark Sun Temple', location: 'Konark, Odisha', note: '13th-century stone temple shaped like a colossal solar chariot.' },
    ],
    popularPlaces: [
      { name: 'Jaipur & Udaipur', type: 'Heritage Cities', note: 'Royal forts, lakeside palaces, and desert architecture in Rajasthan.' },
      { name: 'Kerala Backwaters (Alleppey)', type: 'Nature & Waterways', note: 'Lush network of lagoons, canals, and traditional houseboats.' },
      { name: 'Varanasi Ghats', type: 'Cultural & Spiritual', note: 'Ancient riverside steps along the Ganga renowned for evening aarti.' },
      { name: 'Leh–Ladakh', type: 'Highland & Adventure', note: 'High-altitude Himalayan passes, alpine lakes, and Buddhist monasteries.' },
      { name: 'Goa Coastline', type: 'Beaches', note: 'Arabian Sea beaches, Portuguese-era churches, and coastal towns.' },
      { name: 'Munnar & Coorg', type: 'Hill Stations', note: 'Misty Western Ghats tea and coffee plantations.' },
    ],
    military: {
      branchSummary: 'Indian Armed Forces (Ministry of Defence)',
      branches: ['Indian Army', 'Indian Navy', 'Indian Air Force', 'Indian Coast Guard'],
      serviceType: 'All-volunteer professional military force',
      defenseNote:
        'Ranks among the world’s largest standing militaries with mountain warfare corps, a blue-water navy with aircraft carriers, multi-role air combat squadrons, and a strategic nuclear triad.',
    },
    seasons: {
      climateZone: 'Tropical Monsoon & Alpine (North) / Tropical Wet-Dry (South)',
      hemisphere: 'Northern Hemisphere',
      overview: 'Climate ranges from Himalayan alpine cold in the north to tropical coastal warmth in the south, shaped strongly by the Southwest Monsoon.',
      seasons: [
        { name: 'Winter (Shishir)', months: 'December – February', summary: 'Cool, dry days across northern plains (5°C–22°C); mild along southern coasts.' },
        { name: 'Summer (Grishma)', months: 'March – May', summary: 'Hot and dry across central and northern India; pleasant in hill stations.' },
        { name: 'Monsoon (Varsha)', months: 'June – September', summary: 'Southwest monsoon brings widespread rains critical for rivers and agriculture.' },
        { name: 'Post-Monsoon / Autumn (Sharad)', months: 'October – November', summary: 'Clear skies, lower humidity, and northeast retreating monsoon over Tamil Nadu.' },
      ],
    },
    states: [
      { name: 'Andhra Pradesh', capital: 'Amaravati', kind: 'State' },
      { name: 'Arunachal Pradesh', capital: 'Itanagar', kind: 'State' },
      { name: 'Assam', capital: 'Dispur', kind: 'State' },
      { name: 'Bihar', capital: 'Patna', kind: 'State' },
      { name: 'Chhattisgarh', capital: 'Raipur', kind: 'State' },
      { name: 'Goa', capital: 'Panaji', kind: 'State' },
      { name: 'Gujarat', capital: 'Gandhinagar', kind: 'State' },
      { name: 'Haryana', capital: 'Chandigarh', kind: 'State' },
      { name: 'Himachal Pradesh', capital: 'Shimla / Dharamshala (Winter)', kind: 'State' },
      { name: 'Jharkhand', capital: 'Ranchi', kind: 'State' },
      { name: 'Karnataka', capital: 'Bengaluru', kind: 'State' },
      { name: 'Kerala', capital: 'Thiruvananthapuram', kind: 'State' },
      { name: 'Madhya Pradesh', capital: 'Bhopal', kind: 'State' },
      { name: 'Maharashtra', capital: 'Mumbai / Nagpur (Winter)', kind: 'State' },
      { name: 'Manipur', capital: 'Imphal', kind: 'State' },
      { name: 'Meghalaya', capital: 'Shillong', kind: 'State' },
      { name: 'Mizoram', capital: 'Aizawl', kind: 'State' },
      { name: 'Nagaland', capital: 'Kohima', kind: 'State' },
      { name: 'Odisha', capital: 'Bhubaneswar', kind: 'State' },
      { name: 'Punjab', capital: 'Chandigarh', kind: 'State' },
      { name: 'Rajasthan', capital: 'Jaipur', kind: 'State' },
      { name: 'Sikkim', capital: 'Gangtok', kind: 'State' },
      { name: 'Tamil Nadu', capital: 'Chennai', kind: 'State' },
      { name: 'Telangana', capital: 'Hyderabad', kind: 'State' },
      { name: 'Tripura', capital: 'Agartala', kind: 'State' },
      { name: 'Uttar Pradesh', capital: 'Lucknow', kind: 'State' },
      { name: 'Uttarakhand', capital: 'Dehradun / Gairsain (Summer)', kind: 'State' },
      { name: 'West Bengal', capital: 'Kolkata', kind: 'State' },
      { name: 'Andaman & Nicobar Islands', capital: 'Sri Vijaya Puram (Port Blair)', kind: 'Union Territory' },
      { name: 'Chandigarh', capital: 'Chandigarh', kind: 'Union Territory' },
      { name: 'Dadra & Nagar Haveli and Daman & Diu', capital: 'Daman', kind: 'Union Territory' },
      { name: 'Delhi (NCT)', capital: 'New Delhi', kind: 'Union Territory' },
      { name: 'Jammu & Kashmir', capital: 'Srinagar (Summer) / Jammu (Winter)', kind: 'Union Territory' },
      { name: 'Ladakh', capital: 'Leh', kind: 'Union Territory' },
      { name: 'Lakshadweep', capital: 'Kavaratti', kind: 'Union Territory' },
      { name: 'Puducherry', capital: 'Puducherry', kind: 'Union Territory' },
    ],
  },

  USA: {
    governmentType: 'Federal Presidential Constitutional Republic',
    drivingSide: 'Right',
    totalStatesCount: 50,
    divisionLabel: '50 States & 1 Federal District',
    nationalSymbols: { anthem: 'The Star-Spangled Banner', animal: 'American Bison', bird: 'Bald Eagle', flower: 'Rose' },
    monuments: [
      { name: 'Statue of Liberty', location: 'New York Harbor', note: 'Copper neoclassical sculpture symbolizing freedom and friendship.' },
      { name: 'Lincoln Memorial', location: 'Washington, D.C.', note: 'Neoclassical temple overlooking the National Mall Reflecting Pool.' },
      { name: 'Mount Rushmore', location: 'South Dakota', note: 'Granite mountain sculpture depicting four US presidents.' },
      { name: 'Golden Gate Bridge', location: 'San Francisco, California', note: 'Art Deco suspension bridge spanning the Golden Gate strait.' },
    ],
    popularPlaces: [
      { name: 'Grand Canyon National Park', type: 'Natural Wonder', note: 'Mile-deep Colorado River gorge in Arizona.' },
      { name: 'New York City', type: 'Metropolis', note: 'Times Square, Central Park, Broadway, and world museums.' },
      { name: 'Yellowstone National Park', type: 'National Park', note: 'Geothermal geysers including Old Faithful and alpine wildlife.' },
      { name: 'Yosemite Valley', type: 'National Park', note: 'Granite cliffs, sequoia groves, and waterfalls in California.' },
    ],
    military: {
      branchSummary: 'United States Armed Forces (Department of Defense)',
      branches: ['U.S. Army', 'U.S. Navy', 'U.S. Air Force', 'U.S. Marine Corps', 'U.S. Space Force', 'U.S. Coast Guard'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Global power-projection capability across land, sea, air, cyber, and space domains.',
    },
    seasons: {
      climateZone: 'Continental, Temperate, Subtropical & Arid (Diverse)',
      hemisphere: 'Northern Hemisphere',
      overview: 'Spans Arctic tundra in Alaska, temperate coasts, arid Southwest deserts, and tropical Hawaii/South Florida.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Warming temperatures, cherry blossoms in D.C., and mountain snowmelt.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm to hot across most states; peak national park travel season.' },
        { name: 'Autumn', months: 'September – November', summary: 'Crisp air and vibrant fall foliage across New England and the Midwest.' },
        { name: 'Winter', months: 'December – February', summary: 'Snow across northern/mountain states; mild in Florida, California, and Hawaii.' },
      ],
    },
    states: [
      { name: 'Alabama', capital: 'Montgomery' }, { name: 'Alaska', capital: 'Juneau' },
      { name: 'Arizona', capital: 'Phoenix' }, { name: 'Arkansas', capital: 'Little Rock' },
      { name: 'California', capital: 'Sacramento' }, { name: 'Colorado', capital: 'Denver' },
      { name: 'Connecticut', capital: 'Hartford' }, { name: 'Delaware', capital: 'Dover' },
      { name: 'Florida', capital: 'Tallahassee' }, { name: 'Georgia', capital: 'Atlanta' },
      { name: 'Hawaii', capital: 'Honolulu' }, { name: 'Idaho', capital: 'Boise' },
      { name: 'Illinois', capital: 'Springfield' }, { name: 'Indiana', capital: 'Indianapolis' },
      { name: 'Iowa', capital: 'Des Moines' }, { name: 'Kansas', capital: 'Topeka' },
      { name: 'Kentucky', capital: 'Frankfort' }, { name: 'Louisiana', capital: 'Baton Rouge' },
      { name: 'Maine', capital: 'Augusta' }, { name: 'Maryland', capital: 'Annapolis' },
      { name: 'Massachusetts', capital: 'Boston' }, { name: 'Michigan', capital: 'Lansing' },
      { name: 'Minnesota', capital: 'Saint Paul' }, { name: 'Mississippi', capital: 'Jackson' },
      { name: 'Missouri', capital: 'Jefferson City' }, { name: 'Montana', capital: 'Helena' },
      { name: 'Nebraska', capital: 'Lincoln' }, { name: 'Nevada', capital: 'Carson City' },
      { name: 'New Hampshire', capital: 'Concord' }, { name: 'New Jersey', capital: 'Trenton' },
      { name: 'New Mexico', capital: 'Santa Fe' }, { name: 'New York', capital: 'Albany' },
      { name: 'North Carolina', capital: 'Raleigh' }, { name: 'North Dakota', capital: 'Bismarck' },
      { name: 'Ohio', capital: 'Columbus' }, { name: 'Oklahoma', capital: 'Oklahoma City' },
      { name: 'Oregon', capital: 'Salem' }, { name: 'Pennsylvania', capital: 'Harrisburg' },
      { name: 'Rhode Island', capital: 'Providence' }, { name: 'South Carolina', capital: 'Columbia' },
      { name: 'South Dakota', capital: 'Pierre' }, { name: 'Tennessee', capital: 'Nashville' },
      { name: 'Texas', capital: 'Austin' }, { name: 'Utah', capital: 'Salt Lake City' },
      { name: 'Vermont', capital: 'Montpelier' }, { name: 'Virginia', capital: 'Richmond' },
      { name: 'Washington', capital: 'Olympia' }, { name: 'West Virginia', capital: 'Charleston' },
      { name: 'Wisconsin', capital: 'Madison' }, { name: 'Wyoming', capital: 'Cheyenne' },
      { name: 'District of Columbia', capital: 'Washington, D.C.', kind: 'Federal District' },
    ],
  },

  GBR: {
    governmentType: 'Unitary Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 4,
    divisionLabel: '4 Constituent Nations',
    nationalSymbols: { anthem: 'God Save the King', animal: 'Lion', flower: 'Tudor Rose (England) / Thistle (Scotland)' },
    monuments: [
      { name: 'Big Ben & Palace of Westminster', location: 'London', note: 'Gothic Revival Houses of Parliament and Elizabeth Tower clock.' },
      { name: 'Stonehenge', location: 'Wiltshire', note: 'Prehistoric Neolithic ring of standing stones.' },
      { name: 'Tower of London', location: 'London', note: 'Historic riverside castle housing the Crown Jewels.' },
      { name: 'Edinburgh Castle', location: 'Edinburgh, Scotland', note: 'Fortress perched atop volcanic Castle Rock.' },
    ],
    popularPlaces: [
      { name: 'London', type: 'Capital & Culture', note: 'Buckingham Palace, British Museum, and West End.' },
      { name: 'Scottish Highlands', type: 'Nature', note: 'Loch Ness, Glencoe valleys, and rugged peaks.' },
      { name: 'Lake District', type: 'National Park', note: 'Glacial lakes and fells in northwest England.' },
      { name: 'Bath & Cotswolds', type: 'Heritage', note: 'Roman baths and honey-colored limestone villages.' },
    ],
    military: {
      branchSummary: 'His Majesty’s Armed Forces',
      branches: ['British Army', 'Royal Navy', 'Royal Air Force'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Equipped with Queen Elizabeth-class aircraft carriers, nuclear deterrent submarines, and NATO expeditionary units.',
    },
    seasons: {
      climateZone: 'Temperate Maritime',
      hemisphere: 'Northern Hemisphere',
      overview: 'Mild temperatures year-round moderated by the North Atlantic Gulf Stream, with frequent light rain.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Blooming gardens, crisp mornings, 8°C–16°C.' },
        { name: 'Summer', months: 'June – August', summary: 'Long daylight hours until late evening, mild to warm 16°C–25°C.' },
        { name: 'Autumn', months: 'September – November', summary: 'Golden woodland foliage with breezy coastal weather.' },
        { name: 'Winter', months: 'December – February', summary: 'Cool, overcast days around 2°C–8°C; snow common in the Scottish Highlands.' },
      ],
    },
    states: [
      { name: 'England', capital: 'London', kind: 'Constituent Country' },
      { name: 'Scotland', capital: 'Edinburgh', kind: 'Constituent Country' },
      { name: 'Wales', capital: 'Cardiff', kind: 'Constituent Country' },
      { name: 'Northern Ireland', capital: 'Belfast', kind: 'Constituent Country' },
    ],
  },

  JPN: {
    governmentType: 'Unitary Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 47,
    divisionLabel: '47 Prefectures (Representative Regions)',
    nationalSymbols: { anthem: 'Kimigayo', bird: 'Green Pheasant', flower: 'Cherry Blossom (Sakura) & Chrysanthemum' },
    monuments: [
      { name: 'Mount Fuji', location: 'Honshu (Shizuoka / Yamanashi)', note: 'Japan’s highest volcanic peak (3,776 m) and sacred cultural icon.' },
      { name: 'Fushimi Inari Taisha', location: 'Kyoto', note: 'Mountain shrine famous for thousands of vermilion torii gates.' },
      { name: 'Himeji Castle', location: 'Hyogo', note: 'Finest surviving example of feudal Japanese white castle architecture.' },
      { name: 'Itsukushima Shrine', location: 'Miyajima, Hiroshima', note: 'Floating crimson torii gate standing in the Seto Inland Sea.' },
    ],
    popularPlaces: [
      { name: 'Tokyo', type: 'Metropolis', note: 'Shibuya Crossing, Asakusa Senso-ji, Akihabara, and skyline towers.' },
      { name: 'Kyoto & Nara', type: 'Ancient Capitals', note: 'Zen temples, geisha districts, and free-roaming deer parks.' },
      { name: 'Osaka', type: 'Culinary Capital', note: 'Dotonbori street food, neon canals, and Osaka Castle.' },
      { name: 'Hokkaido (Sapporo)', type: 'Nature & Winter', note: 'Powder ski slopes, hot springs (onsen), and summer flower fields.' },
    ],
    military: {
      branchSummary: 'Japan Self-Defense Forces (JSDF)',
      branches: ['Ground Self-Defense Force (JGSDF)', 'Maritime Self-Defense Force (JMSDF)', 'Air Self-Defense Force (JASDF)'],
      serviceType: 'All-volunteer defensive force under constitutional framework',
      defenseNote: 'Modern maritime destroyer fleet, Aegis ballistic missile defense, and advanced air surveillance.',
    },
    seasons: {
      climateZone: 'Temperate to Subtropical (4 Distinct Seasons)',
      hemisphere: 'Northern Hemisphere',
      overview: 'Celebrated for crisp seasonal transitions from spring cherry blossoms to winter snow festivals.',
      seasons: [
        { name: 'Spring (Haru)', months: 'March – May', summary: 'Sakura (cherry blossom) bloom across Honshu with mild sunny days.' },
        { name: 'Summer (Natsu)', months: 'June – August', summary: 'Early rainy season (tsuyu) followed by warm summers and fireworks festivals.' },
        { name: 'Autumn (Aki)', months: 'September – November', summary: 'Vibrant red maple foliage (koyo) and clear pleasant air.' },
        { name: 'Winter (Fuyu)', months: 'December – February', summary: 'Dry sunny winters on the Pacific coast; heavy snow in Hokkaido and Sea of Japan coast.' },
      ],
    },
    states: [
      { name: 'Tokyo Metropolis', capital: 'Tokyo' }, { name: 'Osaka Prefecture', capital: 'Osaka' },
      { name: 'Kyoto Prefecture', capital: 'Kyoto' }, { name: 'Hokkaido', capital: 'Sapporo' },
      { name: 'Kanagawa Prefecture', capital: 'Yokohama' }, { name: 'Aichi Prefecture', capital: 'Nagoya' },
      { name: 'Fukuoka Prefecture', capital: 'Fukuoka' }, { name: 'Hyogo Prefecture', capital: 'Kobe' },
      { name: 'Hiroshima Prefecture', capital: 'Hiroshima' }, { name: 'Miyagi Prefecture', capital: 'Sendai' },
      { name: 'Okinawa Prefecture', capital: 'Naha' }, { name: 'Nagano Prefecture', capital: 'Nagano' },
      { name: 'Ishikawa Prefecture', capital: 'Kanazawa' }, { name: 'Nara Prefecture', capital: 'Nara' },
    ],
  },

  DEU: {
    governmentType: 'Federal Parliamentary Republic',
    drivingSide: 'Right',
    totalStatesCount: 16,
    divisionLabel: '16 Federal States (Bundesländer)',
    nationalSymbols: { anthem: 'Deutschlandlied', bird: 'Federal Eagle (Bundesadler)', flower: 'Cornflower' },
    monuments: [
      { name: 'Brandenburg Gate', location: 'Berlin', note: '18th-century neoclassical monument symbolizing German unity.' },
      { name: 'Neuschwanstein Castle', location: 'Bavaria', note: '19th-century fairytale hilltop palace in the Bavarian Alps.' },
      { name: 'Cologne Cathedral', location: 'Cologne', note: 'Twin-spired Gothic masterpiece beside the Rhine River.' },
    ],
    popularPlaces: [
      { name: 'Berlin', type: 'Capital & History', note: 'Museum Island, Reichstag dome, and East Side Gallery.' },
      { name: 'Munich & Bavarian Alps', type: 'Culture & Alpine', note: 'Marienplatz, Zugspitze peak, and alpine lakes.' },
      { name: 'Black Forest (Schwarzwald)', type: 'Nature', note: 'Evergreen mountains, spa towns, and timbered villages.' },
      { name: 'Rhine Valley', type: 'Scenic Route', note: 'Hilltop medieval castles and terraced vineyards.' },
    ],
    military: {
      branchSummary: 'Bundeswehr (Federal Armed Forces)',
      branches: ['German Army (Heer)', 'German Navy (Marine)', 'German Air Force (Luftwaffe)', 'Cyber & Information Domain Service'],
      serviceType: 'All-volunteer NATO member armed forces',
      defenseNote: 'Core European NATO contributor focused on collective defense, air policing, and mechanized land forces.',
    },
    seasons: {
      climateZone: 'Temperate Seasonal Continental',
      hemisphere: 'Northern Hemisphere',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Mild blossoms and warming afternoons (8°C–18°C).' },
        { name: 'Summer', months: 'June – August', summary: 'Warm sunny days (20°C–28°C) with long Central European evenings.' },
        { name: 'Autumn', months: 'September – November', summary: 'Crisp harvest weather and golden forest trails.' },
        { name: 'Winter', months: 'December – February', summary: 'Cold weather (-2°C to 5°C) with Christmas markets and Alpine snow.' },
      ],
      overview: 'Moderate four-season Central European climate with snowier winters in Bavaria and milder maritime breezes in the north.',
    },
    states: [
      { name: 'Baden-Württemberg', capital: 'Stuttgart' }, { name: 'Bavaria (Bayern)', capital: 'Munich' },
      { name: 'Berlin', capital: 'Berlin' }, { name: 'Brandenburg', capital: 'Potsdam' },
      { name: 'Bremen', capital: 'Bremen' }, { name: 'Hamburg', capital: 'Hamburg' },
      { name: 'Hesse (Hessen)', capital: 'Wiesbaden' }, { name: 'Lower Saxony', capital: 'Hanover' },
      { name: 'Mecklenburg-Vorpommern', capital: 'Schwerin' }, { name: 'North Rhine-Westphalia', capital: 'Düsseldorf' },
      { name: 'Rhineland-Palatinate', capital: 'Mainz' }, { name: 'Saarland', capital: 'Saarbrücken' },
      { name: 'Saxony', capital: 'Dresden' }, { name: 'Saxony-Anhalt', capital: 'Magdeburg' },
      { name: 'Schleswig-Holstein', capital: 'Kiel' }, { name: 'Thuringia', capital: 'Erfurt' },
    ],
  },

  FRA: {
    governmentType: 'Unitary Semi-Presidential Republic',
    drivingSide: 'Right',
    totalStatesCount: 18,
    divisionLabel: '18 Regions (13 Metropolitan + 5 Overseas)',
    nationalSymbols: { anthem: 'La Marseillaise', bird: 'Gallic Rooster', emblem: 'Marianne & Tricolour' },
    monuments: [
      { name: 'Eiffel Tower', location: 'Paris', note: '330-metre wrought-iron lattice tower built in 1889.' },
      { name: 'Palace of Versailles', location: 'Versailles', note: 'Royal chateau famous for the Hall of Mirrors and geometric gardens.' },
      { name: 'Mont-Saint-Michel', location: 'Normandy', note: 'Tidal island topped by a Gothic Benedictine abbey.' },
      { name: 'Arc de Triomphe', location: 'Paris', note: 'Triumphal arch anchoring the Champs-Élysées.' },
    ],
    popularPlaces: [
      { name: 'Paris & Louvre Museum', type: 'Art & Culture', note: 'World’s most visited art museum, Seine riverfronts, and Notre-Dame.' },
      { name: 'French Riviera (Nice & Cannes)', type: 'Mediterranean Coast', note: 'Azure waters, coastal promenades, and cliffside villages.' },
      { name: 'Loire Valley', type: 'Chateaux', note: 'Renaissance castles and historic river vineyards.' },
      { name: 'Chamonix-Mont-Blanc', type: 'Alps', note: 'High-altitude glaciers and Western Europe’s tallest peak.' },
    ],
    military: {
      branchSummary: 'French Armed Forces (Forces armées françaises)',
      branches: ['French Army (Armée de Terre)', 'French Navy (Marine Nationale)', 'French Air & Space Force'],
      serviceType: 'Professional volunteer armed forces with nuclear deterrent',
      defenseNote: 'Operates nuclear-powered aircraft carrier Charles de Gaulle and independent air-sea deterrence.',
    },
    seasons: {
      climateZone: 'Temperate Oceanic, Mediterranean (South) & Alpine',
      hemisphere: 'Northern Hemisphere',
      overview: 'Oceanic mildness in the west, sunny Mediterranean summers along the Riviera, and snowy Alps in the east.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Pleasant café weather and blooming countryside.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm sunshine across France, especially along the Mediterranean.' },
        { name: 'Autumn', months: 'September – November', summary: 'Grape harvest season in Bordeaux/Burgundy with mild crisp days.' },
        { name: 'Winter', months: 'December – February', summary: 'Cool in Paris; prime skiing across the French Alps and Pyrenees.' },
      ],
    },
    states: [
      { name: 'Île-de-France', capital: 'Paris' }, { name: 'Auvergne-Rhône-Alpes', capital: 'Lyon' },
      { name: 'Nouvelle-Aquitaine', capital: 'Bordeaux' }, { name: 'Occitanie', capital: 'Toulouse' },
      { name: 'Hauts-de-France', capital: 'Lille' }, { name: 'Grand Est', capital: 'Strasbourg' },
      { name: 'Provence-Alpes-Côte d’Azur', capital: 'Marseille' }, { name: 'Brittany', capital: 'Rennes' },
      { name: 'Normandy', capital: 'Rouen' }, { name: 'Pays de la Loire', capital: 'Nantes' },
      { name: 'Bourgogne-Franche-Comté', capital: 'Dijon' }, { name: 'Centre-Val de Loire', capital: 'Orléans' },
      { name: 'Corsica', capital: 'Ajaccio' },
    ],
  },

  AUS: {
    governmentType: 'Federal Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 8,
    divisionLabel: '6 States & 2 Mainland Territories',
    nationalSymbols: { anthem: 'Advance Australia Fair', animal: 'Red Kangaroo', bird: 'Emu', flower: 'Golden Wattle' },
    monuments: [
      { name: 'Sydney Opera House', location: 'Sydney, NSW', note: 'UNESCO-listed sail-vaulted performing arts centre on Sydney Harbour.' },
      { name: 'Uluru (Ayers Rock)', location: 'Northern Territory', note: 'Sacred sandstone monolith rising from the Red Centre desert.' },
      { name: 'Melbourne Shrine of Remembrance', location: 'Melbourne, Victoria', note: 'Neoclassical civic memorial overlooking Kings Domain.' },
    ],
    popularPlaces: [
      { name: 'Great Barrier Reef', type: 'Marine Wonder', note: 'World’s largest coral reef system off the Queensland coast.' },
      { name: 'Sydney Harbour & Bondi', type: 'Coast & City', note: 'Harbour Bridge walks and golden Pacific surf beaches.' },
      { name: 'Great Ocean Road', type: 'Scenic Drive', note: 'Limestone sea stacks known as the Twelve Apostles in Victoria.' },
      { name: 'Blue Mountains', type: 'Highlands', note: 'Eucalyptus-misted canyons and the Three Sisters rock formation.' },
    ],
    military: {
      branchSummary: 'Australian Defence Force (ADF)',
      branches: ['Australian Army', 'Royal Australian Navy', 'Royal Australian Air Force'],
      serviceType: 'All-volunteer professional defence force',
      defenseNote: 'Focused on Indo-Pacific maritime security, humanitarian assistance, and allied deterrence.',
    },
    seasons: {
      climateZone: 'Arid Interior, Temperate South & Tropical North',
      hemisphere: 'Southern Hemisphere (Reversed Seasons)',
      overview: 'Because Australia sits in the Southern Hemisphere, summer runs Dec–Feb and winter runs Jun–Aug.',
      seasons: [
        { name: 'Summer', months: 'December – February', summary: 'Warm to hot beach weather in the south; tropical wet season in Darwin/Cairns.' },
        { name: 'Autumn', months: 'March – May', summary: 'Comfortable days across Sydney, Melbourne, and Outback trails.' },
        { name: 'Winter', months: 'June – August', summary: 'Mild dry season in northern tropics; cool winter and alpine snow in Snowy Mountains.' },
        { name: 'Spring', months: 'September – November', summary: 'Wildflowers bloom across Western Australia with warm sunny days.' },
      ],
    },
    states: [
      { name: 'New South Wales', capital: 'Sydney', kind: 'State' },
      { name: 'Victoria', capital: 'Melbourne', kind: 'State' },
      { name: 'Queensland', capital: 'Brisbane', kind: 'State' },
      { name: 'Western Australia', capital: 'Perth', kind: 'State' },
      { name: 'South Australia', capital: 'Adelaide', kind: 'State' },
      { name: 'Tasmania', capital: 'Hobart', kind: 'State' },
      { name: 'Australian Capital Territory', capital: 'Canberra', kind: 'Territory' },
      { name: 'Northern Territory', capital: 'Darwin', kind: 'Territory' },
    ],
  },

  CAN: {
    governmentType: 'Federal Parliamentary Constitutional Monarchy',
    drivingSide: 'Right',
    totalStatesCount: 13,
    divisionLabel: '10 Provinces & 3 Territories',
    nationalSymbols: { anthem: 'O Canada', animal: 'North American Beaver', emblem: 'Maple Leaf' },
    monuments: [
      { name: 'CN Tower', location: 'Toronto, Ontario', note: '553-metre landmark communications and observation tower.' },
      { name: 'Parliament Hill', location: 'Ottawa, Ontario', note: 'Neo-Gothic federal seat overlooking the Ottawa River.' },
      { name: 'Château Frontenac', location: 'Québec City', note: 'Iconic heritage castle hotel crowning Old Québec.' },
    ],
    popularPlaces: [
      { name: 'Banff & Lake Louise', type: 'Canadian Rockies', note: 'Turquoise glacial lakes surrounded by towering snow peaks.' },
      { name: 'Niagara Falls', type: 'Natural Wonder', note: 'Massive Horseshoe Falls on the Ontario border.' },
      { name: 'Vancouver & Stanley Park', type: 'Coastal City', note: 'Pacific harbour bordered by temperate rainforest and mountains.' },
      { name: 'Old Québec', type: 'UNESCO Heritage', note: 'Cobblestone streets and historic fortified walls.' },
    ],
    military: {
      branchSummary: 'Canadian Armed Forces (CAF)',
      branches: ['Canadian Army', 'Royal Canadian Navy', 'Royal Canadian Air Force'],
      serviceType: 'All-volunteer professional force',
      defenseNote: 'NORAD North American aerospace defense partner, Arctic sovereignty patrols, and NATO missions.',
    },
    seasons: {
      climateZone: 'Continental, Oceanic (West Coast) & Subarctic North',
      hemisphere: 'Northern Hemisphere',
      overview: 'Crisp snowy winters famed for winter sports paired with sunny summers across thousands of lakes.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Snowmelt, maple syrup harvest, and mild coastal blooms in Vancouver.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm 22°C–30°C days ideal for Rockies hiking and lake cabins.' },
        { name: 'Autumn', months: 'September – November', summary: 'Fiery red maple foliage across Ontario, Québec, and the Maritimes.' },
        { name: 'Winter', months: 'December – February', summary: 'Sub-zero snowy winters inland; milder rainy winters on the Pacific coast.' },
      ],
    },
    states: [
      { name: 'Ontario', capital: 'Toronto', kind: 'Province' },
      { name: 'Quebec', capital: 'Quebec City', kind: 'Province' },
      { name: 'British Columbia', capital: 'Victoria', kind: 'Province' },
      { name: 'Alberta', capital: 'Edmonton', kind: 'Province' },
      { name: 'Manitoba', capital: 'Winnipeg', kind: 'Province' },
      { name: 'Saskatchewan', capital: 'Regina', kind: 'Province' },
      { name: 'Nova Scotia', capital: 'Halifax', kind: 'Province' },
      { name: 'New Brunswick', capital: 'Fredericton', kind: 'Province' },
      { name: 'Newfoundland and Labrador', capital: "St. John's", kind: 'Province' },
      { name: 'Prince Edward Island', capital: 'Charlottetown', kind: 'Province' },
      { name: 'Northwest Territories', capital: 'Yellowknife', kind: 'Territory' },
      { name: 'Yukon', capital: 'Whitehorse', kind: 'Territory' },
      { name: 'Nunavut', capital: 'Iqaluit', kind: 'Territory' },
    ],
  },

  ARE: {
    governmentType: 'Federal Presidential Elected Monarchy',
    drivingSide: 'Right',
    totalStatesCount: 7,
    divisionLabel: '7 Emirates',
    nationalSymbols: { animal: 'Arabian Oryx', bird: 'Peregrine Falcon' },
    monuments: [
      { name: 'Burj Khalifa', location: 'Dubai', note: 'World’s tallest skyscraper at 828 metres.' },
      { name: 'Sheikh Zayed Grand Mosque', location: 'Abu Dhabi', note: 'Monumental white marble mosque with 82 domes and intricate floral inlays.' },
      { name: 'Museum of the Future', location: 'Dubai', note: 'Torus-shaped architectural landmark covered in Arabic calligraphy.' },
    ],
    popularPlaces: [
      { name: 'Dubai Marina & Palm Jumeirah', type: 'Modern Coastline', note: 'Waterfront promenades, desert safaris, and island resorts.' },
      { name: 'Louvre Abu Dhabi', type: 'Art Museum', note: 'Iconic pierced-dome museum on Saadiyat Island.' },
      { name: 'Al Ain Oasis & Jebel Hafeet', type: 'Heritage & Desert', note: 'UNESCO date-palm oasis and panoramic mountain overlook.' },
    ],
    military: {
      branchSummary: 'United Arab Emirates Armed Forces',
      branches: ['UAE Land Forces', 'UAE Navy', 'UAE Air Force & Air Defence', 'Presidential Guard'],
      serviceType: 'Mixed volunteer & national service',
      defenseNote: 'Modernized Gulf defense force with integrated air-missile defense and maritime patrol capabilities.',
    },
    seasons: {
      climateZone: 'Hot Arid Desert',
      hemisphere: 'Northern Hemisphere',
      overview: 'Warm sunny winters and intensely hot summers along the Arabian Gulf.',
      seasons: [
        { name: 'Pleasant Winter', months: 'November – March', summary: 'Warm daytime sun (20°C–27°C) and cool desert evenings; peak travel season.' },
        { name: 'Spring Transition', months: 'April – May', summary: 'Rapidly warming desert days reaching 34°C–40°C.' },
        { name: 'Summer', months: 'June – September', summary: 'Very hot (38°C–46°C+) with coastal humidity; indoor/evening lifestyle.' },
        { name: 'Autumn Transition', months: 'October', summary: 'Gradual cooling back toward pleasant winter weather.' },
      ],
    },
    states: [
      { name: 'Abu Dhabi', capital: 'Abu Dhabi', kind: 'Emirate' },
      { name: 'Dubai', capital: 'Dubai', kind: 'Emirate' },
      { name: 'Sharjah', capital: 'Sharjah', kind: 'Emirate' },
      { name: 'Ajman', capital: 'Ajman', kind: 'Emirate' },
      { name: 'Umm Al Quwain', capital: 'Umm Al Quwain', kind: 'Emirate' },
      { name: 'Ras Al Khaimah', capital: 'Ras Al Khaimah', kind: 'Emirate' },
      { name: 'Fujairah', capital: 'Fujairah', kind: 'Emirate' },
    ],
  },

  SGP: {
    governmentType: 'Unitary Parliamentary Republic',
    drivingSide: 'Left',
    totalStatesCount: 5,
    divisionLabel: '5 Community Development Districts (City-State)',
    nationalSymbols: { anthem: 'Majulah Singapura', emblem: 'Merlion & Lion Head', flower: 'Vanda Miss Joaquim Orchid' },
    monuments: [
      { name: 'Merlion Park', location: 'Marina Bay', note: 'Half-lion, half-fish national mascot fountain overlooking Marina Bay.' },
      { name: 'Marina Bay Sands & ArtScience Museum', location: 'Marina Bay', note: 'Three-tower rooftop SkyPark and lotus-shaped museum.' },
      { name: 'Singapore Botanic Gardens', location: 'Central Region', note: 'UNESCO World Heritage tropical garden established in 1859.' },
    ],
    popularPlaces: [
      { name: 'Gardens by the Bay', type: 'Botanical Park', note: 'Futuristic Supertree Grove, Cloud Forest, and Flower Dome.' },
      { name: 'Sentosa Island', type: 'Resort Island', note: 'Beaches, cable cars, and family attractions.' },
      { name: 'Chinatown, Little India & Kampong Glam', type: 'Cultural Quarters', note: 'Vibrant heritage shophouses, temples, mosques, and hawker food.' },
    ],
    military: {
      branchSummary: 'Singapore Armed Forces (SAF)',
      branches: ['Singapore Army', 'Republic of Singapore Navy', 'Republic of Singapore Air Force', 'Digital & Intelligence Service'],
      serviceType: 'National Service conscription + regular professional corps',
      defenseNote: 'Highly technological integrated defense network safeguarding key maritime trade straits.',
    },
    seasons: {
      climateZone: 'Equatorial Tropical Rainforest',
      hemisphere: 'Northern Hemisphere (1.3° N near Equator)',
      overview: 'Warm and humid year-round (25°C–32°C) shaped by Northeast and Southwest Monsoon winds rather than cold winters.',
      seasons: [
        { name: 'Northeast Monsoon (Wet Phase)', months: 'December – Early March', summary: 'Frequent afternoon showers and cooler tropical breezes.' },
        { name: 'Inter-Monsoon Transition', months: 'Late March – May', summary: 'Warm sunshine with brief afternoon thunderstorms.' },
        { name: 'Southwest Monsoon', months: 'June – September', summary: 'Warm tropical mornings with brief Sumatra squalls.' },
        { name: 'Inter-Monsoon Wet', months: 'October – November', summary: 'Humid afternoons with regular short rainstorms.' },
      ],
    },
    states: [
      { name: 'Central Singapore District', capital: 'Central Area', kind: 'District' },
      { name: 'North East District', capital: 'Tampines / Punggol', kind: 'District' },
      { name: 'North West District', capital: 'Woodlands', kind: 'District' },
      { name: 'South East District', capital: 'Marine Parade', kind: 'District' },
      { name: 'South West District', capital: 'Jurong East', kind: 'District' },
    ],
  },

  BRA: {
    governmentType: 'Federal Presidential Constitutional Republic',
    drivingSide: 'Right',
    totalStatesCount: 27,
    divisionLabel: '26 States & 1 Federal District',
    nationalSymbols: { anthem: 'Hino Nacional Brasileiro', bird: 'Rufous-bellied Thrush', flower: 'Ipê-amarelo' },
    monuments: [
      { name: 'Christ the Redeemer', location: 'Rio de Janeiro', note: 'Art Deco statue atop Mount Corcovado overlooking Guanabara Bay.' },
      { name: 'Cathedral of Brasília', location: 'Brasília', note: 'Modernist hyperboloid concrete cathedral designed by Oscar Niemeyer.' },
    ],
    popularPlaces: [
      { name: 'Rio de Janeiro & Copacabana', type: 'Coast & Culture', note: 'Sugarloaf Mountain, beaches, and Carnival heritage.' },
      { name: 'Iguaçu Falls', type: 'Natural Wonder', note: '275 dramatic rainforest waterfalls bordering Argentina.' },
      { name: 'Amazon Rainforest (Manaus)', type: 'Biodiversity', note: 'World’s largest tropical rainforest and river basin.' },
    ],
    military: {
      branchSummary: 'Brazilian Armed Forces (Forças Armadas)',
      branches: ['Brazilian Army', 'Brazilian Navy', 'Brazilian Air Force'],
      serviceType: 'Mandatory & volunteer service (largest force in Latin America)',
      defenseNote: 'Focuses on Amazon border protection, Atlantic coastal patrol, and UN peacekeeping history.',
    },
    seasons: {
      climateZone: 'Equatorial Amazonia, Tropical Savanna & Subtropical South',
      hemisphere: 'Mostly Southern Hemisphere',
      overview: 'Warm tropical weather across most of Brazil, with milder four-season climate in southern states.',
      seasons: [
        { name: 'Summer', months: 'December – February', summary: 'Hot and lively beach season with tropical afternoon rain.' },
        { name: 'Autumn', months: 'March – May', summary: 'Warm sunny days with easing rainfall.' },
        { name: 'Winter', months: 'June – August', summary: 'Dry pleasant season in Rio/Pantanal; cool evenings in São Paulo and south.' },
        { name: 'Spring', months: 'September – November', summary: 'Warming temperatures and flowering Atlantic forests.' },
      ],
    },
    states: [
      { name: 'São Paulo', capital: 'São Paulo' }, { name: 'Rio de Janeiro', capital: 'Rio de Janeiro' },
      { name: 'Minas Gerais', capital: 'Belo Horizonte' }, { name: 'Bahia', capital: 'Salvador' },
      { name: 'Paraná', capital: 'Curitiba' }, { name: 'Rio Grande do Sul', capital: 'Porto Alegre' },
      { name: 'Amazonas', capital: 'Manaus' }, { name: 'Pernambuco', capital: 'Recife' },
      { name: 'Ceará', capital: 'Fortaleza' }, { name: 'Distrito Federal', capital: 'Brasília' },
    ],
  },

  KOR: {
    governmentType: 'Unitary Presidential Constitutional Republic',
    drivingSide: 'Right',
    totalStatesCount: 17,
    divisionLabel: '17 First-Level Divisions (Provinces & Special Cities)',
    nationalSymbols: { anthem: 'Aegukga', animal: 'Siberian Tiger', flower: 'Mugunghwa (Rose of Sharon)' },
    monuments: [
      { name: 'Gyeongbokgung Palace', location: 'Seoul', note: 'Grand 14th-century royal palace of the Joseon Dynasty.' },
      { name: 'Bulguksa Temple', location: 'Gyeongju', note: 'UNESCO Silla-era Buddhist temple complex.' },
      { name: 'N Seoul Tower', location: 'Namsan, Seoul', note: 'Mountaintop observatory tower overlooking the Han River.' },
    ],
    popularPlaces: [
      { name: 'Seoul', type: 'Capital', note: 'Bukchon Hanok Village, Myeongdong, Gangnam, and street food markets.' },
      { name: 'Busan', type: 'Port City', note: 'Haeundae Beach, Gamcheon Culture Village, and coastal temples.' },
      { name: 'Jeju Island', type: 'Volcanic Island', note: 'Hallasan volcano, lava tubes, and coastal waterfalls.' },
    ],
    military: {
      branchSummary: 'Republic of Korea Armed Forces (ROKAF)',
      branches: ['ROK Army', 'ROK Navy', 'ROK Air Force', 'ROK Marine Corps'],
      serviceType: 'Mandatory male conscription + career officers',
      defenseNote: 'High-readiness combined defense system featuring indigenous armor, Aegis destroyers, and KF-21 aerospace programs.',
    },
    seasons: {
      climateZone: 'Temperate Monsoon Continental (4 Distinct Seasons)',
      hemisphere: 'Northern Hemisphere',
      overview: 'Four crisp East Asian seasons with cherry-blossom springs and snowy dry winters.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Mild sunny weather and cherry blossom festivals.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm, humid summer with July East Asian monsoon rains.' },
        { name: 'Autumn', months: 'September – November', summary: 'Clear blue skies and red foliage in Seoraksan National Park.' },
        { name: 'Winter', months: 'December – February', summary: 'Crisp, cold days (-5°C to 5°C) with ski resorts in Gangwon.' },
      ],
    },
    states: [
      { name: 'Seoul Special City', capital: 'Seoul' }, { name: 'Busan Metropolitan City', capital: 'Busan' },
      { name: 'Incheon Metropolitan City', capital: 'Incheon' }, { name: 'Daegu Metropolitan City', capital: 'Daegu' },
      { name: 'Daejeon Metropolitan City', capital: 'Daejeon' }, { name: 'Gwangju Metropolitan City', capital: 'Gwangju' },
      { name: 'Gyeonggi Province', capital: 'Suwon' }, { name: 'Gangwon State', capital: 'Chuncheon' },
      { name: 'Jeju Special Self-Governing Province', capital: 'Jeju City' },
    ],
  },

  CHN: {
    governmentType: 'Unitary Socialist Republic',
    drivingSide: 'Right',
    totalStatesCount: 34,
    divisionLabel: '23 Provinces, 5 Autonomous Regions, 4 Municipalities & 2 SARs',
    nationalSymbols: { anthem: 'March of the Volunteers', animal: 'Giant Panda', flower: 'Peony / Plum Blossom' },
    monuments: [
      { name: 'Great Wall of China', location: 'Northern China (Badaling / Mutianyu)', note: 'Ancient fortified stone wall stretching thousands of kilometres across ridges.' },
      { name: 'Forbidden City', location: 'Beijing', note: 'World’s largest imperial palace complex spanning 980 historic buildings.' },
      { name: 'Terracotta Army', location: "Xi'an, Shaanxi", note: 'Thousands of life-sized clay warriors guarding Emperor Qin Shi Huang’s tomb.' },
    ],
    popularPlaces: [
      { name: 'Shanghai Skyline (The Bund)', type: 'Financial Hub', note: 'Historic waterfront facing futuristic Pudong skyscrapers.' },
      { name: 'Guilin & Li River', type: 'Karst Scenery', note: 'Dramatic limestone peaks reflected in calm river waters.' },
      { name: 'Chengdu Panda Base', type: 'Wildlife', note: 'Conservation sanctuary for giant pandas in Sichuan.' },
    ],
    military: {
      branchSummary: "People's Liberation Army (PLA)",
      branches: ['PLA Ground Force', 'PLA Navy', 'PLA Air Force', 'PLA Rocket Force'],
      serviceType: 'Selective & volunteer professional military',
      defenseNote: 'Largest active military personnel force globally with modernized naval fleet and space/missile capabilities.',
    },
    seasons: {
      climateZone: 'Continental, Subtropical East, Alpine Tibet & Arid West',
      hemisphere: 'Northern Hemisphere',
      overview: 'From subarctic Harbin winters and Tibetan plateaus to humid subtropical Canton and Hainan.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Pleasant sightseeing weather across Beijing, Xi’an, and Yangtze river cities.' },
        { name: 'Summer', months: 'June – August', summary: 'Hot and rainy monsoon season in the east; cool on the Tibetan plateau.' },
        { name: 'Autumn', months: 'September – November', summary: 'Crisp, dry, golden ginkgo season — ideal across most regions.' },
        { name: 'Winter', months: 'December – February', summary: 'Cold dry winters in the north; mild winters in Yunnan and Guangdong.' },
      ],
    },
    states: [
      { name: 'Beijing Municipality', capital: 'Beijing' }, { name: 'Shanghai Municipality', capital: 'Shanghai' },
      { name: 'Guangdong Province', capital: 'Guangzhou' }, { name: 'Sichuan Province', capital: 'Chengdu' },
      { name: 'Zhejiang Province', capital: 'Hangzhou' }, { name: 'Jiangsu Province', capital: 'Nanjing' },
      { name: 'Shaanxi Province', capital: "Xi'an" }, { name: 'Yunnan Province', capital: 'Kunming' },
      { name: 'Hubei Province', capital: 'Wuhan' }, { name: 'Hong Kong SAR', capital: 'Hong Kong' },
    ],
  },

  ITA: {
    governmentType: 'Unitary Parliamentary Republic',
    drivingSide: 'Right',
    totalStatesCount: 20,
    divisionLabel: '20 Regions (Regioni)',
    nationalSymbols: { anthem: 'Il Canto degli Italiani', animal: 'Italian Wolf', bird: 'Italian Sparrow' },
    monuments: [
      { name: 'Colosseum', location: 'Rome', note: 'Iconic 1st-century Flavian amphitheatre in the heart of ancient Rome.' },
      { name: 'Leaning Tower of Pisa', location: 'Pisa, Tuscany', note: 'World-famous tilted Romanesque marble bell tower.' },
      { name: 'Milan Cathedral (Duomo)', location: 'Milan', note: 'Intricate Gothic marble cathedral crowned with 135 spires.' },
    ],
    popularPlaces: [
      { name: 'Venice Grand Canal', type: 'Historic Lagoon', note: 'St. Mark’s Square, Rialto Bridge, and timeless gondola waterways.' },
      { name: 'Florence & Tuscany', type: 'Renaissance Art', note: 'Uffizi Gallery, Duomo dome, and rolling cypress hills.' },
      { name: 'Amalfi Coast & Capri', type: 'Coastal', note: 'Pastel cliffside villages overlooking the Tyrrhenian Sea.' },
    ],
    military: {
      branchSummary: 'Italian Armed Forces (Forze Armate)',
      branches: ['Italian Army', 'Italian Navy (Marina Militare)', 'Italian Air Force', 'Carabinieri'],
      serviceType: 'All-volunteer NATO & EU defense force',
      defenseNote: 'Strong Mediterranean blue-water navy with light aircraft carriers and Eurofighter air wing.',
    },
    seasons: {
      climateZone: 'Mediterranean Coast & Alpine North',
      hemisphere: 'Northern Hemisphere',
      overview: 'Warm, sunny Mediterranean summers paired with snowy winter peaks in the Dolomites and Alps.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Mild sunshine ideal for Rome, Florence, and Amalfi.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm to hot sunny beach weather across Sicily, Sardinia, and mainland coasts.' },
        { name: 'Autumn', months: 'September – November', summary: 'Truffle and olive-oil harvest season with warm September afternoons.' },
        { name: 'Winter', months: 'December – February', summary: 'Mild cities; world-class skiing in the Dolomites.' },
      ],
    },
    states: [
      { name: 'Lazio', capital: 'Rome' }, { name: 'Lombardy', capital: 'Milan' },
      { name: 'Tuscany', capital: 'Florence' }, { name: 'Veneto', capital: 'Venice' },
      { name: 'Campania', capital: 'Naples' }, { name: 'Piedmont', capital: 'Turin' },
      { name: 'Sicily', capital: 'Palermo' }, { name: 'Emilia-Romagna', capital: 'Bologna' },
    ],
  },

  ESP: {
    governmentType: 'Unitary Parliamentary Constitutional Monarchy',
    drivingSide: 'Right',
    totalStatesCount: 17,
    divisionLabel: '17 Autonomous Communities & 2 Autonomous Cities',
    monuments: [
      { name: 'La Sagrada Família', location: 'Barcelona', note: 'Antoni Gaudí’s monumental modernist basilica.' },
      { name: 'Alhambra', location: 'Granada', note: 'Moorish palace and fortress adorned with intricate geometric courtyards.' },
      { name: 'Royal Palace of Madrid', location: 'Madrid', note: 'Grand Baroque residence overlooking Plaza de Oriente.' },
    ],
    popularPlaces: [
      { name: 'Barcelona', type: 'Architecture & Beach', note: 'Park Güell, Gothic Quarter, and Mediterranean shoreline.' },
      { name: 'Madrid', type: 'Capital & Museums', note: 'Prado Museum, Retiro Park, and lively plazas.' },
      { name: 'Seville & Córdoba', type: 'Andalusia Heritage', note: 'Flamenco culture, orange-tree courtyards, and Moorish architecture.' },
    ],
    military: {
      branchSummary: 'Spanish Armed Forces',
      branches: ['Spanish Army', 'Spanish Navy', 'Spanish Air & Space Force'],
      serviceType: 'All-volunteer NATO member military',
      defenseNote: 'Maintains strategic Atlantic–Mediterranean maritime posture and amphibious rapid deployment units.',
    },
    seasons: {
      climateZone: 'Mediterranean, Semi-Arid Interior & Oceanic North',
      hemisphere: 'Northern Hemisphere',
      overview: 'Over 300 sunny days per year along the Mediterranean coast, cool Atlantic greenery in Galicia, and four crisp seasons in Madrid.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Mild floral season perfect for Andalusia and Madrid.' },
        { name: 'Summer', months: 'June – August', summary: 'Hot dry sunny weather across inland Spain and sunny island coasts.' },
        { name: 'Autumn', months: 'September – November', summary: 'Warm golden afternoons and Rioja wine harvest.' },
        { name: 'Winter', months: 'December – February', summary: 'Mild coastal winters (12°C–17°C) and Sierra Nevada ski season.' },
      ],
    },
    states: [
      { name: 'Community of Madrid', capital: 'Madrid' }, { name: 'Catalonia', capital: 'Barcelona' },
      { name: 'Andalusia', capital: 'Seville' }, { name: 'Valencian Community', capital: 'Valencia' },
      { name: 'Basque Country', capital: 'Vitoria-Gasteiz' }, { name: 'Galicia', capital: 'Santiago de Compostela' },
      { name: 'Canary Islands', capital: 'Las Palmas / Santa Cruz' }, { name: 'Balearic Islands', capital: 'Palma' },
    ],
  },

  RUS: {
    governmentType: 'Federal Semi-Presidential Republic',
    drivingSide: 'Right',
    totalStatesCount: 85,
    divisionLabel: 'Federal Subjects (Republics, Krais, Oblasts & Federal Cities)',
    nationalSymbols: { animal: 'Eurasian Brown Bear', emblem: 'Double-Headed Eagle' },
    monuments: [
      { name: "St. Basil's Cathedral & Kremlin", location: 'Moscow', note: 'Colourful onion-domed cathedral anchoring Red Square.' },
      { name: 'Hermitage Museum (Winter Palace)', location: 'Saint Petersburg', note: 'Baroque imperial palace housing millions of artworks.' },
    ],
    popularPlaces: [
      { name: 'Moscow', type: 'Capital', note: 'Red Square, Bolshoi Theatre, and ornate metro stations.' },
      { name: 'Saint Petersburg', type: 'Cultural Capital', note: 'Imperial canals, Peterhof fountains, and White Nights.' },
      { name: 'Lake Baikal', type: 'Natural Wonder', note: 'World’s deepest and oldest freshwater lake in Siberia.' },
    ],
    military: {
      branchSummary: 'Armed Forces of the Russian Federation',
      branches: ['Ground Forces', 'Russian Navy', 'Aerospace Forces', 'Strategic Rocket Forces'],
      serviceType: 'Mixed conscription & contract military',
      defenseNote: 'Transcontinental defense infrastructure spanning European plains, Arctic fleets, and Pacific waters.',
    },
    seasons: {
      climateZone: 'Humid Continental, Subarctic & Tundra',
      hemisphere: 'Northern Hemisphere',
      overview: 'Cold snowy winters across 11 time zones balanced by bright, warm continental summers.',
      seasons: [
        { name: 'Spring', months: 'April – May', summary: 'Snowmelt and budding birch forests across European Russia.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm sunny days (20°C–28°C) and famous Saint Petersburg White Nights.' },
        { name: 'Autumn', months: 'September – October', summary: 'Golden foliage turning crisp ahead of early frost.' },
        { name: 'Winter', months: 'November – March', summary: 'Long cold snowy winters across Moscow and Siberia.' },
      ],
    },
    states: [
      { name: 'Moscow (Federal City)', capital: 'Moscow' }, { name: 'Saint Petersburg (Federal City)', capital: 'Saint Petersburg' },
      { name: 'Republic of Tatarstan', capital: 'Kazan' }, { name: 'Krasnodar Krai', capital: 'Krasnodar' },
      { name: 'Sverdlovsk Oblast', capital: 'Yekaterinburg' }, { name: 'Novosibirsk Oblast', capital: 'Novosibirsk' },
      { name: 'Primorsky Krai', capital: 'Vladivostok' },
    ],
  },

  EGY: {
    governmentType: 'Unitary Semi-Presidential Republic',
    drivingSide: 'Right',
    totalStatesCount: 27,
    divisionLabel: '27 Governorates',
    nationalSymbols: { bird: 'Steppe Eagle', flower: 'Egyptian Lotus' },
    monuments: [
      { name: 'Pyramids of Giza & Great Sphinx', location: 'Giza', note: 'Only surviving Wonder of the Ancient World built over 4,500 years ago.' },
      { name: 'Karnak & Luxor Temples', location: 'Luxor', note: 'Colossal hypostyle halls and avenue of sphinxes along the Nile.' },
      { name: 'Abu Simbel Temples', location: 'Aswan', note: 'Rock-cut twin temples sculpted during the reign of Ramesses II.' },
    ],
    popularPlaces: [
      { name: 'Cairo & Grand Egyptian Museum', type: 'Heritage', note: 'Ancient Pharaonic treasures, Khan el-Khalili bazaar, and Nile islands.' },
      { name: 'Luxor & Valley of the Kings', type: 'Archaeology', note: 'Royal tombs and hot-air balloons over the West Bank.' },
      { name: 'Red Sea (Sharm El Sheikh & Hurghada)', type: 'Diving & Coast', note: 'Coral reefs, clear turquoise water, and desert canyons.' },
    ],
    military: {
      branchSummary: 'Egyptian Armed Forces',
      branches: ['Egyptian Army', 'Egyptian Navy', 'Egyptian Air Force', 'Air Defense Forces'],
      serviceType: 'Mandatory & volunteer service',
      defenseNote: 'Protects Suez Canal maritime corridor, Sinai borders, and Red Sea/Mediterranean waters.',
    },
    seasons: {
      climateZone: 'Hot Desert Climate',
      hemisphere: 'Northern Hemisphere',
      overview: 'Dry, sunny desert climate year-round with very mild winters along the Nile.',
      seasons: [
        { name: 'Winter', months: 'December – February', summary: 'Pleasant 18°C–24°C days ideal for touring Giza, Luxor, and Aswan.' },
        { name: 'Spring', months: 'March – May', summary: 'Warming desert days with occasional Khamsin desert winds.' },
        { name: 'Summer', months: 'June – August', summary: 'Hot dry heat (35°C–42°C in Upper Egypt); breezy along the Red Sea.' },
        { name: 'Autumn', months: 'September – November', summary: 'Comfortable warm sunshine returning by October.' },
      ],
    },
    states: [
      { name: 'Cairo Governorate', capital: 'Cairo' }, { name: 'Giza Governorate', capital: 'Giza' },
      { name: 'Alexandria Governorate', capital: 'Alexandria' }, { name: 'Luxor Governorate', capital: 'Luxor' },
      { name: 'Aswan Governorate', capital: 'Aswan' }, { name: 'Red Sea Governorate', capital: 'Hurghada' },
    ],
  },

  THA: {
    governmentType: 'Unitary Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 77,
    divisionLabel: '76 Provinces + Bangkok Special Administrative Area',
    nationalSymbols: { animal: 'Asian Elephant', flower: 'Ratchaphruek (Golden Shower)' },
    monuments: [
      { name: 'Grand Palace & Wat Phra Kaew', location: 'Bangkok', note: 'Gilded royal palace complex housing the sacred Emerald Buddha.' },
      { name: 'Wat Arun (Temple of Dawn)', location: 'Bangkok', note: 'Porcelain-clad riverside prang spire on the Chao Phraya.' },
      { name: 'Ayutthaya Historical Park', location: 'Ayutthaya', note: 'Ancient Siam capital ruins with brick chedis and Buddha statues.' },
    ],
    popularPlaces: [
      { name: 'Bangkok', type: 'Capital', note: 'Floating markets, river temples, and vibrant street food.' },
      { name: 'Phuket & Krabi', type: 'Andaman Coast', note: 'Limestone cliffs, emerald lagoons, and Phi Phi islands.' },
      { name: 'Chiang Mai', type: 'Northern Highlands', note: 'Misty mountain temples, night bazaars, and elephant sanctuaries.' },
    ],
    military: {
      branchSummary: 'Royal Thai Armed Forces',
      branches: ['Royal Thai Army', 'Royal Thai Navy', 'Royal Thai Air Force'],
      serviceType: 'Mixed volunteer & conscription service',
      defenseNote: 'Focuses on Southeast Asian land border defense, coastal security, and disaster relief.',
    },
    seasons: {
      climateZone: 'Tropical Savanna & Tropical Monsoon',
      hemisphere: 'Northern Hemisphere',
      overview: 'Warm tropical climate year-round divided into cool-dry, hot, and rainy monsoon seasons.',
      seasons: [
        { name: 'Cool & Dry Season', months: 'November – February', summary: 'Sunny pleasant skies (24°C–32°C) — best overall travel season.' },
        { name: 'Hot Season', months: 'March – May', summary: 'Warmest months (up to 38°C) highlighted by the Songkran water festival.' },
        { name: 'Southwest Monsoon (Rainy)', months: 'June – October', summary: 'Lush green hills with warm tropical afternoon downpours.' },
      ],
    },
    states: [
      { name: 'Bangkok', capital: 'Bangkok' }, { name: 'Chiang Mai', capital: 'Chiang Mai' },
      { name: 'Phuket', capital: 'Phuket' }, { name: 'Chonburi (Pattaya)', capital: 'Chonburi' },
      { name: 'Krabi', capital: 'Krabi' }, { name: 'Khon Kaen', capital: 'Khon Kaen' },
    ],
  },

  SAU: {
    governmentType: 'Unitary Islamic Absolute Monarchy',
    drivingSide: 'Right',
    totalStatesCount: 13,
    divisionLabel: '13 Administrative Provinces (Regions)',
    monuments: [
      { name: 'Hegra (Mada’in Salih)', location: 'AlUla', note: 'UNESCO World Heritage Nabataean tombs carved into sandstone cliffs.' },
      { name: 'Diriyah (At-Turaif)', location: 'Riyadh', note: 'Historic mud-brick capital and UNESCO site of the First Saudi State.' },
      { name: 'Kingdom Centre Sky Bridge', location: 'Riyadh', note: '300-metre landmark skyscraper overlooking the capital.' },
    ],
    popularPlaces: [
      { name: 'AlUla Desert Canyons', type: 'Heritage & Desert', note: 'Elephant Rock, sandstone canyons, and ancient inscriptions.' },
      { name: 'Jeddah Historic Al-Balad', type: 'Red Sea Heritage', note: 'Coral-stone Red Sea architecture and coastal Corniche.' },
      { name: 'Abha & Asir Mountains', type: 'Cool Highlands', note: 'Mist-covered southern mountains and terraced valleys.' },
    ],
    military: {
      branchSummary: 'Saudi Arabian Armed Forces',
      branches: ['Royal Saudi Land Forces', 'Royal Saudi Naval Forces', 'Royal Saudi Air Force', 'Royal Saudi Air Defense'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Equipped with advanced air-defense batteries, modern fighter fleets, and dual Red Sea/Gulf naval forces.',
    },
    seasons: {
      climateZone: 'Hot Desert Climate (Mild Highlands in Asir)',
      hemisphere: 'Northern Hemisphere',
      seasons: [
        { name: 'Winter', months: 'December – February', summary: 'Cool crisp days (14°C–24°C in Riyadh); pleasant Red Sea coasts.' },
        { name: 'Spring', months: 'March – May', summary: 'Warming desert days with blooming wildflowers in northern valleys.' },
        { name: 'Summer', months: 'June – August', summary: 'Hot dry interior desert summers; cool mountain weather in Abha.' },
        { name: 'Autumn', months: 'September – November', summary: 'Cooling evenings ahead of winter events season.' },
      ],
      overview: 'Extreme desert sun moderated in the southwest Asir mountains and winter months.',
    },
    states: [
      { name: 'Riyadh Province', capital: 'Riyadh' }, { name: 'Makkah Province', capital: 'Mecca' },
      { name: 'Madinah Province', capital: 'Medina' }, { name: 'Eastern Province', capital: 'Dammam' },
      { name: 'Asir Province', capital: 'Abha' }, { name: 'Tabuk Province', capital: 'Tabuk' },
    ],
  },

  CHE: {
    governmentType: 'Federal Semi-Direct Democratic Republic',
    drivingSide: 'Right',
    totalStatesCount: 26,
    divisionLabel: '26 Cantons',
    monuments: [
      { name: 'Chillon Castle', location: 'Montreux (Lake Geneva)', note: 'Lakeside medieval island castle framed by snowy peaks.' },
      { name: 'Chapel Bridge (Kapellbrücke)', location: 'Lucerne', note: '14th-century covered wooden footbridge and Water Tower.' },
    ],
    popularPlaces: [
      { name: 'Zermatt & Matterhorn', type: 'Alps', note: 'Car-free alpine village beneath the iconic pyramid peak.' },
      { name: 'Interlaken & Jungfraujoch', type: 'Highland Trains', note: 'Top of Europe mountain railway and emerald alpine lakes.' },
      { name: 'Zurich & Geneva', type: 'Lakeside Cities', note: 'Old towns, UN headquarters, and pristine glacier lakes.' },
    ],
    military: {
      branchSummary: 'Swiss Armed Forces (Armed Neutrality)',
      branches: ['Swiss Army', 'Swiss Air Force'],
      serviceType: 'Militia conscription + professional core',
      defenseNote: 'Armed neutrality doctrine centered on alpine territorial defense and air policing.',
    },
    seasons: {
      climateZone: 'Temperate Alpine & Continental',
      hemisphere: 'Northern Hemisphere',
      overview: 'Crisp mountain seasons offering winter skiing and lush summer alpine hiking.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Blossoming lakeside valleys while high passes melt.' },
        { name: 'Summer', months: 'June – August', summary: 'Warm sunlit lakes (20°C–28°C) and clear mountain trails.' },
        { name: 'Autumn', months: 'September – November', summary: 'Golden larch forests and crisp vineyard terraces.' },
        { name: 'Winter', months: 'December – February', summary: 'Snow-covered Alps ideal for skiing in Zermatt and St. Moritz.' },
      ],
    },
    states: [
      { name: 'Zurich', capital: 'Zurich' }, { name: 'Bern', capital: 'Bern' },
      { name: 'Geneva', capital: 'Geneva' }, { name: 'Vaud', capital: 'Lausanne' },
      { name: 'Valais', capital: 'Sion' }, { name: 'Lucerne', capital: 'Lucerne' },
      { name: 'Ticino', capital: 'Bellinzona' }, { name: 'Graubünden', capital: 'Chur' },
    ],
  },

  NPL: {
    governmentType: 'Federal Parliamentary Republic',
    drivingSide: 'Left',
    totalStatesCount: 7,
    divisionLabel: '7 Provinces',
    nationalSymbols: { animal: 'Cow', bird: 'Himalayan Monal (Danphe)', flower: 'Rhododendron (Lali Gurans)' },
    monuments: [
      { name: 'Boudhanath & Swayambhunath Stupas', location: 'Kathmandu', note: 'Ancient UNESCO Buddhist stupas painted with watchful eyes.' },
      { name: 'Pashupatinath Temple', location: 'Kathmandu', note: 'Sacred pagoda temple complex along the Bagmati River.' },
      { name: 'Lumbini Maya Devi Temple', location: 'Rupandehi', note: 'UNESCO pilgrimage birthplace of Siddhartha Gautama (Buddha).' },
    ],
    popularPlaces: [
      { name: 'Pokhara & Annapurna Range', type: 'Lakes & Peaks', note: 'Phewa Lake reflections of snow-capped Machapuchare.' },
      { name: 'Everest Region (Sagarmatha)', type: 'Himalayas', note: 'Namche Bazaar and world-famous trekking trails.' },
      { name: 'Chitwan National Park', type: 'Wildlife', note: 'Subtropical Terai jungle home to one-horned rhinos.' },
    ],
    military: {
      branchSummary: 'Nepali Army',
      branches: ['Nepali Army Ground Forces', 'Nepali Army Air Service'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Renowned for high-altitude mountain capability and long-standing UN peacekeeping deployments.',
    },
    seasons: {
      climateZone: 'Subtropical Terai Plains to High-Alpine Himalayas',
      hemisphere: 'Northern Hemisphere',
      overview: 'Dramatic altitude range produces everything from warm plains to freezing Himalayan peaks.',
      seasons: [
        { name: 'Spring', months: 'March – May', summary: 'Blooming red rhododendrons and clear morning mountain views.' },
        { name: 'Monsoon', months: 'June – August', summary: 'Heavy rains nourishing lush green terraced hills.' },
        { name: 'Autumn', months: 'September – November', summary: 'Crystal-clear Himalayan visibility and major festivals (Dashain/Tihar).' },
        { name: 'Winter', months: 'December – February', summary: 'Crisp sunny days in Kathmandu and snow above 2,500m.' },
      ],
    },
    states: [
      { name: 'Koshi Province', capital: 'Biratnagar' },
      { name: 'Madhesh Province', capital: 'Janakpur' },
      { name: 'Bagmati Province', capital: 'Hetauda' },
      { name: 'Gandaki Province', capital: 'Pokhara' },
      { name: 'Lumbini Province', capital: 'Deukhuri (Rapti)' },
      { name: 'Karnali Province', capital: 'Birendranagar' },
      { name: 'Sudurpashchim Province', capital: 'Godawari' },
    ],
  },

  LKA: {
    governmentType: 'Unitary Semi-Presidential Republic',
    drivingSide: 'Left',
    totalStatesCount: 9,
    divisionLabel: '9 Provinces',
    nationalSymbols: { bird: 'Sri Lanka Junglefowl', flower: 'Blue Water Lily' },
    monuments: [
      { name: 'Sigiriya Lion Rock', location: 'Matale District', note: '5th-century royal fortress palace perched atop a 200m granite rock.' },
      { name: 'Temple of the Sacred Tooth Relic', location: 'Kandy', note: 'Gilded royal temple complex overlooking Kandy Lake.' },
      { name: 'Galle Dutch Fort', location: 'Galle', note: 'UNESCO-listed 16th-century seaside fortified town.' },
    ],
    popularPlaces: [
      { name: 'Ella & Nuwara Eliya', type: 'Tea Highlands', note: 'Scenic misty hill railways, Nine Arch Bridge, and Ceylon tea estates.' },
      { name: 'Yala National Park', type: 'Wildlife Safari', note: 'Coastal jungle renowned for leopards and wild elephants.' },
      { name: 'Mirissa & Trincomalee', type: 'Beaches', note: 'Palm-fringed beaches and blue-whale watching coasts.' },
    ],
    military: {
      branchSummary: 'Sri Lanka Armed Forces',
      branches: ['Sri Lanka Army', 'Sri Lanka Navy', 'Sri Lanka Air Force'],
      serviceType: 'All-volunteer professional force',
      defenseNote: 'Maintains maritime patrol across busy Indian Ocean shipping lanes.',
    },
    seasons: {
      climateZone: 'Tropical Monsoon Island (Dual Monsoon Pattern)',
      hemisphere: 'Northern Hemisphere (6°–9° N)',
      overview: 'Warm coastal breezes year-round with two opposing monsoons so one side of the island is always sunny.',
      seasons: [
        { name: 'Southwest Dry / East Monsoon', months: 'December – April', summary: 'Sunny skies over Colombo, Galle, and southern beaches.' },
        { name: 'Yala Southwest Monsoon', months: 'May – September', summary: 'Rains in the southwest while Trincomalee and the east coast stay sunny.' },
        { name: 'Inter-Monsoon', months: 'October – November', summary: 'Warm tropical showers and lush emerald tea hills.' },
      ],
    },
    states: [
      { name: 'Western Province', capital: 'Colombo' }, { name: 'Central Province', capital: 'Kandy' },
      { name: 'Southern Province', capital: 'Galle' }, { name: 'Northern Province', capital: 'Jaffna' },
      { name: 'Eastern Province', capital: 'Trincomalee' }, { name: 'North Western Province', capital: 'Kurunegala' },
      { name: 'North Central Province', capital: 'Anuradhapura' }, { name: 'Uva Province', capital: 'Badulla' },
      { name: 'Sabaragamuwa Province', capital: 'Ratnapura' },
    ],
  },

  BGD: {
    governmentType: 'Unitary Parliamentary Republic',
    drivingSide: 'Left',
    totalStatesCount: 8,
    divisionLabel: '8 Administrative Divisions',
    nationalSymbols: { animal: 'Royal Bengal Tiger', bird: 'Oriental Magpie-Robin (Doyel)', flower: 'White Water Lily (Shapla)' },
    monuments: [
      { name: 'Lalbagh Fort', location: 'Dhaka', note: 'Incomplete 17th-century Mughal fort complex with landscaped gardens.' },
      { name: 'Ahsan Manzil (Pink Palace)', location: 'Dhaka', note: 'Restored riverside residential palace along the Buriganga River.' },
      { name: 'Sixty Dome Mosque (Shat Gombuj)', location: 'Bagerhat', note: 'UNESCO 15th-century terracotta mosque with 77 domes.' },
    ],
    popularPlaces: [
      { name: 'Sundarbans Mangrove Forest', type: 'UNESCO Nature', note: 'World’s largest tidal mangrove forest and Royal Bengal tiger habitat.' },
      { name: "Cox's Bazar", type: 'Coastline', note: 'World’s longest natural uninterrupted sea beach along the Bay of Bengal.' },
      { name: 'Sylhet Tea Gardens', type: 'Hill & Tea', note: 'Rolling emerald tea estates and crystal rivers in the northeast.' },
    ],
    military: {
      branchSummary: 'Bangladesh Armed Forces',
      branches: ['Bangladesh Army', 'Bangladesh Navy', 'Bangladesh Air Force'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Top global contributor to UN Peacekeeping operations with modernized coastal and riverine capabilities.',
    },
    seasons: {
      climateZone: 'Subtropical Monsoon (6 Traditional Seasons)',
      hemisphere: 'Northern Hemisphere',
      overview: 'Warm delta climate defined by six classic Bengali seasons from summer mango breezes to lush monsoon rivers.',
      seasons: [
        { name: 'Grishma (Summer)', months: 'Mid-April – Mid-June', summary: 'Warm days with afternoon Nor’wester showers.' },
        { name: 'Barsha (Monsoon)', months: 'Mid-June – Mid-August', summary: 'Full river delta rains nourishing lush green paddy fields.' },
        { name: 'Sharat & Hemanta (Autumn)', months: 'Mid-August – Mid-December', summary: 'White kashful reeds along riverbanks and golden rice harvest.' },
        { name: 'Sheet & Basanta (Winter/Spring)', months: 'Mid-December – Mid-April', summary: 'Mild cool winters (12°C–24°C) and blooming palash flowers.' },
      ],
    },
    states: [
      { name: 'Dhaka Division', capital: 'Dhaka' }, { name: 'Chattogram Division', capital: 'Chattogram' },
      { name: 'Rajshahi Division', capital: 'Rajshahi' }, { name: 'Khulna Division', capital: 'Khulna' },
      { name: 'Barishal Division', capital: 'Barishal' }, { name: 'Sylhet Division', capital: 'Sylhet' },
      { name: 'Rangpur Division', capital: 'Rangpur' }, { name: 'Mymensingh Division', capital: 'Mymensingh' },
    ],
  },

  IDN: {
    governmentType: 'Unitary Presidential Republic',
    drivingSide: 'Left',
    totalStatesCount: 38,
    divisionLabel: '38 Provinces (Archipelago)',
    nationalSymbols: { emblem: 'Garuda Pancasila', bird: 'Javan Hawk-Eagle', flower: 'Jasminum sambac & Moon Orchid' },
    monuments: [
      { name: 'Borobudur Temple', location: 'Central Java', note: 'World’s largest 9th-century Buddhist monument with 2,672 relief panels.' },
      { name: 'Prambanan Temple', location: 'Yogyakarta', note: 'UNESCO Hindu temple compound renowned for towering stone spires.' },
      { name: 'Monas (National Monument)', location: 'Jakarta', note: '132-metre obelisk topped with a gold-foil flame.' },
    ],
    popularPlaces: [
      { name: 'Bali (Ubud & Uluwatu)', type: 'Island & Culture', note: 'Emerald rice terraces, cliffside sea temples, and surf beaches.' },
      { name: 'Komodo National Park', type: 'Wildlife', note: 'Volcanic islands home to the Komodo dragon and pink beaches.' },
      { name: 'Mount Bromo', type: 'Volcano', note: 'Dramatic sunrise caldera across East Java’s Sea of Sand.' },
    ],
    military: {
      branchSummary: 'Indonesian National Armed Forces (TNI)',
      branches: ['Indonesian Army (TNI-AD)', 'Indonesian Navy (TNI-AL)', 'Indonesian Air Force (TNI-AU)'],
      serviceType: 'All-volunteer archipelagic defense force',
      defenseNote: 'Focused on securing over 17,000 islands and strategic Southeast Asian sea lanes.',
    },
    seasons: {
      climateZone: 'Equatorial Tropical Maritime',
      hemisphere: 'Straddles the Equator (Mostly Southern)',
      overview: 'Warm tropical temperatures year-round divided between sunny dry months and humid monsoon rains.',
      seasons: [
        { name: 'Dry Season (Kemarau)', months: 'May – September', summary: 'Sunny breezy skies ideal for Bali, Komodo, and Java volcanoes.' },
        { name: 'Wet Monsoon Season (Hujan)', months: 'October – April', summary: 'Warm tropical showers, vibrant green rice terraces, and calm mornings.' },
      ],
    },
    states: [
      { name: 'DKI Jakarta', capital: 'Jakarta' }, { name: 'Bali', capital: 'Denpasar' },
      { name: 'West Java', capital: 'Bandung' }, { name: 'East Java', capital: 'Surabaya' },
      { name: 'Central Java', capital: 'Semarang' }, { name: 'DI Yogyakarta', capital: 'Yogyakarta' },
      { name: 'North Sumatra', capital: 'Medan' }, { name: 'South Sulawesi', capital: 'Makassar' },
    ],
  },

  TUR: {
    governmentType: 'Unitary Presidential Constitutional Republic',
    drivingSide: 'Right',
    totalStatesCount: 81,
    divisionLabel: '81 Provinces',
    monuments: [
      { name: 'Hagia Sophia', location: 'Istanbul', note: '1,500-year-old architectural marvel overlooking the Bosphorus.' },
      { name: 'Blue Mosque & Topkapi Palace', location: 'Istanbul', note: 'Six-minaret Ottoman mosque and historic imperial court.' },
      { name: 'Ephesus Ancient City', location: 'İzmir Province', note: 'Best-preserved classical Roman ruins on the Aegean coast.' },
    ],
    popularPlaces: [
      { name: 'Cappadocia', type: 'Geological Wonder', note: 'Fairy-chimney rock valleys famous for dawn hot-air balloons.' },
      { name: 'Istanbul', type: 'Transcontinental City', note: 'Grand Bazaar, Bosphorus ferries bridging Europe and Asia.' },
      { name: 'Pamukkale', type: 'Thermal Terraces', note: 'Snow-white travertine mineral pools above ancient Hierapolis.' },
    ],
    military: {
      branchSummary: 'Turkish Armed Forces (TSK)',
      branches: ['Turkish Land Forces', 'Turkish Naval Forces', 'Turkish Air Force'],
      serviceType: 'Mixed conscription & professional corps (NATO member)',
      defenseNote: 'Second-largest standing force in NATO protecting the Bosphorus straits and eastern Mediterranean.',
    },
    seasons: {
      climateZone: 'Mediterranean Coast & Continental Anatolian Plateau',
      hemisphere: 'Northern Hemisphere',
      seasons: [
        { name: 'Spring', months: 'April – May', summary: 'Mild tulip season in Istanbul and clear days in Cappadocia.' },
        { name: 'Summer', months: 'June – August', summary: 'Hot sunny weather along Antalya/Bodrum beaches.' },
        { name: 'Autumn', months: 'September – November', summary: 'Warm Aegean seas and crisp plateau mornings.' },
        { name: 'Winter', months: 'December – March', summary: 'Snow across Anatolia; mild rainy winters on the coast.' },
      ],
      overview: 'Warm Mediterranean summers along the Riviera contrasted with snowy winters on the central Anatolian plateau.',
    },
    states: [
      { name: 'Ankara Province', capital: 'Ankara' }, { name: 'Istanbul Province', capital: 'Istanbul' },
      { name: 'İzmir Province', capital: 'İzmir' }, { name: 'Antalya Province', capital: 'Antalya' },
      { name: 'Bursa Province', capital: 'Bursa' }, { name: 'Nevşehir (Cappadocia)', capital: 'Nevşehir' },
    ],
  },

  MEX: {
    governmentType: 'Federal Presidential Constitutional Republic',
    drivingSide: 'Right',
    totalStatesCount: 32,
    divisionLabel: '31 States & Mexico City',
    nationalSymbols: { bird: 'Golden Eagle', flower: 'Dahlia' },
    monuments: [
      { name: 'Chichén Itzá (El Castillo)', location: 'Yucatán', note: 'Iconic step-pyramid Maya temple and UNESCO New7Wonder.' },
      { name: 'Teotihuacán Pyramids', location: 'State of Mexico', note: 'Ancient Mesoamerican Pyramids of the Sun and Moon.' },
      { name: 'Palacio de Bellas Artes', location: 'Mexico City', note: 'Marble Art Nouveau and Art Deco cultural landmark.' },
    ],
    popularPlaces: [
      { name: 'Cancún & Riviera Maya', type: 'Caribbean Coast', note: 'Turquoise reefs, cenotes, and Tulum cliffside ruins.' },
      { name: 'Mexico City & Oaxaca', type: 'Culture & Cuisine', note: 'Historic plazas, Frida Kahlo museum, and culinary heritage.' },
      { name: 'Los Cabos', type: 'Pacific Coast', note: 'Granite sea arches where desert meets the Sea of Cortez.' },
    ],
    military: {
      branchSummary: 'Mexican Armed Forces',
      branches: ['Mexican Army', 'Mexican Navy', 'Mexican Air Force'],
      serviceType: 'Volunteer professional + civic national service',
      defenseNote: 'Prioritizes territorial security, hurricane disaster response (Plan DN-III-E), and dual-ocean coastal defense.',
    },
    seasons: {
      climateZone: 'Tropical Coast, Arid North & Temperate Highlands',
      hemisphere: 'Northern Hemisphere',
      overview: 'Temperate highland climate in Mexico City (~2,200m altitude) contrasted with sunny tropical coasts.',
      seasons: [
        { name: 'Dry Season (Winter–Spring)', months: 'November – April', summary: 'Sunny, low-humidity days across both coasts and highlands.' },
        { name: 'Rainy Season (Summer–Autumn)', months: 'May – October', summary: 'Lush green hills with warm afternoon showers.' },
      ],
    },
    states: [
      { name: 'Mexico City (CDMX)', capital: 'Mexico City' }, { name: 'Jalisco', capital: 'Guadalajara' },
      { name: 'Nuevo León', capital: 'Monterrey' }, { name: 'Yucatán', capital: 'Mérida' },
      { name: 'Quintana Roo', capital: 'Chetumal' }, { name: 'Oaxaca', capital: 'Oaxaca de Juárez' },
    ],
  },

  NZL: {
    governmentType: 'Unitary Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 16,
    divisionLabel: '16 Regions (North & South Islands)',
    nationalSymbols: { bird: 'Kiwi', emblem: 'Silver Fern' },
    monuments: [
      { name: 'Sky Tower', location: 'Auckland', note: '328-metre harbour landmark with 360-degree volcanic island views.' },
      { name: 'Waitangi Treaty Grounds', location: 'Bay of Islands', note: 'Founding historic site of modern New Zealand.' },
    ],
    popularPlaces: [
      { name: 'Milford Sound', type: 'Fiordland', note: 'Glacial fjord framed by Mitre Peak and cascading waterfalls.' },
      { name: 'Queenstown', type: 'Adventure Capital', note: 'Lake Wakatipu framed by The Remarkables mountain range.' },
      { name: 'Rotorua & Hobbiton', type: 'Geothermal & Film', note: 'Bubbling geysers, Maori cultural villages, and lush Waikato hills.' },
    ],
    military: {
      branchSummary: 'New Zealand Defence Force (NZDF)',
      branches: ['New Zealand Army', 'Royal New Zealand Navy', 'Royal New Zealand Air Force'],
      serviceType: 'All-volunteer professional force',
      defenseNote: 'Focused on South Pacific maritime surveillance, peacekeeping, and Antarctic logistics support.',
    },
    seasons: {
      climateZone: 'Temperate Maritime',
      hemisphere: 'Southern Hemisphere (Reversed Seasons)',
      overview: 'Mild coastal climate with reversed Southern Hemisphere seasons and snowy Southern Alps.',
      seasons: [
        { name: 'Summer', months: 'December – February', summary: 'Warm sunny days (20°C–27°C) ideal for beaches and Great Walks.' },
        { name: 'Autumn', months: 'March – May', summary: 'Golden Central Otago poplar leaves and crisp mountain skies.' },
        { name: 'Winter', months: 'June – August', summary: 'Mild cities; powder ski slopes across Queenstown and Mt Ruapehu.' },
        { name: 'Spring', months: 'September – November', summary: 'Lupin blooms and cascading alpine waterfalls.' },
      ],
    },
    states: [
      { name: 'Auckland Region', capital: 'Auckland' }, { name: 'Wellington Region', capital: 'Wellington' },
      { name: 'Canterbury Region', capital: 'Christchurch' }, { name: 'Otago Region', capital: 'Dunedin' },
      { name: 'Waikato Region', capital: 'Hamilton' }, { name: 'Bay of Plenty', capital: 'Whakatāne' },
    ],
  },

  ZAF: {
    governmentType: 'Unitary Dominant-Party Parliamentary Republic',
    drivingSide: 'Left',
    totalStatesCount: 9,
    divisionLabel: '9 Provinces (3 National Capitals)',
    nationalSymbols: { animal: 'Springbok', bird: 'Blue Crane', flower: 'King Protea' },
    monuments: [
      { name: 'Union Buildings', location: 'Pretoria', note: 'Sandstone executive seat set within terraced hillside gardens.' },
      { name: 'Robben Island', location: 'Cape Town', note: 'UNESCO historic island museum overlooking Table Bay.' },
    ],
    popularPlaces: [
      { name: 'Table Mountain & Cape Town', type: 'Natural Wonder', note: 'Flat-topped landmark overlooking two oceans and Cape Point.' },
      { name: 'Kruger National Park', type: 'Wildlife Safari', note: 'Premier Big Five wildlife reserve spanning Limpopo and Mpumalanga.' },
      { name: 'Garden Route', type: 'Scenic Coast', note: 'Coastal lagoons, forests, and whale-watching bays.' },
    ],
    military: {
      branchSummary: 'South African National Defence Force (SANDF)',
      branches: ['South African Army', 'South African Navy', 'South African Air Force', 'Military Health Service'],
      serviceType: 'All-volunteer professional force',
      defenseNote: 'Key African Union peacekeeping partner safeguarding maritime routes around the Cape of Good Hope.',
    },
    seasons: {
      climateZone: 'Subtropical Plateau & Mediterranean Cape',
      hemisphere: 'Southern Hemisphere',
      overview: 'Warm sunny plateau weather contrasted by mild Mediterranean Cape seasons.',
      seasons: [
        { name: 'Summer', months: 'December – February', summary: 'Warm dry sunny Cape summers; afternoon thunderstorms in Johannesburg.' },
        { name: 'Autumn', months: 'March – May', summary: 'Crisp mild days — great for wine valleys and safaris.' },
        { name: 'Winter', months: 'June – August', summary: 'Dry sunny safari weather in Kruger; cool rainy winter in Cape Town.' },
        { name: 'Spring', months: 'September – November', summary: 'Wildflower blooms in Namaqualand and jacaranda trees in Pretoria.' },
      ],
    },
    states: [
      { name: 'Gauteng', capital: 'Johannesburg' }, { name: 'Western Cape', capital: 'Cape Town' },
      { name: 'KwaZulu-Natal', capital: 'Pietermaritzburg' }, { name: 'Eastern Cape', capital: 'Bhisho' },
      { name: 'Limpopo', capital: 'Polokwane' }, { name: 'Mpumalanga', capital: 'Mbombela' },
      { name: 'Free State', capital: 'Bloemfontein' }, { name: 'North West', capital: 'Mahikeng' },
      { name: 'Northern Cape', capital: 'Kimberley' },
    ],
  },

  MYS: {
    governmentType: 'Federal Parliamentary Constitutional Monarchy',
    drivingSide: 'Left',
    totalStatesCount: 16,
    divisionLabel: '13 States & 3 Federal Territories',
    nationalSymbols: { animal: 'Malayan Tiger', bird: 'Rhinoceros Hornbill', flower: 'Hibiscus (Bunga Raya)' },
    monuments: [
      { name: 'Petronas Twin Towers', location: 'Kuala Lumpur', note: '451.9m stainless-steel-clad twin skyscrapers linked by a skybridge.' },
      { name: 'Batu Caves', location: 'Selangor', note: 'Limestone caverns and 272 rainbow steps leading to temple shrines.' },
    ],
    popularPlaces: [
      { name: 'Kuala Lumpur', type: 'Capital', note: 'Skyline towers, Bukit Bintang, and Merdeka Square.' },
      { name: 'Penang (George Town)', type: 'UNESCO Heritage', note: 'Street art, heritage mansions, and renowned Asian street food.' },
      { name: 'Langkawi & Borneo (Sabah)', type: 'Islands & Rainforest', note: 'Sky bridges, coral reefs, and Mount Kinabalu.' },
    ],
    military: {
      branchSummary: 'Malaysian Armed Forces (ATM)',
      branches: ['Malaysian Army', 'Royal Malaysian Navy', 'Royal Malaysian Air Force'],
      serviceType: 'All-volunteer professional military force',
      defenseNote: 'Protects Strait of Malacca maritime corridors and Sabah/Sarawak airspace.',
    },
    seasons: {
      climateZone: 'Equatorial Tropical Rainforest',
      hemisphere: 'Northern Hemisphere',
      overview: 'Warm tropical weather year-round (26°C–33°C) with opposing coastal monsoons.',
      seasons: [
        { name: 'Southwest Monsoon', months: 'May – September', summary: 'Sunny East Coast islands (Perhentian/Redang); brief showers in west.' },
        { name: 'Northeast Monsoon', months: 'November – March', summary: 'Sunny dry beach season on Langkawi and Penang.' },
      ],
    },
    states: [
      { name: 'Selangor', capital: 'Shah Alam' }, { name: 'Johor', capital: 'Johor Bahru' },
      { name: 'Penang', capital: 'George Town' }, { name: 'Sabah', capital: 'Kota Kinabalu' },
      { name: 'Sarawak', capital: 'Kuching' }, { name: 'Perak', capital: 'Ipoh' },
      { name: 'Pahang', capital: 'Kuantan' }, { name: 'Melaka', capital: 'Malacca City' },
      { name: 'Kuala Lumpur (FT)', capital: 'Kuala Lumpur' },
    ],
  },

  GRC: {
    governmentType: 'Unitary Parliamentary Republic',
    drivingSide: 'Right',
    totalStatesCount: 13,
    divisionLabel: '13 Administrative Regions',
    monuments: [
      { name: 'Acropolis & Parthenon', location: 'Athens', note: '5th-century BC marble citadel crowning ancient Athens.' },
      { name: 'Temple of Poseidon', location: 'Cape Sounion', note: 'Clifftop Doric columns overlooking the Aegean Sea.' },
    ],
    popularPlaces: [
      { name: 'Santorini & Mykonos', type: 'Cyclades Islands', note: 'Whitewashed cliff villages perched above blue Aegean calderas.' },
      { name: 'Meteora Monasteries', type: 'UNESCO Heritage', note: 'Historic monasteries perched atop towering sandstone pillars.' },
      { name: 'Crete & Rhodes', type: 'Historic Islands', note: 'Minoan palaces, medieval knights’ streets, and turquoise coves.' },
    ],
    military: {
      branchSummary: 'Hellenic Armed Forces',
      branches: ['Hellenic Army', 'Hellenic Navy', 'Hellenic Air Force'],
      serviceType: 'Conscription + volunteer professional corps (NATO)',
      defenseNote: 'Focused on Aegean archipelago maritime and air readiness.',
    },
    seasons: {
      climateZone: 'Mediterranean',
      hemisphere: 'Northern Hemisphere',
      overview: 'Dry sun-drenched summers and mild Mediterranean winters.',
      seasons: [
        { name: 'Spring', months: 'April – May', summary: 'Wildflower hills and comfortable sightseeing temperatures (18°C–25°C).' },
        { name: 'Summer', months: 'June – August', summary: 'Hot sunny island weather cooled by Aegean Meltemi breezes.' },
        { name: 'Autumn', months: 'September – November', summary: 'Warm swimming seas and gentle sunshine through October.' },
        { name: 'Winter', months: 'December – March', summary: 'Mild rainy Athens winters; light snow on Mount Olympus and northern peaks.' },
      ],
    },
    states: [
      { name: 'Attica', capital: 'Athens' }, { name: 'Central Macedonia', capital: 'Thessaloniki' },
      { name: 'Crete', capital: 'Heraklion' }, { name: 'South Aegean', capital: 'Ermoupoli' },
      { name: 'Peloponnese', capital: 'Tripoli' },
    ],
  },
};

export function deriveSeasonsFromLatitude(
  lat: number | undefined,
  region: string
): CountrySeasonsInfo {
  if (typeof lat !== 'number' || !Number.isFinite(lat)) {
    return {
      climateZone: `${region} Regional Climate`,
      hemisphere: 'Global Reference',
      overview: 'Seasonal pattern varies by altitude, coastline proximity, and regional winds.',
      seasons: [
        { name: 'Dry / Clear Season', months: 'Regional Cycle', summary: 'Lower cloud cover and calmer daytime travel conditions.' },
        { name: 'Wet / Peak Rainfall Season', months: 'Regional Cycle', summary: 'Higher humidity and seasonal rainfall supporting agriculture.' },
      ],
    };
  }

  const absLat = Math.abs(lat);
  const hemisphere =
    absLat < 5
      ? 'Equatorial Belt (Straddles Equator)'
      : lat >= 0
        ? 'Northern Hemisphere'
        : 'Southern Hemisphere';

  if (absLat < 15) {
    return {
      climateZone: 'Tropical / Equatorial Climate',
      hemisphere,
      overview: 'Warm year-round temperatures driven primarily by wet monsoon/trade-wind and drier sunlit months rather than freezing winters.',
      seasons: [
        { name: 'Warm Dry / Breezy Period', months: lat >= 0 ? 'December – April' : 'May – September', summary: 'Bright sunshine, lower humidity, and comfortable evenings.' },
        { name: 'Tropical Wet / Monsoon Period', months: lat >= 0 ? 'May – November' : 'October – April', summary: 'Warm tropical showers and lush green vegetation.' },
      ],
    };
  }

  if (absLat < 30) {
    const isNorth = lat >= 0;
    return {
      climateZone: 'Subtropical / Arid-Monsoon Belt',
      hemisphere,
      overview: 'Distinct warm summers paired with mild, sunny winters and regional monsoon or desert wind patterns.',
      seasons: [
        { name: 'Mild Winter', months: isNorth ? 'December – February' : 'June – August', summary: 'Comfortable daytime temperatures and cool clear nights.' },
        { name: 'Hot / Pre-Wet Season', months: isNorth ? 'March – May' : 'September – November', summary: 'Rising temperatures with high afternoon sunshine.' },
        { name: 'Monsoon / Wet Transition', months: isNorth ? 'June – September' : 'December – March', summary: 'Seasonal humidity, coastal breezes, or regional rains.' },
        { name: 'Post-Wet / Pleasant Autumn', months: isNorth ? 'October – November' : 'April – May', summary: 'Settled skies transitioning smoothly into winter.' },
      ],
    };
  }

  if (absLat < 55) {
    const isNorth = lat >= 0;
    return {
      climateZone: 'Temperate Four-Season Climate',
      hemisphere,
      overview: 'Experiences four distinct calendar seasons with warm summers and cool-to-cold winters.',
      seasons: [
        { name: 'Spring', months: isNorth ? 'March – May' : 'September – November', summary: 'Gradual warming, blooming landscapes, and mild rain.' },
        { name: 'Summer', months: isNorth ? 'June – August' : 'December – February', summary: 'Long daylight hours and the warmest temperatures of the year.' },
        { name: 'Autumn', months: isNorth ? 'September – November' : 'March – May', summary: 'Crisp mornings, falling leaves, and cooling afternoons.' },
        { name: 'Winter', months: isNorth ? 'December – February' : 'June – August', summary: 'Shorter days, cold air, and frost or snow depending on elevation.' },
      ],
    };
  }

  const isNorth = lat >= 0;
  return {
    climateZone: 'Subpolar / High-Latitude Boreal Climate',
    hemisphere,
    overview: 'Long, snowy winters with dramatic seasonal daylight shifts and brief, bright cool summers.',
    seasons: [
      { name: 'Winter', months: isNorth ? 'November – March' : 'May – September', summary: 'Sub-zero cold, snowfall, and very short daylight hours.' },
      { name: 'Spring Breakup', months: isNorth ? 'April – May' : 'October – November', summary: 'Rapid snowmelt and lengthening daylight.' },
      { name: 'Brief Summer', months: isNorth ? 'June – August' : 'December – February', summary: 'Very long midnight-sun daylight and mild 12°C–22°C afternoons.' },
      { name: 'Early Autumn', months: isNorth ? 'September – October' : 'March – April', summary: 'Rapid cooling ahead of early frost and aurora season.' },
    ],
  };
}

export function getCuratedCountryEnrichment(alpha3Code: string): CuratedCountryEnrichment | null {
  return CURATED_COUNTRIES[alpha3Code.toUpperCase()] ?? null;
}
