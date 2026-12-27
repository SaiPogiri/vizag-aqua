package `in`.vizagaqua.app.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import kotlin.math.roundToInt

private val Context.weatherDataStore by preferencesDataStore(name = "vizag_aqua_weather_v1")

data class WeatherLocationModel(
    val id: String,
    val nameEn: String,
    val nameTe: String,
    val lat: Double,
    val lng: Double
)

data class CurrentWeatherModel(
    val tempC: Double,
    val feelsLikeC: Double,
    val humidityPct: Int,
    val windKmh: Double,
    val windDirectionDeg: Int,
    val windGustsKmh: Double?,
    val pressureHpa: Double?,
    val precipitationMm: Double?,
    val uvIndex: Double?,
    val weatherCode: Int,
    val isDay: Boolean,
    val sunrise: String?,
    val sunset: String?
)

data class HourlyWeatherModel(
    val time: String,
    val tempC: Double,
    val rainProbPct: Int,
    val precipMm: Double,
    val humidityPct: Int,
    val windKmh: Double,
    val weatherCode: Int
)

data class DailyWeatherModel(
    val date: String,
    val weatherCode: Int,
    val tempMaxC: Double,
    val tempMinC: Double,
    val rainProbPct: Int,
    val precipSumMm: Double,
    val windMaxKmh: Double,
    val uvMax: Double
)

data class WeatherSnapshot(
    val providerName: String,
    val resolutionNote: String,
    val location: WeatherLocationModel,
    val fetchedAtMs: Long,
    val rawJson: String,
    val current: CurrentWeatherModel,
    val hourly: List<HourlyWeatherModel>,
    val daily: List<DailyWeatherModel>
)

data class WeatherLoadState(
    val data: WeatherSnapshot? = null,
    val status: String = "idle", // fresh | cached | stale | error_no_cache
    val errorMessage: String? = null
)

data class WeatherWaterAdvisory(
    val titleEn: String,
    val titleTe: String,
    val detailEn: String,
    val detailTe: String,
    val actionEn: String,
    val actionTe: String,
    val severity: String
)

interface WeatherDataProvider {
    val providerName: String
    val resolutionNote: String
    suspend fun fetch(location: WeatherLocationModel): WeatherSnapshot
}

fun wmoLabel(code: Int, te: Boolean): String = when (code) {
    0 -> if (te) "స్పష్టమైన ఆకాశం" else "Clear sky"
    1 -> if (te) "ఎక్కువగా స్పష్టంగా" else "Mainly clear"
    2 -> if (te) "పాక్షిక మేఘావృతం" else "Partly cloudy"
    3 -> if (te) "మేఘావృతం" else "Overcast"
    45, 48 -> if (te) "పొగమంచు" else "Foggy"
    in 51..57 -> if (te) "చినుకులు" else "Drizzle"
    61, 80 -> if (te) "తేలికపాటి వర్షం" else "Light rain"
    63, 81 -> if (te) "మధ్యస్థ వర్షం" else "Moderate rain"
    65, 82 -> if (te) "భారీ వర్షం" else "Heavy rain"
    in 95..99 -> if (te) "ఉరుములతో వర్షం" else "Thunderstorm"
    else -> if (te) "సాధారణ వాతావరణం" else "Variable sky"
}

fun windCompassDir(deg: Int): String {
    val dirs = listOf("N", "NE", "E", "SE", "S", "SW", "W", "NW")
    val norm = ((deg % 360) + 360) % 360
    return dirs[((norm / 45.0).roundToInt()) % 8]
}

/**
 * Open-Meteo adapter — free, open-source forecast model API, no API key required.
 */
class OpenMeteoAndroidProvider : WeatherDataProvider {
    override val providerName = "Open-Meteo"
    override val resolutionNote = "Regional forecast model (~9 km grid). Not street-level sensor data."

    override suspend fun fetch(location: WeatherLocationModel): WeatherSnapshot = withContext(Dispatchers.IO) {
        val lat = String.format(Locale.US, "%.4f", location.lat)
        val lng = String.format(Locale.US, "%.4f", location.lng)
        val tz = URLEncoder.encode("Asia/Kolkata", "UTF-8")
        val urlStr = "https://api.open-meteo.com/v1/forecast" +
            "?latitude=$lat&longitude=$lng&timezone=$tz&forecast_days=7" +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m" +
            "&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max"

        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 10000
            readTimeout = 10000
        }
        try {
            val code = conn.responseCode
            if (code !in 200..299) {
                throw IllegalStateException("Open-Meteo returned HTTP $code")
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            parseOpenMeteo(body, location, System.currentTimeMillis())
        } finally {
            conn.disconnect()
        }
    }

