package `in`.vizagaqua.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import `in`.vizagaqua.app.data.AppPrefs
import `in`.vizagaqua.app.data.AwarenessDataset
import `in`.vizagaqua.app.data.AwarenessLoader
import `in`.vizagaqua.app.data.AwarenessProgress
import `in`.vizagaqua.app.data.AwarenessProgressStore
import `in`.vizagaqua.app.data.AndroidMarketplaceState
import `in`.vizagaqua.app.data.MarketplaceStore
import `in`.vizagaqua.app.data.PreferencesStore
import `in`.vizagaqua.app.data.SeedLoader
import `in`.vizagaqua.app.data.VIZAG_WEATHER_DEFAULT
import `in`.vizagaqua.app.data.VizagAquaDatabase
import `in`.vizagaqua.app.data.WeatherLoadState
import `in`.vizagaqua.app.data.WeatherLocationModel
import `in`.vizagaqua.app.data.WeatherRepository
import `in`.vizagaqua.app.ui.AnimatedSplashScreen
import `in`.vizagaqua.app.ui.VizagAquaApp
import `in`.vizagaqua.app.ui.VizagAquaTheme
import `in`.vizagaqua.app.work.LocalMaintenanceWorker
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        val db = VizagAquaDatabase.getInstance(applicationContext)
        val dao = db.dao()
        val prefsStore = PreferencesStore(applicationContext)
        val awarenessProgressStore = AwarenessProgressStore(applicationContext)
        val weatherRepo = WeatherRepository(applicationContext)
        LocalMaintenanceWorker.schedule(applicationContext)

        setContent {
            val prefs by prefsStore.prefsFlow.collectAsState(initial = AppPrefs())
            val systemDark = isSystemInDarkTheme()
            val resolvedDark = when (prefs.themeMode) {
                "dark" -> true
                "light" -> false
                else -> systemDark
            }
            val awarenessProgress by awarenessProgressStore.progressFlow.collectAsState(initial = AwarenessProgress())
            var awarenessDataset by remember { mutableStateOf<AwarenessDataset?>(null) }
            var weatherLocation by remember { mutableStateOf(VIZAG_WEATHER_DEFAULT) }
            var weatherState by remember { mutableStateOf(WeatherLoadState()) }
            var weatherLoading by remember { mutableStateOf(false) }
            var showSplash by remember { mutableStateOf(true) }
            var ready by remember { mutableStateOf(false) }
            var marketplaceState by remember { mutableStateOf(MarketplaceStore.load(applicationContext)) }
            val scope = rememberCoroutineScope()

            LaunchedEffect(Unit) {
                withContext(Dispatchers.IO) {
                    SeedLoader.ensureSeeded(applicationContext, dao, prefsStore)
                    awarenessDataset = runCatching { AwarenessLoader.loadFromAssets(applicationContext) }.getOrNull()
                }
                ready = true
            }

            LaunchedEffect(ready, weatherLocation) {
                if (!ready) return@LaunchedEffect
                weatherLoading = true
                weatherState = weatherRepo.load(weatherLocation, forceRefresh = false)
                weatherLoading = false
            }

            VizagAquaTheme(darkMode = resolvedDark, largeText = prefs.largeText) {
                if (!ready) {
                    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                } else {
                    val localities by dao.observeLocalities().collectAsState(initial = emptyList())
                    val communities by dao.observeCommunities().collectAsState(initial = emptyList())
                    val posts by dao.observePosts().collectAsState(initial = emptyList())
                    val reports by dao.observeReports().collectAsState(initial = emptyList())
                    val suppliers by dao.observeSuppliers().collectAsState(initial = emptyList())
                    val products by dao.observeProducts().collectAsState(initial = emptyList())
                    val bookings by dao.observeBookings().collectAsState(initial = emptyList())
                    val qualityReports by dao.observeQualityReports().collectAsState(initial = emptyList())
                    val notifications by dao.observeNotifications().collectAsState(initial = emptyList())
                    val content by dao.observeContent().collectAsState(initial = emptyList())

                    VizagAquaApp(
                        prefs = prefs,
                        resolvedDark = resolvedDark,
                        localities = localities,
                        communities = communities,
                        posts = posts,
                        reports = reports,
                        suppliers = suppliers,
                        products = products,
                        bookings = bookings,
                        qualityReports = qualityReports,
                        notifications = notifications,
                        content = content,
                        awarenessDataset = awarenessDataset,
                        awarenessProgress = awarenessProgress,
                        weatherLocation = weatherLocation,
                        weatherState = weatherState,
                        weatherLoading = weatherLoading,
                        marketplaceState = marketplaceState,
                        onUpdateMarketplace = { updater ->
                            val next = updater(marketplaceState)
                            marketplaceState = next
                            scope.launch(Dispatchers.IO) {
                                MarketplaceStore.save(applicationContext, next)
                            }
                        },
                        onSelectWeatherLocation = { loc -> weatherLocation = loc },
                        onRefreshWeather = {
                            scope.launch {
                                weatherLoading = true
                                weatherState = weatherRepo.load(weatherLocation, forceRefresh = true)
                                weatherLoading = false
                            }
                        },
                        onSaveAwarenessProgress = { next ->
                            scope.launch(Dispatchers.IO) { awarenessProgressStore.save(next) }
                        },
                        onToggleLanguage = {
                            scope.launch {
                                prefsStore.setLanguage(if (prefs.language == "en") "te" else "en")
                            }
                        },
                        onSelectThemeMode = { mode ->
                            scope.launch { prefsStore.setThemeMode(mode) }
                        },
                        onCycleTheme = {
                            val next = when (prefs.themeMode) {
                                "light" -> "dark"
                                "dark" -> "system"
                                else -> "light"
                            }
                            scope.launch { prefsStore.setThemeMode(next) }
                        },
                        onToggleLargeText = { enabled ->
                            scope.launch { prefsStore.setLargeText(enabled) }
                        },
                        onSelectLocality = { id ->
                            scope.launch { prefsStore.setLocality(id) }
                        },
                        onSelectRole = { role ->
                            scope.launch { prefsStore.setRole(role) }
                        },
                        onCreateBooking = { booking ->
                            scope.launch(Dispatchers.IO) { dao.upsertBooking(booking) }
                        },
                        onUpdateBookingStatus = { booking, status ->
                            scope.launch(Dispatchers.IO) {
                                dao.upsertBooking(booking.copy(status = status))
                            }
                        },
                        onToggleJoinCommunity = { comm ->
                            scope.launch(Dispatchers.IO) {
                                val nextJoined = !comm.isJoined
                                val nextCount = if (nextJoined) comm.memberCount + 1 else (comm.memberCount - 1).coerceAtLeast(0)
                                dao.upsertCommunity(comm.copy(isJoined = nextJoined, memberCount = nextCount))
                            }
                        },
                        onCreatePost = { post ->
                            scope.launch(Dispatchers.IO) { dao.upsertPost(post) }
                        },
                        onFlagPost = { post ->
                            scope.launch(Dispatchers.IO) { dao.upsertPost(post.copy(flagged = !post.flagged)) }
                        },
                        onCreateReport = { report ->
                            scope.launch(Dispatchers.IO) { dao.upsertReport(report) }
                        },
                        onConfirmReport = { report ->
                            scope.launch(Dispatchers.IO) {
                                dao.upsertReport(report.copy(confirmations = report.confirmations + 1))
                            }
                        },
                        onToggleSupplierOnline = { sup ->
                            scope.launch(Dispatchers.IO) { dao.upsertSupplier(sup.copy(isOnline = !sup.isOnline)) }
                        },
                        onUpdateLocalityStatus = { loc, st ->
                            scope.launch(Dispatchers.IO) { dao.upsertLocality(loc.copy(waterStatus = st)) }
                        },
                        onMarkAllAlertsRead = {
                            scope.launch(Dispatchers.IO) { dao.markAllNotificationsRead() }
                        },
                        onResetDemo = {
                            scope.launch(Dispatchers.IO) {
                                SeedLoader.resetDemoData(applicationContext, dao)
                            }
                        }
                    )
                }

                if (showSplash) {
                    AnimatedSplashScreen(
                        te = prefs.language == "te",
                        onFinished = { showSplash = false }
                    )
                }
            }
        }
    }
}
