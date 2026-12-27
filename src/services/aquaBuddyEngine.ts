import type { AwarenessDataset } from '../types/awareness';
import type { AppSection, Language, SeedDatasetV2 } from '../types/v2';
import type { WeatherLoadResult } from '../types/weather';
import { wmoCondition } from './weatherProviders';

export interface ChatAction {
  labelEn: string;
  labelTe: string;
  section: AppSection;
}

export interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  timestamp: string;
  actions?: ChatAction[];
  sourceLabel?: string;
}

interface KnowledgeEntry {
  id: string;
  keywords: string[];
  answerEn: string;
  answerTe: string;
  actions?: ChatAction[];
  sourceLabel: string;
}

const CORE_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'namaste', 'namaskaram', 'vanakkam', 'హలో', 'నమస్కారం', 'హాయ్', 'who are you', 'what can you do'],
    answerEn:
      'Namaste! I am **Aqua Buddy**, Vizag Aqua’s 100% offline, open-source water & weather guide for Visakhapatnam.\n\nAsk me about:\n• **₹15 RO hub self-pickup (no home delivery)**\n• **Partner bulk delivery** for companies & gated communities\n• **3k / 5k / 10k L tankers & cost splitting**\n• **Deliver / Sell via Vizag Aqua** partner onboarding\n• **Today’s Vizag weather, rain & RWH**\n• **TDS / pH / RO reject-water safety**',
    answerTe:
      'నమస్కారం! నేను **ఆక్వా బడ్డీ**, విశాఖపట్నం కోసం 100% ఆఫ్‌లైన్, ఓపెన్-సోర్స్ నీటి & వాతావరణ సహాయకుడిని.\n\nనన్ను అడగండి:\n• **₹15 RO హబ్ పికప్ (హోమ్ డెలివరీ లేదు)**\n• **కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు పార్ట్‌నర్ డెలివరీ**\n• **ట్యాంకర్ బుకింగ్ & ఖర్చు విభజన**\n• **పార్ట్‌నర్‌గా చేరడం / డెలివరీ చేయడం**\n• **నేటి విశాఖ వాతావరణం & RWH**\n• **TDS / pH / RO రిజెక్ట్ నీటి భద్రత**',
    actions: [
      { labelEn: 'Book / Bulk Hub', labelTe: 'బుక్ / బల్క్ హబ్', section: 'book' },
      { labelEn: 'Live Weather', labelTe: 'వాతావరణం', section: 'weather' },
      { labelEn: 'Learn & RWH', labelTe: 'నేర్చుకోండి', section: 'awareness' },
    ],
    sourceLabel: 'Aqua Buddy Core KB',
  },
  {
    id: 'pricing_can',
    keywords: ['price', 'cost', 'rate', 'rupee', 'rs', '15', 'can', '20l', 'ro', 'pickup', 'delivery', 'home delivery', 'charge', 'bulk', 'b2b', 'partner', 'ధర', 'క్యాన్', 'పికప్', 'డెలివరీ'],
    answerEn:
      'How Vizag Aqua works:\n• **Individual 20L RO Cans:** Flat **₹15 Hub Self-Pickup** (bring your empty can). We do **not** offer single-can home delivery.\n• **Partner Delivery (Bulk & Groups):** Our verified partners deliver 20L cans, bottled cases & tankers to **companies, IT parks, gated communities, apartments, hotels & events**.\n• **Want to deliver via Vizag Aqua?** Register under **Book → Sell / Deliver**!',
    answerTe:
      'వైజాగ్ ఆక్వా సేవా విధానం:\n• **వ్యక్తిగత 20L RO క్యాన్లు:** RO హబ్ వద్ద **₹15 పికప్** మాత్రమే (హోమ్ డెలివరీ లేదు).\n• **పార్ట్‌నర్ బల్క్ డెలివరీ:** **కంపెనీలు, ఐటీ పార్కులు, గేటెడ్ కమ్యూనిటీలు, అపార్ట్‌మెంట్లు & హోటళ్లకు** మా పార్ట్‌నర్లు డెలివరీ చేస్తారు.\n• **డెలివరీ చేయాలనుకుంటున్నారా?** **బుక్ → సెల్ / డెలివర్**‌లో చేరండి!',
    actions: [{ labelEn: 'Open Pickup & Bulk Hub', labelTe: 'పికప్ & బల్క్ హబ్', section: 'book' }],
    sourceLabel: 'Service & Pricing Model',
  },
  {
    id: 'tanker',
    keywords: ['tanker', '3000', '5000', '10000', '3k', '5k', '10k', 'bulk', 'split', 'share', 'apartment', 'colony', 'ట్యాంకర్', 'షేర్', 'అపార్ట్‌మెంట్'],
    answerEn:
      'You can book **3,000 L, 5,000 L, or 10,000 L** tankers in **Book** (indicative rates — final prices may vary on demand, distance & slot).\nTo save money, use the **Shared Tanker Contribution Calculator** inside **Community** — it evenly splits total tanker cost and liters per household for apartments and colonies.',
    answerTe:
      '**బుక్** విభాగంలో **3,000L, 5,000L, లేదా 10,000L** ట్యాంకర్లను బుక్ చేయవచ్చు (ధరలు డిమాండ్ & దూరం ఆధారంగా మారవచ్చు).\nఖర్చు తగ్గించడానికి **కమ్యూనిటీ** లోని **షేర్డ్ ట్యాంకర్ కాలిక్యులేటర్** ద్వారా కుటుంబాల మధ్య ఖర్చు & నీటిని సమానంగా విభజించుకోండి.',
    actions: [
      { labelEn: 'Book Tanker', labelTe: 'ట్యాంకర్ బుక్', section: 'book' },
      { labelEn: 'Split Cost', labelTe: 'ఖర్చు విభజన', section: 'communities' },
    ],
    sourceLabel: 'Tanker & Community KB',
  },
  {
    id: 'ro_reject',
    keywords: ['ro reject', 'waste water', 'reject water', 'plants', 'garden', 'mopping', 'tds', 'salinity', 'రిజెక్ట్', 'మొక్కలు', 'తొలగించిన నీరు'],
    answerEn:
      '**Can you reuse RO reject water?**\nYes — with **safety caution**:\n• **Best safe uses:** flushing toilets, mopping floors, washing exterior stairs, or pre-rinsing utensils.\n• **Plants & garden:** test salinity/TDS first! RO reject concentrates dissolved salts; only use it on **salt-tolerant plants** or **diluted**, never on delicate seedlings or drinking vessels.\n• **Never** drink or cook with RO reject water.',
    answerTe:
      '**RO రిజెక్ట్ నీటిని మళ్లీ వాడవచ్చా?**\nఅవును — **భద్రతా జాగ్రత్తలతో**:\n• **ఉత్తమ వాడకం:** టాయిలెట్ ఫ్లషింగ్, ఫ్లోర్ తుడవడం, బయట మెట్లు కడగడం.\n• **మొక్కలు:** ఇందులో ఉప్పు/TDS ఎక్కువ ఉంటుంది; నేరుగా చిన్న మొక్కలకు పోయకండి. కలిపి (dilute) లేదా ఉప్పు తట్టుకునే మొక్కలకు మాత్రమే వాడండి.\n• తాగడానికి లేదా వంటకు **ఎప్పుడూ వాడకండి**.',
    actions: [{ labelEn: 'Home Guides', labelTe: 'గృహ గైడ్‌లు', section: 'awareness' }],
    sourceLabel: 'Water Safety Guide',
  },
  {
    id: 'rwh',
    keywords: ['rainwater', 'harvesting', 'rwh', 'roof', 'recharge', 'pit', 'borewell', 'aquifer', 'first flush', 'monsoon', 'వర్షపు నీరు', 'రీఛార్జ్', 'బోర్‌వెల్', 'పైకప్పు'],
    answerEn:
      '**Rainwater Harvesting (RWH)** turns Vizag’s monsoon rain into stored or groundwater supply:\n1. Clean roof & gutters before showers.\n2. Install a leaf mesh + **first-flush diverter** (skips the first 5–10 mins of dusty runoff).\n3. Route clean filtered water to a **covered sump** or a **recharge pit** filled with pebbles/sand.\n\n**Formula:** `Roof Area (m²) × Rainfall (mm) × Efficiency (0.8)` = Annual Liters!\nTry the interactive calculator in **Learn**.',
    answerTe:
      '**వర్షపు నీటి సంరక్షణ (RWH)** ద్వారా విశాఖ వర్షాలను భూగర్భ జలాలుగా మార్చవచ్చు:\n1. వర్షానికి ముందే పైకప్పు & గొట్టాలు శుభ్రం చేయండి.\n2. ఆకుల జాలీ + **ఫస్ట్-ఫ్లష్ డైవర్టర్** వాడండి.\n3. శుభ్రమైన నీటిని సంప్ లేదా **రీఛార్జ్ గుంతలోకి** పంపండి.\n**లెక్క:** `పైకప్పు (m²) × వర్షపాతం (mm) × 0.8` = లీటర్లు!',
    actions: [
      { labelEn: 'RWH Calculator', labelTe: 'RWH కాలిక్యులేటర్', section: 'awareness' },
      { labelEn: 'Rain Intel', labelTe: 'వర్ష సమాచారం', section: 'weather' },
    ],
    sourceLabel: 'RWH Module',
  },
  {
    id: 'tds_quality',
    keywords: ['tds', 'ph', 'chlorine', 'turbidity', 'safe drinking', 'quality', 'test', 'boil', 'నాణ్యత', 'తాగునీరు', 'మరిగించడం'],
    answerEn:
      '**Drinking Water Quality Basics (BIS reference guidelines):**\n• **TDS:** Generally pleasant under ~300–500 ppm (very low TDS < 50 ppm tastes flat; high TDS needs proper treatment).\n• **pH:** Target range **6.5 – 8.5**.\n• **Turbidity:** Should look crystal clear (< 1 NTU desirable).\n• Check sample local test logs inside **Water Intel**. Always boil or filter water from uncertain sources.',
    answerTe:
      '**తాగునీటి నాణ్యత సూచనలు (BIS):**\n• **TDS:** సాధారణంగా 300–500 ppm లోపు మంచిది.\n• **pH:** **6.5 – 8.5** మధ్య ఉండాలి.\n• **స్పష్టత:** నీరు శుభ్రంగా, మట్టి లేకుండా ఉండాలి.\nస్థానిక నమూనా టెస్ట్ వివరాలను **నీటి సమాచారం** లో చూడండి.',
    actions: [{ labelEn: 'Water Intel', labelTe: 'నీటి సమాచారం', section: 'intelligence' }],
    sourceLabel: 'Quality Reference',
  },
  {
    id: 'leak_report',
    keywords: ['leak', 'broken', 'pipe', 'shortage', 'overflow', 'contamination', 'report', 'complaint', 'alert', 'లీక్', 'పైప్', 'కొరత', 'నివేదిక', 'ఓవర్‌ఫ్లో'],
    answerEn:
      'To log a **pipe leak, tank overflow, contamination, or dry borewell**:\n1. Open **Reports**.\n2. Select your Vizag locality, severity, and add a landmark.\n3. Neighbours can tap **Confirm (+1)** on local reports.\n*(Note: Reports are stored locally on this device in the prototype preview — for real GVMC emergencies use official municipal helplines.)*',
    answerTe:
      '**లీక్, ట్యాంక్ ఓవర్‌ఫ్లో లేదా నీటి కొరత నివేదించడానికి:**\n1. **నివేదికలు** తెరవండి.\n2. మీ ప్రాంతం, తీవ్రత & ల్యాండ్‌మార్క్ జోడించండి.\n*(ప్రివ్యూలో నివేదికలు ఈ పరికరంలోనే సేవ్ అవుతాయి — అత్యవసర పరిస్థితులలో అధికారిక GVMC హెల్ప్‌లైన్‌ను సంప్రదించండి.)*',
    actions: [
      { labelEn: 'Report Leak', labelTe: 'లీక్ నివేదించు', section: 'reports' },
      { labelEn: 'Open Map', labelTe: 'మ్యాప్', section: 'map' },
    ],
    sourceLabel: 'Civic Reporting KB',
  },
  {
    id: 'cyclone_imd',
    keywords: ['cyclone', 'storm', 'imd', 'warning', 'heavy rain', 'heatwave', 'flood', 'disaster', 'apsdma', 'తుఫాను', 'భారీ వర్షం', 'వడగాల్పు', 'హెచ్చరిక'],
    answerEn:
      '**Official Severe Weather Warnings:**\nVizag Aqua **never fabricates** cyclone or heavy-rain alerts. Always verify directly from:\n• **IMD Mausam** (`mausam.imd.gov.in`)\n• **IMD Visakhapatnam CWC** (`mausam.imd.gov.in/visakhapatnam/`)\n• **AP SDMA** (`apsdma.ap.gov.in`)\n\nDuring warnings: store extra covered drinking water, charge phones, secure overhead tank lids, and clear roof drains.',
    answerTe:
      '**అధికారిక తీవ్ర వాతావరణ హెచ్చరికలు:**\nవైజాగ్ ఆక్వా ఎప్పుడూ నకిలీ తుఫాను/వర్షపు హెచ్చరికలను చూపించదు. అధికారిక సమాచారం కోసం:\n• **IMD Mausam** (`mausam.imd.gov.in`)\n• **IMD విశాఖ కేంద్రం**\n• **AP SDMA**\nమూతపెట్టిన తాగునీటిని నిల్వ చేసి, ట్యాంక్ మూతలు సురక్షితంగా కట్టండి.',
    actions: [{ labelEn: 'Official Alerts', labelTe: 'అధికారిక హెచ్చరికలు', section: 'weather' }],
    sourceLabel: 'IMD Safety Guidance',
  },
  {
    id: 'save_water',
    keywords: ['save', 'conserve', 'tips', 'home', 'bath', 'shower', 'brush', 'kitchen', 'washing machine', 'drip', 'పొదుపు', 'సంరక్షణ', 'నీరు', 'స్నానం'],
    answerEn:
      '**Top 5 Quick Water-Saving Habits at Home:**\n1. Turn off the tap while brushing or soaping dishes.\n2. Fix dripping taps early — steady drips waste liters every single day.\n3. Run washing machines only with full loads.\n4. Use a float valve or simple alarm to stop overhead tank overflows.\n5. Water garden plants in the early morning or after sunset to cut evaporation.',
    answerTe:
      '**ఇంట్లో నీటిని పొదుపు చేసే 5 సులభ మార్గాలు:**\n1. బ్రష్ చేస్తున్నప్పుడు కుళాయి కట్టేయండి.\n2. కారుతున్న కుళాయిలను వెంటనే బాగుచేయండి.\n3. వాషింగ్ మెషిన్ పూర్తి లోడ్ ఉన్నప్పుడే వాడండి.\n4. ఓవర్‌హెడ్ ట్యాంక్ ఓవర్‌ఫ్లో కాకుండా ఫ్లోట్ వాల్వ్ వాడండి.\n5. మొక్కలకు సాయంత్రం మాత్రమే నీళ్లు పోయండి.',
    actions: [{ labelEn: '10 Home Guides', labelTe: '10 గైడ్‌లు', section: 'awareness' }],
    sourceLabel: 'Conservation KB',
  },
  {
    id: 'offline_privacy',
    keywords: ['offline', 'privacy', 'data', 'server', 'database', 'backup', 'export', 'import', 'reset', 'apk', 'download', 'android', 'ఆఫ్‌లైన్', 'డేటా', 'బ్యాకప్', 'డౌన్‌లోడ్'],
    answerEn:
      '**100% Backend-Free & Local-First!**\n• All bookings, community posts, reports, and learning progress stay privately inside **IndexedDB / localStorage** (Web) or **Room / DataStore** (Android).\n• No mandatory API keys, accounts, or servers.\n• Export or restore your JSON backup anytime in **My Aqua**, and download the Android app via **Get App (.apk)** in the bottom footer!',
    answerTe:
      '**100% లోకల్-ఫస్ట్ & సురక్షితం!**\n• మీ డేటా అంతా ఈ పరికరంలోనే (**IndexedDB / Room**) ఉంటుంది.\n• ఎటువంటి సర్వర్ లేదా API కీ అవసరం లేదు.\n• **మై ఆక్వా** లో JSON బ్యాకప్ డౌన్‌లోడ్ చేసుకోవచ్చు.',
    actions: [{ labelEn: 'Backup & Prefs', labelTe: 'బ్యాకప్ & సెట్టింగ్స్', section: 'profile' }],
    sourceLabel: 'Architecture KB',
  },
  {
    id: 'aqua_drops_quiz',
    keywords: ['badge', 'drops', 'aqua drops', 'quiz', 'challenge', 'learn', 'streak', 'points', 'బ్యాడ్జీ', 'క్విజ్', 'ఛాలెంజ్'],
    answerEn:
      'Earn **Aqua Drops** by completing bookings and track **Conservation Badges** in **Learn** by finishing home guides, taking the 6-question water quiz, reading Myth vs Fact cards, and checking off weekly household challenges!',
    answerTe:
      'బుకింగ్స్ ద్వారా **ఆక్వా డ్రాప్స్** పొందండి మరియు **నేర్చుకోండి** విభాగంలోని గైడ్‌లు, క్విజ్, మరియు వారపు ఛాలెంజ్‌ల ద్వారా **బ్యాడ్జీలు** గెలుచుకోండి!',
    actions: [{ labelEn: 'Start Quiz', labelTe: 'క్విజ్ ఆడండి', section: 'awareness' }],
    sourceLabel: 'Learning KB',
  },
  {
    id: 'terms_copyright',
    keywords: ['terms', 'conditions', 'copyright', 'license', 'legal', 'policy', 'privacy', 'price vary', 'demand', 'dynamic', 'disclaimer', 'నిబంధనలు', 'కాపీరైట్', 'ధరలు మారవచ్చు'],
    answerEn:
      '**Terms, Pricing & Copyright Summary:**\n• **Dynamic Pricing:** Prices shown are indicative and **may vary based on demand**, distance, delivery slot, season, fuel costs, GST, and partner rates.\n• **Fulfillment:** 20L RO cans are **Hub Self-Pickup** (no individual home delivery). Partner delivery serves companies, IT parks, gated communities & bulk orders.\n• **Prototype Preview:** Data stays privately on your device; no real payments are charged.\n• **Copyright:** © 2026 Vizag Aqua. All rights reserved.\nOpen **Terms & Conditions** in the footer or **My Aqua** for full details.',
    answerTe:
      '**నిబంధనలు, ధరలు & కాపీరైట్:**\n• **ధరల మార్పు:** చూపిన ధరలు సూచనాత్మకమైనవి మరియు **డిమాండ్, దూరం, స్లాట్, GST & పార్ట్‌నర్ రేట్ల ఆధారంగా మారవచ్చు**.\n• **సేవలు:** 20L క్యాన్లు హబ్ పికప్ మాత్రమే. బల్క్ ఆర్డర్లు పార్ట్‌నర్ల ద్వారా డెలివరీ చేయబడతాయి.\n• **కాపీరైట్:** © 2026 Vizag Aqua. All rights reserved.',
    actions: [{ labelEn: 'My Aqua & Terms', labelTe: 'మై ఆక్వా & నిబంధనలు', section: 'profile' }],
    sourceLabel: 'Terms & Copyright',
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s₹]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export function getSuggestedPrompts(lang: Language): string[] {
  return lang === 'te'
    ? [
        '20L క్యాన్ ధర ఎంత?',
        'ఈరోజు వాతావరణం ఎలా ఉంది?',
        'RO రిజెక్ట్ నీరు మొక్కలకు వాడవచ్చా?',
        'వర్షపు నీటి సంరక్షణ ఎలా చేయాలి?',
        'ట్యాంకర్ ఖర్చు విభజన ఎలా?',
        'మధురవాడ నీటి స్థితి ఏమిటి?',
      ]
    : [
        'What is the price of a 20L RO can?',
        'Will it rain in Vizag today?',
        'Is RO reject water safe for plants?',
        'How does Rainwater Harvesting work?',
        'How do I split a 5000L tanker?',
        'Madhurawada water status?',
      ];
}