    fun parseOpenMeteo(rawJson: String, location: WeatherLocationModel, fetchedAtMs: Long): WeatherSnapshot {
        val root = JSONObject(rawJson)
        val cur = root.getJSONObject("current")
        val hr = root.getJSONObject("hourly")
        val dy = root.getJSONObject("daily")

        val curTimePrefix = cur.optString("time", "").take(13)
        val hTimes = hr.getJSONArray("time")
        var startIdx = 0
        for (i in 0 until hTimes.length()) {
            if (hTimes.getString(i).take(13) >= curTimePrefix) {
                startIdx = i
                break
            }
        }
        val hTemp = hr.getJSONArray("temperature_2m")
        val hHum = hr.optJSONArray("relative_humidity_2m")
        val hProb = hr.optJSONArray("precipitation_probability")
        val hPrec = hr.optJSONArray("precipitation")
        val hCode = hr.optJSONArray("weather_code")
        val hWind = hr.optJSONArray("wind_speed_10m")
        val hUv = hr.optJSONArray("uv_index")

        val hourlyList = mutableListOf<HourlyWeatherModel>()
        val endIdx = minOf(startIdx + 24, hTimes.length())
        for (i in startIdx until endIdx) {
            hourlyList.add(
                HourlyWeatherModel(
                    time = hTimes.getString(i),
                    tempC = hTemp.optDouble(i, 0.0),
                    rainProbPct = hProb?.optInt(i, 0) ?: 0,
                    precipMm = hPrec?.optDouble(i, 0.0) ?: 0.0,
                    humidityPct = hHum?.optInt(i, 0) ?: 0,
                    windKmh = hWind?.optDouble(i, 0.0) ?: 0.0,
                    weatherCode = hCode?.optInt(i, 0) ?: 0
                )
            )
        }

        val dDates = dy.getJSONArray("time")
        val dCode = dy.getJSONArray("weather_code")
        val dMax = dy.getJSONArray("temperature_2m_max")
        val dMin = dy.getJSONArray("temperature_2m_min")
        val dProb = dy.optJSONArray("precipitation_probability_max")
        val dSum = dy.optJSONArray("precipitation_sum")
        val dWind = dy.optJSONArray("wind_speed_10m_max")
        val dUv = dy.optJSONArray("uv_index_max")
        val dSunrise = dy.optJSONArray("sunrise")
        val dSunset = dy.optJSONArray("sunset")

        val dailyList = mutableListOf<DailyWeatherModel>()
        for (i in 0 until dDates.length()) {
            dailyList.add(
                DailyWeatherModel(
                    date = dDates.getString(i),
                    weatherCode = dCode.optInt(i, 0),
                    tempMaxC = dMax.optDouble(i, 0.0),
                    tempMinC = dMin.optDouble(i, 0.0),
                    rainProbPct = dProb?.optInt(i, 0) ?: 0,
                    precipSumMm = dSum?.optDouble(i, 0.0) ?: 0.0,
                    windMaxKmh = dWind?.optDouble(i, 0.0) ?: 0.0,
                    uvMax = dUv?.optDouble(i, 0.0) ?: 0.0
                )
            )
        }

        val currentUv = if (hUv != null && startIdx < hUv.length() && !hUv.isNull(startIdx)) {
            hUv.optDouble(startIdx)
        } else null

        return WeatherSnapshot(
            providerName = providerName,
            resolutionNote = resolutionNote,
            location = location,
            fetchedAtMs = fetchedAtMs,
            rawJson = rawJson,
            current = CurrentWeatherModel(
                tempC = cur.optDouble("temperature_2m", 0.0),
                feelsLikeC = cur.optDouble("apparent_temperature", 0.0),
                humidityPct = cur.optInt("relative_humidity_2m", 0),
                windKmh = cur.optDouble("wind_speed_10m", 0.0),
                windDirectionDeg = cur.optInt("wind_direction_10m", 0),
                windGustsKmh = if (cur.has("wind_gusts_10m") && !cur.isNull("wind_gusts_10m")) cur.optDouble("wind_gusts_10m") else null,
                pressureHpa = if (cur.has("surface_pressure") && !cur.isNull("surface_pressure")) cur.optDouble("surface_pressure") else null,
                precipitationMm = if (cur.has("precipitation") && !cur.isNull("precipitation")) cur.optDouble("precipitation") else null,
                uvIndex = currentUv,
                weatherCode = cur.optInt("weather_code", 0),
                isDay = cur.optInt("is_day", 1) == 1,
                sunrise = dSunrise?.optString(0)?.takeIf { it.isNotBlank() },
                sunset = dSunset?.optString(0)?.takeIf { it.isNotBlank() }
            ),
            hourly = hourlyList,
            daily = dailyList
        )
    }
}

