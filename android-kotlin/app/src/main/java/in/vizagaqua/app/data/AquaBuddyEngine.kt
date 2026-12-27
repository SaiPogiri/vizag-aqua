package `in`.vizagaqua.app.data

import kotlin.math.roundToInt

data class BuddyAction(
    val labelEn: String,
    val labelTe: String,
    val targetTab: Int, // 0=Discover, 1=Book, 2=Community, 3=Learn, 4=MyAqua, 5=Weather
)

data class BuddyMessage(
    val id: String,
    val isBot: Boolean,
    val text: String,
    val actions: List<BuddyAction> = emptyList(),
    val sourceLabel: String? = null
)

private data class BuddyIntent(
    val keywords: List<String>,
    val answerEn: String,
    val answerTe: String,
    val actions: List<BuddyAction> = emptyList(),
    val source: String
)

private val CORE_INTENTS = listOf(
    BuddyIntent(
        keywords = listOf("hi", "hello", "hey", "namaste", "హలో", "నమస్కారం", "help", "who"),
        answerEn = "Namaste! I am Aqua Buddy — Vizag Aqua's 100% offline, open-source water & weather guide.\n\nAsk me about ₹15 RO cans, tanker splitting, today's Vizag weather, Rainwater Harvesting, RO reject safety, or leak reporting!",
        answerTe = "నమస్కారం! నేను ఆక్వా బడ్డీ — విశాఖపట్నం కోసం 100% ఆఫ్‌లైన్, ఓపెన్-సోర్స్ నీటి & వాతావరణ సహాయకుడిని.\n\n₹15 RO క్యాన్, ట్యాంకర్, వాతావరణం, RWH లేదా లీక్ నివేదికల గురించి అడగండి!",
        actions = listOf(
            BuddyAction("Book Water", "నీరు బుక్", 1),
            BuddyAction("Weather", "వాతావరణం", 5),
            BuddyAction("Learn & RWH", "నేర్చుకోండి", 3)
        ),
        source = "Aqua Buddy Core KB"
    ),
    BuddyIntent(
        keywords = listOf("price", "cost", "rate", "rupee", "15", "can", "20l", "ro", "pickup", "delivery", "home delivery", "bulk", "b2b", "partner", "ధర", "క్యాన్"),
        answerEn = "How Vizag Aqua Works:\n• Individual 20L RO Can: flat ₹15 Hub Self-Pickup (no single-can home delivery)\n• Partner Delivery: 20L bulk cans & tankers delivered to companies, IT parks & gated communities\n• Want to deliver via our app? Register in Book → Partner!",
        answerTe = "వైజాగ్ ఆక్వా సేవలు:\n• వ్యక్తిగత 20L RO క్యాన్: RO హబ్‌లో ₹15 పికప్ మాత్రమే (హోమ్ డెలివరీ లేదు)\n• పార్ట్‌నర్ డెలివరీ: కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు బల్క్ క్యాన్లు & ట్యాంకర్లు\n• డెలివరీ చేయాలనుకుంటే Book → Partner లో చేరండి!",
        actions = listOf(BuddyAction("Pickup & Bulk Hub", "బుక్ / బల్క్", 1)),
        source = "Service & Pricing Model"
    ),
    BuddyIntent(
        keywords = listOf("tanker", "3000", "5000", "10000", "bulk", "split", "share", "apartment", "ట్యాంకర్", "షేర్"),
        answerEn = "Book 3kL, 5kL, or 10kL tankers in the Book tab (indicative rates — prices may vary on demand).\nUse the Shared Tanker Contribution Calculator in Community to split total tanker cost & liters evenly across flats!",
        answerTe = "బుక్ విభాగంలో 3kL, 5kL, 10kL ట్యాంకర్లు బుక్ చేయండి. కమ్యూనిటీలోని కాలిక్యులేటర్‌తో ఖర్చును సమానంగా పంచుకోండి!",
        actions = listOf(
            BuddyAction("Book Tanker", "ట్యాంకర్ బుక్", 1),
            BuddyAction("Split Calculator", "ఖర్చు విభజన", 2)
        ),
        source = "Tanker Guide"
    ),
    BuddyIntent(
        keywords = listOf("reject", "waste", "plants", "garden", "mopping", "salinity", "రిజెక్ట్", "మొక్కలు"),
        answerEn = "RO Reject Water Safety:\n• Best safe uses: toilet flushing, floor mopping, outdoor washing.\n• Plants: test TDS/salinity first — dilute or use only for salt-tolerant plants.\n• Never drink or cook with RO reject water.",
        answerTe = "RO రిజెక్ట్ నీటిని ఫ్లషింగ్, ఫ్లోర్ తుడవడానికి వాడవచ్చు. ఉప్పు ఎక్కువగా ఉన్నందున చిన్న మొక్కలకు నేరుగా పోయకండి. తాగడానికి వాడకండి.",
        actions = listOf(BuddyAction("Home Guides", "గైడ్‌లు", 3)),
        source = "Safety Guide"
    ),
    BuddyIntent(
        keywords = listOf("rainwater", "harvest", "rwh", "roof", "recharge", "pit", "borewell", "monsoon", "వర్షపు నీరు", "రీఛార్జ్"),
        answerEn = "Rainwater Harvesting (RWH):\n1. Clean roof & gutters before showers.\n2. Skip first 5–10 min runoff via first-flush diverter.\n3. Route clean water to covered sump or recharge pit.\nFormula: Roof (m²) × Rainfall (mm) × 0.8 = annual liters!",
        answerTe = "వర్షపు నీటి సంరక్షణ (RWH):\nపైకప్పు శుభ్రం చేసి, ఫస్ట్-ఫ్లష్ డైవర్టర్ ద్వారా శుభ్రమైన నీటిని సంప్ లేదా రీఛార్జ్ గుంతలోకి పంపండి.",
        actions = listOf(
            BuddyAction("RWH Calculator", "RWH ల్యాబ్", 3),
            BuddyAction("Rain Intel", "వర్ష సమాచారం", 5)
        ),
        source = "RWH Knowledge"
    ),
    BuddyIntent(
        keywords = listOf("tds", "ph", "chlorine", "quality", "drinking", "safe", "boil", "నాణ్యత", "తాగునీరు"),
        answerEn = "Drinking Water Basics (BIS guidance):\n• TDS: generally pleasant under 300–500 ppm\n• pH: 6.5 – 8.5\n• Turbidity: clear (< 1 NTU desirable)\nCheck sample logs in My Aqua → Intel & Map.",
        answerTe = "తాగునీటి నాణ్యత (BIS):\nTDS: 300–500 ppm లోపు మంచిది · pH: 6.5–8.5. మరిన్ని వివరాలు Intel & Map లో చూడండి.",
        actions = listOf(BuddyAction("Intel & Map", "సమాచారం", 4)),
        source = "Quality Reference"
    ),
    BuddyIntent(
        keywords = listOf("cyclone", "imd", "storm", "warning", "heatwave", "apsdma", "తుఫాను", "హెచ్చరిక"),
        answerEn = "Official Warnings:\nVizag Aqua never fabricates official cyclone or heavy-rain alerts. Verify directly at IMD Mausam (mausam.imd.gov.in), IMD Visakhapatnam CWC, or AP SDMA.",
        answerTe = "వైజాగ్ ఆక్వా నకిలీ హెచ్చరికలను చూపించదు. అధికారిక సమాచారం కోసం IMD Mausam, IMD విశాఖ లేదా AP SDMA చూడండి.",
        actions = listOf(BuddyAction("Official Alerts", "హెచ్చరికలు", 5)),
        source = "IMD Safety"
    ),
    BuddyIntent(
        keywords = listOf("leak", "pipe", "overflow", "shortage", "report", "complaint", "లీక్", "కొరత", "నివేదిక"),
        answerEn = "To report a leak, tank overflow, or water shortage: go to My Aqua → Services → Report Leakage / Shortage. (Records stay privately on this device.)",
        answerTe = "లీక్ లేదా నీటి కొరతను My Aqua → Services లోని నివేదిక ఫారమ్ ద్వారా నమోదు చేయండి.",
        actions = listOf(BuddyAction("My Aqua", "మై ఆక్వా", 4)),
        source = "Civic Reporting"
    ),
    BuddyIntent(
        keywords = listOf("save", "conserve", "tips", "bath", "brush", "kitchen", "పొదుపు", "సంరక్షణ"),
        answerEn = "Top 5 Home Water Habits:\n1. Turn off taps while brushing or soaping\n2. Fix dripping taps early\n3. Run full washing machine loads\n4. Prevent tank overflows with float valves\n5. Water plants early morning or after sunset",
        answerTe = "1. బ్రష్ చేసేటప్పుడు కుళాయి కట్టేయండి\n2. లీక్ కుళాయిలు సరిచేయండి\n3. పూర్తి లోడ్ వాషింగ్ మెషిన్ వాడండి\n4. ఓవర్‌ఫ్లో ఆపండి\n5. మొక్కలకు సాయంత్రం నీళ్లు పోయండి",
        actions = listOf(BuddyAction("Learn More", "మరిన్ని గైడ్‌లు", 3)),
        source = "Conservation KB"
    ),
    BuddyIntent(
        keywords = listOf("offline", "privacy", "data", "server", "room", "reset", "ఆఫ్‌లైన్", "డేటా"),
        answerEn = "Vizag Aqua is 100% backend-free and local-first! All records persist privately inside Room & DataStore on your phone with zero mandatory API keys.",
        answerTe = "వైజాగ్ ఆక్వా 100% లోకల్-ఫస్ట్! మీ డేటా అంతా మీ ఫోన్‌లోని Room & DataStore లో సురక్షితంగా ఉంటుంది.",
        actions = listOf(BuddyAction("Settings", "సెట్టింగ్స్", 4)),
        source = "Local-First Privacy"
    ),
    BuddyIntent(
        keywords = listOf("terms", "conditions", "copyright", "legal", "policy", "price vary", "demand", "disclaimer", "నిబంధనలు", "కాపీరైట్"),
        answerEn = "Terms & Pricing:\n• Prices are indicative and may vary based on demand, distance, slot, season, fuel cost, GST & partner rates.\n• Individual 20L RO cans are Hub Self-Pickup only. Partner delivery serves companies & gated communities.\n• © 2026 Vizag Aqua. All rights reserved. Open My Aqua → View Terms for details.",
        answerTe = "నిబంధనలు & కాపీరైట్:\n• ధరలు డిమాండ్, దూరం, స్లాట్, GST & పార్ట్‌నర్ రేట్ల ఆధారంగా మారవచ్చు.\n• 20L క్యాన్లు హబ్ పికప్ మాత్రమే.\n• © 2026 Vizag Aqua. All rights reserved.",
        actions = listOf(BuddyAction("My Aqua & Terms", "నిబంధనలు", 4)),
        source = "Terms & Copyright"
    )
)

