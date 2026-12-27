package `in`.vizagaqua.app.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Cloud
import androidx.compose.material.icons.filled.CloudQueue
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Thunderstorm
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import `in`.vizagaqua.app.data.LocalityEntity
import `in`.vizagaqua.app.data.WeatherLoadState
import `in`.vizagaqua.app.data.WeatherLocationModel
import `in`.vizagaqua.app.data.buildAndroidWeatherAdvisories
import `in`.vizagaqua.app.data.windCompassDir
import `in`.vizagaqua.app.data.wmoLabel
import kotlin.math.roundToInt

private fun iconForWmo(code: Int): ImageVector = when {
    code == 0 || code == 1 -> Icons.Filled.WbSunny
    code == 2 || code == 3 -> Icons.Filled.CloudQueue
    code >= 95 -> Icons.Filled.Thunderstorm
    code >= 51 -> Icons.Filled.WaterDrop
    else -> Icons.Filled.Cloud
}

private fun minutesSince(tsMs: Long): Long =
    ((System.currentTimeMillis() - tsMs) / 60000L).coerceAtLeast(0L)

@Composable
fun CompactWeatherRow(
    te: Boolean,
    state: WeatherLoadState,
    loading: Boolean,
    onOpenWeather: () -> Unit,
    onRefresh: () -> Unit
) {
    val snap = state.data
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.72f),
            contentColor = MaterialTheme.colorScheme.onSurface
        ),
        onClick = onOpenWeather
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(AuroraCyan.copy(alpha = 0.14f))
                    .padding(11.dp),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = snap?.let { iconForWmo(it.current.weatherCode) } ?: Icons.Filled.CloudQueue,
                    contentDescription = null,
                    tint = AuroraCyan
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                if (snap != null) {
                    Text(
                        text = "${snap.current.tempC.roundToInt()}°C · ${wmoLabel(snap.current.weatherCode, te)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    val rainProb = snap.daily.firstOrNull()?.rainProbPct ?: 0
                    val statusTag = when (state.status) {
                        "stale" -> if (te) "పాత డేటా" else "Stale"
                        "cached" -> "${minutesSince(snap.fetchedAtMs)}m ago"
                        else -> if (te) "తాజా" else "Live"
                    }
                    Text(
                        text = "${if (te) snap.location.nameTe else snap.location.nameEn} · $rainProb% rain · $statusTag",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                } else {
                    Text(
                        text = if (loading) (if (te) "వాతావరణం లోడ్ అవుతోంది…" else "Loading weather…")
                        else (if (te) "వాతావరణం & వర్ష సమాచారం" else "Aqua Weather & Rain"),
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = state.errorMessage ?: (if (te) "ప్రత్యక్ష సూచన కోసం నొక్కండి" else "Tap for forecast & RWH tips"),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            IconButton(onClick = onRefresh, enabled = !loading) {
                Icon(
                    Icons.Filled.Refresh,
                    contentDescription = "Refresh weather",
                    tint = MaterialTheme.colorScheme.onSurface
                )
            }
        }
    }
}

@Composable
fun WeatherScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    selectedLocation: WeatherLocationModel,
    state: WeatherLoadState,
    loading: Boolean,
    onSelectLocation: (WeatherLocationModel) -> Unit,
    onRefresh: () -> Unit,
    onOpenLearn: () -> Unit
) {
    var subTab by remember { mutableIntStateOf(0) }
    val ctx = LocalContext.current
    val snap = state.data

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = if (te) "ఆక్వా వాతావరణం & వర్ష సమాచారం" else "Aqua Weather & Rain",
                        style = MaterialTheme.typography.titleLarge
                    )
                    Text(
                        text = "Open-Meteo (~9 km regional model · no API key)",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                OutlinedButton(onClick = onRefresh, enabled = !loading) {
                    Icon(Icons.Filled.Refresh, contentDescription = null)
                    Spacer(Modifier.width(4.dp))
                    Text(if (loading) "…" else (if (te) "రిఫ్రెష్" else "Refresh"))
                }
            }
        }

        // Locality Picker Row
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(localities, key = { it.id }) { loc ->
                    FilterChip(
                        selected = selectedLocation.id == loc.id,
                        onClick = {
                            onSelectLocation(
                                WeatherLocationModel(
                                    id = loc.id,
                                    nameEn = loc.nameEn,
                                    nameTe = loc.nameTe,
                                    lat = loc.lat,
                                    lng = loc.lng
                                )
                            )
                        },
                        label = { Text(if (te) loc.nameTe else loc.nameEn) }
                    )
                }
            }
        }

        // Sub Tabs
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(
                    0 to (if (te) "అంచనా" else "Forecast"),
                    1 to (if (te) "వర్షం" else "Rain Intel"),
                    2 to (if (te) "హెచ్చరికలు" else "Alerts & Tips")
                ).forEach { (idx, label) ->
                    FilterChip(
                        selected = subTab == idx,
                        onClick = { subTab = idx },
                        label = { Text(label) }
                    )
                }
            }
        }

        // Stale / error notice
        if (state.status == "stale" || state.errorMessage != null) {
            item {
                Card(
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    Text(
                        text = if (snap != null) {
                            "Showing cached data (${minutesSince(snap.fetchedAtMs)} min old). ${state.errorMessage ?: ""}"
                        } else {
                            state.errorMessage ?: "Weather unavailable. We never show fabricated live data."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }
        }

        if (snap == null) {
            item {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(
                        modifier = Modifier.padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = if (loading) "Loading live forecast from Open-Meteo…" else "Weather unavailable offline",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = "Connect to the internet once to cache Visakhapatnam weather locally on your device.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(onClick = onRefresh) {
                            Text(if (te) "మళ్లీ ప్రయత్నించండి" else "Retry")
                        }
                    }
                }
            }
        } else when (subTab) {
            0 -> {
                // Hero Weather Card
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(26.dp))
                            .background(Brush.linearGradient(listOf(DeepOceanNavy, OceanBlue)))
                            .padding(20.dp)
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(
                                text = "${if (te) snap.location.nameTe else snap.location.nameEn} · ${minutesSince(snap.fetchedAtMs)}m ago",
                                style = MaterialTheme.typography.labelSmall,
                                color = LightAqua
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                Icon(
                                    imageVector = iconForWmo(snap.current.weatherCode),
                                    contentDescription = null,
                                    tint = AquaCyan,
                                    modifier = Modifier.height(48.dp).width(48.dp)
                                )
                                Column {
                                    Text(
                                        text = "${snap.current.tempC.roundToInt()}°C",
                                        style = MaterialTheme.typography.headlineMedium,
                                        color = Color.White
                                    )
                                    Text(
                                        text = "${wmoLabel(snap.current.weatherCode, te)} · Feels ${snap.current.feelsLikeC.roundToInt()}°C",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = LightAqua
                                    )
                                }
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Humidity ${snap.current.humidityPct}%", style = MaterialTheme.typography.labelSmall, color = Color.White)
                                Text("Wind ${snap.current.windKmh.roundToInt()} km/h ${windCompassDir(snap.current.windDirectionDeg)}", style = MaterialTheme.typography.labelSmall, color = Color.White)
                                Text("UV ${snap.current.uvIndex?.let { "%.1f".format(it) } ?: "—"}", style = MaterialTheme.typography.labelSmall, color = Color.White)
                            }
                            val pressureTxt = snap.current.pressureHpa?.let { "${it.roundToInt()} hPa" } ?: "—"
                            val rainTxt = snap.current.precipitationMm?.let { "${"%.1f".format(it)} mm" } ?: "—"
                            Text(
                                text = "Pressure: $pressureTxt · Rain now: $rainTxt · Sun: ${snap.current.sunrise?.takeLast(5) ?: "—"} / ${snap.current.sunset?.takeLast(5) ?: "—"}",
                                style = MaterialTheme.typography.labelSmall,
                                color = LightAqua.copy(alpha = 0.9f)
                            )
                        }
                    }
                }

                // 24h Hourly Forecast
                item {
                    Text(if (te) "తదుపరి 24 గంటలు" else "Next 24 Hours", style = MaterialTheme.typography.titleMedium)
                }
                item {
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(snap.hourly, key = { it.time }) { h ->
                            Card(
                                shape = RoundedCornerShape(18.dp),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                            ) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(h.time.takeLast(5), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Icon(iconForWmo(h.weatherCode), contentDescription = null, tint = OceanBlue)
                                    Text("${h.tempC.roundToInt()}°", fontWeight = FontWeight.Bold)
                                    Text("${h.rainProbPct}%", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                }
                            }
                        }
                    }
                }

                // 7-day Forecast
                item {
                    Text(if (te) "7 రోజుల అంచనా" else "7-Day Forecast", style = MaterialTheme.typography.titleMedium)
                }
                items(snap.daily, key = { it.date }) { d ->
                    Card(
                        shape = RoundedCornerShape(20.dp),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(d.date, fontWeight = FontWeight.Bold)
                                Text(
                                    "${wmoLabel(d.weatherCode, te)} · ${d.rainProbPct}% rain · ${"%.1f".format(d.precipSumMm)} mm",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(
                                "${d.tempMaxC.roundToInt()}° / ${d.tempMinC.roundToInt()}°",
                                fontWeight = FontWeight.ExtraBold,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                    }
                }
            }
            1 -> {
                val total7d = snap.daily.sumOf { it.precipSumMm }
                item {
                    Card(
                        shape = RoundedCornerShape(24.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(if (te) "7 రోజుల అంచనా వర్షపాతం" else "7-Day Estimated Rainfall", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                            Text("${"%.1f".format(total7d)} mm", style = MaterialTheme.typography.headlineMedium)
                            Text(
                                if (te) "మోడల్ అంచనా మాత్రమే — ఖచ్చితమైన హామీ కాదు." else "Model estimate only — not guaranteed rainfall.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Button(
                                onClick = onOpenLearn,
                                colors = ButtonDefaults.buttonColors(containerColor = OceanBlue, contentColor = Color.White),
                                shape = RoundedCornerShape(14.dp)
                            ) {
                                Text(if (te) "RWH కాలిక్యులేటర్ తెరవండి" else "Open RWH Calculator in Learn")
                            }
                        }
                    }
                }
                items(snap.daily, key = { "rain-${it.date}" }) { d ->
                    Card(
                        shape = RoundedCornerShape(18.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(d.date, fontWeight = FontWeight.SemiBold)
                                Text("${d.rainProbPct}% · ${"%.1f".format(d.precipSumMm)} mm", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                            }
                            LinearProgressIndicator(
                                progress = { (d.rainProbPct / 100f).coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(8.dp)),
                                color = AquaCyan
                            )
                        }
                    }
                }
                item {
                    Card(
                        shape = RoundedCornerShape(22.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(if (te) "విశాఖ రుతుపవన & భూగర్భ జల అవగాహన" else "Vizag Monsoon & Groundwater Recharge", style = MaterialTheme.typography.titleMedium)
                            Text(
                                if (te) "విశాఖకు నైరుతి (జూన్–సెప్టెంబర్) మరియు ఈశాన్య (అక్టోబర్–డిసెంబర్) రుతుపవనాలతో వర్షం కురుస్తుంది. మొదటి వర్షానికి ముందే పైకప్పు గొట్టాలను శుభ్రం చేసి, రీఛార్జ్ గుంతలోకి మురికి లేదా నూనె నీరు వెళ్లకుండా జాగ్రత్త పడండి."
                                else "Visakhapatnam receives both SW (Jun–Sep) and NE (Oct–Dec) monsoon rainfall. Clear roof gutters before showers, use a first-flush diverter, and never route sewage or oily runoff into recharge pits.",
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }
            }
            else -> {
                item {
                    Card(
                        shape = RoundedCornerShape(22.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                if (te) "అధికారిక IMD హెచ్చరిక వనరులు" else "Official IMD Warning Sources",
                                style = MaterialTheme.typography.titleMedium
                            )
                            Text(
                                if (te) "మేము నకిలీ తుఫాను లేదా భారీ వర్షం హెచ్చరికలను చూపించము. అధికారిక సమాచారం కోసం నేరుగా IMD చూడండి:"
                                else "AquaV never fabricates official cyclone or severe-weather warnings. Verify alerts directly from authoritative agencies:",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            listOf(
                                "IMD Mausam" to "https://mausam.imd.gov.in/",
                                "IMD Visakhapatnam CWC" to "https://mausam.imd.gov.in/visakhapatnam/",
                                "AP SDMA" to "https://apsdma.ap.gov.in/"
                            ).forEach { (label, url) ->
                                OutlinedButton(
                                    modifier = Modifier.fillMaxWidth(),
                                    onClick = {
                                        runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
                                    }
                                ) {
                                    Text(label, modifier = Modifier.weight(1f))
                                    Icon(Icons.Filled.OpenInNew, contentDescription = null)
                                }
                            }
                        }
                    }
                }
                val advisories = buildAndroidWeatherAdvisories(snap)
                item {
                    Text(
                        if (te) "వాతావరణం + నీటి సూచనలు (విద్యాపరమైనవి)" else "Weather + Water Tips (Non-Official)",
                        style = MaterialTheme.typography.titleMedium
                    )
                }
                if (advisories.isEmpty()) {
                    item {
                        Card(shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                            Text(
                                "Moderate forecast conditions. Continue everyday water conservation.",
                                style = MaterialTheme.typography.bodySmall,
                                modifier = Modifier.padding(14.dp)
                            )
                        }
                    }
                } else {
                    items(advisories, key = { it.titleEn }) { adv ->
                        Card(
                            shape = RoundedCornerShape(20.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(if (te) adv.titleTe else adv.titleEn, fontWeight = FontWeight.Bold)
                                Text(if (te) adv.detailTe else adv.detailEn, style = MaterialTheme.typography.bodySmall)
                                Text(
                                    if (te) adv.actionTe else adv.actionEn,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}