class WeatherRepository(
    private val context: Context,
    private val provider: WeatherDataProvider = OpenMeteoAndroidProvider()
) {
    private object Keys {
        val CACHE_JSON = stringPreferencesKey("cache_json_v1")
    }

    private val freshTtlMs = 30L * 60L * 1000L
    private val staleMs = 60L * 60L * 1000L

    private fun keyFor(loc: WeatherLocationModel): String =
        String.format(Locale.US, "%.2f,%.2f", loc.lat, loc.lng)

    suspend fun load(location: WeatherLocationModel, forceRefresh: Boolean = false): WeatherLoadState {
        val cacheMap = readCacheMap()
        val entry = cacheMap[keyFor(location)]
        val cachedSnapshot = entry?.let { (json, ts) ->
            runCatching {
                (provider as? OpenMeteoAndroidProvider)?.parseOpenMeteo(json, location, ts)
            }.getOrNull()
        }

        if (cachedSnapshot != null && !forceRefresh) {
            val age = System.currentTimeMillis() - cachedSnapshot.fetchedAtMs
            if (age < freshTtlMs) {
                return WeatherLoadState(cachedSnapshot, "cached")
            }
        }

        return try {
            val fresh = provider.fetch(location)
            saveCacheEntry(keyFor(location), fresh.rawJson, fresh.fetchedAtMs)
            WeatherLoadState(fresh, "fresh")
        } catch (err: Exception) {
            if (cachedSnapshot != null) {
                val age = System.currentTimeMillis() - cachedSnapshot.fetchedAtMs
                WeatherLoadState(
                    data = cachedSnapshot,
                    status = if (age > staleMs) "stale" else "cached",
                    errorMessage = err.message ?: "Unable to reach weather provider."
                )
            } else {
                WeatherLoadState(
                    data = null,
                    status = "error_no_cache",
                    errorMessage = err.message ?: "Weather unavailable offline (no cache yet)."
                )
            }
        }
    }

    private suspend fun readCacheMap(): Map<String, Pair<String, Long>> = withContext(Dispatchers.IO) {
        val prefs = context.weatherDataStore.data.first()
        val raw = prefs[Keys.CACHE_JSON] ?: return@withContext emptyMap()
        val result = mutableMapOf<String, Pair<String, Long>>()
        runCatching {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                result[obj.getString("k")] = obj.getString("j") to obj.getLong("t")
            }
        }
        result
    }

    private suspend fun saveCacheEntry(key: String, json: String, ts: Long) {
        val current = readCacheMap().toMutableMap()
        current[key] = json to ts
        val limited = current.entries.sortedByDescending { it.value.second }.take(8)
        val arr = JSONArray()
        limited.forEach { (k, pair) ->
            arr.put(JSONObject().put("k", k).put("j", pair.first).put("t", pair.second))
        }
        context.weatherDataStore.edit { it[Keys.CACHE_JSON] = arr.toString() }
    }
}