fun suggestedBuddyPrompts(te: Boolean): List<String> = if (te) {
    listOf("20L క్యాన్ ధర?", "నేటి వాతావరణం?", "RO రిజెక్ట్ నీరు?", "RWH ఎలా?", "ట్యాంకర్ షేర్?")
} else {
    listOf("20L can price?", "Weather today?", "RO reject water?", "How does RWH work?", "Split a tanker?")
}

fun replyAquaBuddy(
    query: String,
    te: Boolean,
    localities: List<LocalityEntity>,
    suppliers: List<SupplierEntity>,
    weatherState: WeatherLoadState
): BuddyMessage {
    val q = query.lowercase().trim()
    val id = "BOT-${System.currentTimeMillis()}"

    // 1. Live cached weather shortcut
    val weatherWords = listOf("weather", "rain", "temp", "humidity", "forecast", "wind", "hot", "వాతావరణం", "వర్షం", "ఎండ")
    if (weatherWords.any { q.contains(it) } && weatherState.data != null) {
        val snap = weatherState.data
        val rainProb = snap.daily.firstOrNull()?.rainProbPct ?: 0
        val cond = wmoLabel(snap.current.weatherCode, te)
        return BuddyMessage(
            id = id,
            isBot = true,
            text = if (te) {
                "${snap.location.nameTe} (${snap.providerName}):\n• ఉష్ణోగ్రత: ${snap.current.tempC.roundToInt()}°C (ఫీల్ ${snap.current.feelsLikeC.roundToInt()}°C)\n• పరిస్థితి: $cond\n• వర్షపు అవకాశం: $rainProb% · తేమ: ${snap.current.humidityPct}%"
            } else {
                "${snap.location.nameEn} (${snap.providerName}):\n• Temp: ${snap.current.tempC.roundToInt()}°C (feels ${snap.current.feelsLikeC.roundToInt()}°C)\n• Condition: $cond\n• Rain chance: $rainProb% · Humidity: ${snap.current.humidityPct}%"
            },
            actions = listOf(BuddyAction("Open Forecast", "పూర్తి అంచనా", 5)),
            sourceLabel = "Live ${snap.providerName} Cache"
        )
    }

    // 2. Dynamic locality lookup
    val matchedLoc = localities.find { q.contains(it.nameEn.lowercase()) || q.contains(it.nameTe) }
    if (matchedLoc != null) {
        val supCount = suppliers.count { it.serviceLocalityIdsCsv.contains(matchedLoc.id) }
        return BuddyMessage(
            id = id,
            isBot = true,
            text = if (te) {
                "${matchedLoc.nameTe} (వార్డు ${matchedLoc.wardNumber} · నమూనా డేటా):\n• స్థితి: ${matchedLoc.waterStatus.uppercase()} · డిమాండ్: ${matchedLoc.demandLevel}\n• సరఫరా: ${matchedLoc.dailySupplyHours} గం./రోజు · సప్లయర్లు: $supCount"
            } else {
                "${matchedLoc.nameEn} (Ward ${matchedLoc.wardNumber} · Sample Data):\n• Status: ${matchedLoc.waterStatus.uppercase()} · Demand: ${matchedLoc.demandLevel}\n• Est. supply: ${matchedLoc.dailySupplyHours} hrs/day · Suppliers: $supCount"
            },
            actions = listOf(BuddyAction("Book Here", "బుక్ చేయండి", 1)),
            sourceLabel = "Room Localities DB"
        )
    }

    // 3. Score Core Intents
    val tokens = q.split(Regex("\\s+")).filter { it.length >= 2 }
    var best: BuddyIntent? = null
    var bestScore = 0
    for (intent in CORE_INTENTS) {
        var score = 0
        for (kw in intent.keywords) {
            if (q.contains(kw)) score += 3
            else if (tokens.any { it.length >= 3 && kw.contains(it) }) score += 1
        }
        if (score > bestScore) {
            bestScore = score
            best = intent
        }
    }

    if (best != null && bestScore >= 3) {
        return BuddyMessage(
            id = id,
            isBot = true,
            text = if (te) best.answerTe else best.answerEn,
            actions = best.actions,
            sourceLabel = best.source
        )
    }

    return BuddyMessage(
        id = id,
        isBot = true,
        text = if (te) {
            "నేను ఆఫ్‌లైన్ ఆక్వా బడ్డీని! 20L క్యాన్ ధర, ట్యాంకర్ షేర్, నేటి వాతావరణం, RWH లేదా మధురవాడ నీటి స్థితి గురించి అడగండి."
        } else {
            "I'm an offline open-source Vizag Aqua bot. Try asking about 20L can price, tanker splitting, today's Vizag weather, RWH, RO reject safety, or a locality like Madhurawada!"
        },
        actions = listOf(
            BuddyAction("Book", "బుక్", 1),
            BuddyAction("Weather", "వాతావరణం", 5),
            BuddyAction("Learn", "నేర్చుకోండి", 3)
        ),
        sourceLabel = "Offline Knowledge Bot"
    )
}