export interface BuddyContext {
  lang: Language;
  dataset: SeedDatasetV2 | null;
  awareness: AwarenessDataset | null;
  weather: WeatherLoadResult | null;
}

export function answerAquaBuddy(query: string, ctx: BuddyContext): ChatMessage {
  const { lang, dataset, awareness, weather } = ctx;
  const te = lang === 'te';
  const qLower = query.toLowerCase().trim();
  const tokens = tokenize(query);
  const nowIso = new Date().toISOString();

  // 1. Live Weather shortcut when user asks about weather / rain / temperature / humidity / UV
  const weatherTriggers = ['weather', 'rain', 'temp', 'temperature', 'hot', 'forecast', 'humidity', 'wind', 'uv', 'sunny', 'cloudy', 'వాతావరణం', 'వర్షం', 'ఎండ', 'ఉష్ణోగ్రత'];
  if (weatherTriggers.some((w) => qLower.includes(w)) && weather?.data) {
    const d = weather.data;
    const cond = wmoCondition(d.current.weatherCode, lang).label;
    const today = d.daily[0];
    const rainProb = today?.rainProbPct ?? 0;
    const locName = te ? d.location.nameTe : d.location.nameEn;
    return {
      id: `BOT-${Date.now()}`,
      role: 'bot',
      timestamp: nowIso,
      text: te
        ? `**${locName}** ప్రత్యక్ష వాతావరణం (Open-Meteo):\n• ఉష్ణోగ్రత: **${Math.round(d.current.tempC)}°C** (ఫీల్ ${Math.round(d.current.feelsLikeC)}°C)\n• పరిస్థితి: **${cond}**\n• నేటి వర్షపు అవకాశం: **${rainProb}%** (~${(today?.precipSumMm ?? 0).toFixed(1)} మి.మీ. అంచనా)\n• తేమ: **${d.current.humidityPct}%** · గాలి: **${Math.round(d.current.windKmh)} కి.మీ./గం.**\n\n*గమనిక: ఇది అధికారిక IMD హెచ్చరిక కాదు.*`
        : `**${locName}** forecast (${d.providerName}):\n• Temperature: **${Math.round(d.current.tempC)}°C** (feels like ${Math.round(d.current.feelsLikeC)}°C)\n• Condition: **${cond}**\n• Today’s rain chance: **${rainProb}%** (~${(today?.precipSumMm ?? 0).toFixed(1)} mm est.)\n• Humidity: **${d.current.humidityPct}%** · Wind: **${Math.round(d.current.windKmh)} km/h**\n\n*Tip: Check official IMD portals for cyclone/heavy-rain warnings.*`,
      actions: [{ labelEn: 'Open Full Forecast', labelTe: 'పూర్తి వాతావరణం', section: 'weather' }],
      sourceLabel: `Live ${d.providerName} Cache`,
    };
  }

  // 2. Dynamic Locality Lookup from Vizag Aqua V2 dataset
  if (dataset) {
    const matchedLocality = dataset.localities.find(
      (l) => qLower.includes(l.nameEn.toLowerCase()) || qLower.includes(l.nameTe),
    );
    if (matchedLocality) {
      const supCount = dataset.waterSuppliers.filter((s) =>
        s.serviceLocalityIds.includes(matchedLocality.id),
      ).length;
      const repCount = dataset.waterReports.filter((r) => r.localityId === matchedLocality.id).length;
      return {
        id: `BOT-${Date.now()}`,
        role: 'bot',
        timestamp: nowIso,
        text: te
          ? `**${matchedLocality.nameTe}** (వార్డు ${matchedLocality.wardNumber} · నమూనా డేటా):\n• నీటి స్థితి: **${matchedLocality.waterStatus.toUpperCase()}**\n• డిమాండ్: **${matchedLocality.demandLevel}** · అంచనా సరఫరా: **${matchedLocality.dailySupplyHours} గం./రోజు**\n• స్థానిక సప్లయర్లు: **${supCount}** · నివేదికలు: **${repCount}**`
          : `**${matchedLocality.nameEn}** (Ward ${matchedLocality.wardNumber} · Sample Data):\n• Water status: **${matchedLocality.waterStatus.toUpperCase()}**\n• Demand: **${matchedLocality.demandLevel}** · Est. supply: **${matchedLocality.dailySupplyHours} hrs/day**\n• Active suppliers: **${supCount}** · Local reports: **${repCount}**\n\n${matchedLocality.notes}`,
        actions: [
          { labelEn: 'Water Intel', labelTe: 'నీటి సమాచారం', section: 'intelligence' },
          { labelEn: 'Book Here', labelTe: 'బుక్ చేయండి', section: 'book' },
        ],
        sourceLabel: 'Vizag Seed Dataset',
      };
    }

    // Supplier count / names query
    if (qLower.includes('supplier') || qLower.includes('vendor') || qLower.includes('సప్లయర్')) {
      const top = dataset.waterSuppliers
        .slice(0, 3)
        .map((s) => `• ${s.businessName} (★ ${s.ratingAvg})`)
        .join('\n');
      return {
        id: `BOT-${Date.now()}`,
        role: 'bot',
        timestamp: nowIso,
        text: te
          ? `ప్రస్తుతం **${dataset.waterSuppliers.length}** నమూనా సరఫరాదారులు ఉన్నారు:\n${top}`
          : `We list **${dataset.waterSuppliers.length}** local sample suppliers across Vizag:\n${top}\n\nOpen **Suppliers** to filter by locality and read reviews.`,
        actions: [{ labelEn: 'View Suppliers', labelTe: 'సప్లయర్లు', section: 'suppliers' }],
        sourceLabel: 'Supplier Directory',
      };
    }
  }

  // 3. Score Core Knowledge Base (phrase + token overlap)
  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;
  for (const entry of CORE_KNOWLEDGE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (qLower.includes(kw)) {
        score += kw.includes(' ') ? 5 : 3;
      } else if (tokens.some((t) => kw.includes(t) && t.length >= 3)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 3) {
    return {
      id: `BOT-${Date.now()}`,
      role: 'bot',
      timestamp: nowIso,
      text: te ? bestEntry.answerTe : bestEntry.answerEn,
      actions: bestEntry.actions,
      sourceLabel: bestEntry.sourceLabel,
    };
  }

  // 4. Search Awareness Guides, RWH Topics & Vizag Knowledge dynamically
  if (awareness) {
    const guideMatch = awareness.homeGuides.find((g) => {
      const hay = `${g.titleEn} ${g.titleTe} ${g.problemEn} ${g.category}`.toLowerCase();
      return tokens.some((t) => t.length >= 4 && hay.includes(t));
    });
    if (guideMatch) {
      return {
        id: `BOT-${Date.now()}`,
        role: 'bot',
        timestamp: nowIso,
        text: te
          ? `**${guideMatch.titleTe}**\n${guideMatch.problemTe}\n\n**ఏం చేయాలి:** ${guideMatch.whatToDoTe}`
          : `**${guideMatch.titleEn}**\n${guideMatch.problemEn}\n\n**What you can do:** ${guideMatch.whatToDoEn}`,
        actions: [{ labelEn: 'Open Home Guides', labelTe: 'గృహ గైడ్‌లు', section: 'awareness' }],
        sourceLabel: 'Aqua Awareness Guide',
      };
    }

    const rwhMatch = awareness.rwhTopics.find((r) => {
      const hay = `${r.titleEn} ${r.titleTe} ${r.summaryEn}`.toLowerCase();
      return tokens.some((t) => t.length >= 4 && hay.includes(t));
    });
    if (rwhMatch) {
      return {
        id: `BOT-${Date.now()}`,
        role: 'bot',
        timestamp: nowIso,
        text: te
          ? `**${rwhMatch.titleTe}**\n${rwhMatch.summaryTe}`
          : `**${rwhMatch.titleEn}**\n${rwhMatch.summaryEn}`,
        actions: [{ labelEn: 'Open RWH Lab', labelTe: 'RWH ల్యాబ్', section: 'awareness' }],
        sourceLabel: 'RWH Knowledge',
      };
    }
  }

  // 5. Honest, helpful fallback
  return {
    id: `BOT-${Date.now()}`,
    role: 'bot',
    timestamp: nowIso,
    text: te
      ? 'నేను ఆఫ్‌లైన్ ఓపెన్-సోర్స్ **ఆక్వా బడ్డీ**ని — ఆ ప్రశ్నపై ఖచ్చితమైన సమాచారం నా డేటాలో లేదు. వీటి గురించి అడగడానికి ప్రయత్నించండి:\n• 20L క్యాన్ ధర / ట్యాంకర్ బుకింగ్\n• నేటి విశాఖ వాతావరణం\n• మధురవాడ / గాజువాక నీటి స్థితి\n• RWH కాలిక్యులేటర్ & RO రిజెక్ట్ నీరు'
      : 'I’m an offline, open-source **Vizag Aqua knowledge bot**, so I don’t have a trained answer for that exact wording yet. Try asking about:\n• **₹15 RO hub self-pickup & bulk partner delivery**\n• **3k/5k/10k L tankers & cost split**\n• **Today’s Vizag weather or rain chance**\n• **Madhurawada / Gajuwaka water status**\n• **RWH, TDS safety, or RO reject water**',
    actions: [
      { labelEn: 'Book Water', labelTe: 'బుక్', section: 'book' },
      { labelEn: 'Weather', labelTe: 'వాతావరణం', section: 'weather' },
      { labelEn: 'Learn', labelTe: 'నేర్చుకోండి', section: 'awareness' },
    ],
    sourceLabel: 'Offline Knowledge Bot',
  };
}