fun buildAndroidWeatherAdvisories(snapshot: WeatherSnapshot): List<WeatherWaterAdvisory> {
    val list = mutableListOf<WeatherWaterAdvisory>()
    val today = snapshot.daily.firstOrNull()
    val next3Rain = snapshot.daily.take(3).sumOf { it.precipSumMm }
    val next7Rain = snapshot.daily.sumOf { it.precipSumMm }
    val maxTemp = today?.tempMaxC ?: snapshot.current.tempC
    val maxGust = maxOf(snapshot.current.windGustsKmh ?: 0.0, today?.windMaxKmh ?: 0.0)

    if (next3Rain >= 25.0) {
        list.add(
            WeatherWaterAdvisory(
                titleEn = "Significant rainfall estimated (3 days)",
                titleTe = "భారీ వర్షపాతం అంచనా (3 రోజులు)",
                detailEn = "Forecast estimates ~${"%.1f".format(next3Rain)} mm over the next 3 days (not guaranteed).",
                detailTe = "రాబోయే 3 రోజుల్లో ~${"%.1f".format(next3Rain)} మి.మీ. అంచనా (గ్యారంటీ కాదు).",
                actionEn = "Seal drinking water sumps, inspect roof drains, and verify IMD official bulletins.",
                actionTe = "తాగునీటి సంప్ మూతలను మూసి ఉంచండి, డ్రెయిన్లను శుభ్రం చేయండి, IMD హెచ్చరికలను చూడండి.",
                severity = "caution"
            )
        )
    } else if ((today?.rainProbPct ?: 0) >= 45) {
        list.add(
            WeatherWaterAdvisory(
                titleEn = "Rain expected — check RWH setup",
                titleTe = "వర్షం సూచన — RWH తనిఖీ చేయండి",
                detailEn = "Today's rain probability is up to ${today?.rainProbPct ?: 0}%.",
                detailTe = "ఈరోజు వర్షపు అవకాశం ${today?.rainProbPct ?: 0}%.",
                actionEn = "Clear leaf screens and ready your first-flush diverter before rain starts.",
                actionTe = "ఆకుల జాలీలను శుభ్రం చేసి ఫస్ట్-ఫ్లష్ డైవర్టర్ సిద్ధంగా ఉంచండి.",
                severity = "info"
            )
        )
    }
    if (maxTemp >= 35.0) {
        list.add(
            WeatherWaterAdvisory(
                titleEn = "High heat forecast",
                titleTe = "అధిక వేడి సూచన",
                detailEn = "Forecast max near ${maxTemp.roundToInt()}°C (feels like ${snapshot.current.feelsLikeC.roundToInt()}°C).",
                detailTe = "గరిష్ట ఉష్ణోగ్రత ${maxTemp.roundToInt()}°C దగ్గర ఉండవచ్చు.",
                actionEn = "Store drinking water covered and water garden plants after sunset.",
                actionTe = "తాగునీటిని మూతపెట్టి ఉంచండి, మొక్కలకు సాయంత్రం నీరు పోయండి.",
                severity = "advisory"
            )
        )
    }
    if (maxGust >= 40.0) {
        list.add(
            WeatherWaterAdvisory(
                titleEn = "Strong wind gusts forecast",
                titleTe = "బలమైన గాలుల సూచన",
                detailEn = "Forecast winds/gusts up to ${maxGust.roundToInt()} km/h.",
                detailTe = "గాలుల వేగం ${maxGust.roundToInt()} కి.మీ./గం. చేరవచ్చు.",
                actionEn = "Secure rooftop tank lids and follow IMD Visakhapatnam CWC updates.",
                actionTe = "పైకప్పు ట్యాంక్ మూతలు సురక్షితంగా కట్టి IMD సూచనలు పాటించండి.",
                severity = "advisory"
            )
        )
    }
    if (next7Rain < 2.0) {
        list.add(
            WeatherWaterAdvisory(
                titleEn = "Dry week forecast — conserve groundwater",
                titleTe = "పొడి వారం — భూగర్భ జలాన్ని పొదుపు చేయండి",
                detailEn = "Under 2 mm estimated in the next 7 days. Does not reflect pipe supply hours.",
                detailTe = "రాబోయే 7 రోజుల్లో వర్షం తక్కువగా ఉంది. ఇది సరఫరా సమయాన్ని సూచించదు.",
                actionEn = "Fix dripping taps and avoid overhead tank overflows to ease borewell load.",
                actionTe = "లీక్ కుళాయిలను సరిచేసి ట్యాంక్ ఓవర్‌ఫ్లో తగ్గించండి.",
                severity = "info"
            )
        )
    }
    return list
}

val VIZAG_WEATHER_DEFAULT = WeatherLocationModel(
    id = "CITY-VIZAG",
    nameEn = "Visakhapatnam (City Center)",
    nameTe = "విశాఖపట్నం (నగర కేంద్రం)",
    lat = 17.6868,
    lng = 83.2185
)
