package `in`.vizagaqua.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BrightnessAuto
import androidx.compose.material.icons.filled.CloudQueue
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import `in`.vizagaqua.app.R
import `in`.vizagaqua.app.data.AndroidMarketplaceState
import `in`.vizagaqua.app.data.AppPrefs
import `in`.vizagaqua.app.data.BookingEntity
import `in`.vizagaqua.app.data.CommunityEntity
import `in`.vizagaqua.app.data.CommunityPostEntity
import `in`.vizagaqua.app.data.ContentEntity
import `in`.vizagaqua.app.data.LocalityEntity
import `in`.vizagaqua.app.data.AwarenessDataset
import `in`.vizagaqua.app.data.AwarenessProgress
import `in`.vizagaqua.app.data.NotificationEntity
import `in`.vizagaqua.app.data.ProductEntity
import `in`.vizagaqua.app.data.SupplierEntity
import `in`.vizagaqua.app.data.WardPulseModel
import `in`.vizagaqua.app.data.WaterQualityEntity
import `in`.vizagaqua.app.data.WaterReportEntity
import `in`.vizagaqua.app.data.WeatherLoadState
import `in`.vizagaqua.app.data.WeatherLocationModel
import `in`.vizagaqua.app.data.supplierQualityFor
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone
import kotlin.math.ceil
import kotlin.math.roundToInt

private fun utcNowIso(): String {
    val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US)
    sdf.timeZone = TimeZone.getTimeZone("UTC")
    return sdf.format(Date())
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun VizagAquaApp(
    prefs: AppPrefs,
    resolvedDark: Boolean,
    localities: List<LocalityEntity>,
    communities: List<CommunityEntity>,
    posts: List<CommunityPostEntity>,
    reports: List<WaterReportEntity>,
    suppliers: List<SupplierEntity>,
    products: List<ProductEntity>,
    bookings: List<BookingEntity>,
    qualityReports: List<WaterQualityEntity>,
    notifications: List<NotificationEntity>,
    content: List<ContentEntity>,
    awarenessDataset: AwarenessDataset?,
    awarenessProgress: AwarenessProgress,
    weatherLocation: WeatherLocationModel,
    weatherState: WeatherLoadState,
    weatherLoading: Boolean,
    marketplaceState: AndroidMarketplaceState,
    onUpdateMarketplace: ((AndroidMarketplaceState) -> AndroidMarketplaceState) -> Unit,
    onSelectWeatherLocation: (WeatherLocationModel) -> Unit,
    onRefreshWeather: () -> Unit,
    onSaveAwarenessProgress: (AwarenessProgress) -> Unit,
    onToggleLanguage: () -> Unit,
    onSelectThemeMode: (String) -> Unit,
    onCycleTheme: () -> Unit,
    onToggleLargeText: (Boolean) -> Unit,
    onSelectLocality: (String) -> Unit,
    onSelectRole: (String) -> Unit,
    onCreateBooking: (BookingEntity) -> Unit,
    onUpdateBookingStatus: (BookingEntity, String) -> Unit,
    onToggleJoinCommunity: (CommunityEntity) -> Unit,
    onCreatePost: (CommunityPostEntity) -> Unit,
    onFlagPost: (CommunityPostEntity) -> Unit,
    onCreateReport: (WaterReportEntity) -> Unit,
    onConfirmReport: (WaterReportEntity) -> Unit,
    onToggleSupplierOnline: (SupplierEntity) -> Unit,
    onUpdateLocalityStatus: (LocalityEntity, String) -> Unit,
    onMarkAllAlertsRead: () -> Unit,
    onResetDemo: () -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) }
    var moreSubTab by remember { mutableIntStateOf(0) } // 0=Prefs, 1=Intel&Map, 2=Weather
    var showBuddy by remember { mutableStateOf(false) }
    val te = prefs.language == "te"
    val activeLocality = localities.find { it.id == prefs.activeLocalityId } ?: localities.firstOrNull()
    val themeIcon = when (prefs.themeMode) {
        "system" -> Icons.Filled.BrightnessAuto
        else -> if (resolvedDark) Icons.Filled.LightMode else Icons.Filled.DarkMode
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(if (resolvedDark) ObsidianCanvas else SoftBackground)
    ) {
        // 3 slow-moving soft ambient aurora orbs behind all translucent glass
        AuroraAmbientBackground(dark = resolvedDark)

        Scaffold(
            containerColor = Color.Transparent,
            contentColor = MaterialTheme.colorScheme.onBackground,
            topBar = {
                TopAppBar(
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = if (resolvedDark) Color(0x8A0A0A0F) else Color(0xB8FFFFFF),
                        titleContentColor = MaterialTheme.colorScheme.onSurface,
                        actionIconContentColor = MaterialTheme.colorScheme.onSurface
                    ),
                    title = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Image(
                                painter = painterResource(id = R.drawable.aqua_buddy_mascot),
                                contentDescription = "AquaV Logo",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .border(1.dp, if (resolvedDark) ObsidianBorder else Color(0x22000000), CircleShape)
                            )
                            Text(
                                text = if (te) "ఆక్వాV" else "AquaV",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    },
                    actions = {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(if (resolvedDark) Color(0x14FFFFFF) else Color(0x0D000000))
                                .border(1.dp, if (resolvedDark) ObsidianBorder else Color(0x1A000000), RoundedCornerShape(50))
                                .clickable(onClick = onToggleLanguage)
                                .padding(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = if (te) "EN" else "తెలుగు",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        Spacer(Modifier.width(4.dp))
                        IconButton(onClick = onCycleTheme) {
                            Icon(
                                imageVector = themeIcon,
                                contentDescription = "Cycle theme (Light, Dark, System)",
                                tint = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                )
            }
        ) { padding ->
            AnimatedContent(
                targetState = selectedTab,
                transitionSpec = {
                    (fadeIn(animationSpec = tween(260)) +
                        scaleIn(initialScale = 0.985f, animationSpec = spring(stiffness = Spring.StiffnessMediumLow))) togetherWith
                        fadeOut(animationSpec = tween(160))
                },
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = padding.calculateTopPadding()),
                label = "tabTransition"
            ) { tab ->
            when (tab) {
                0 -> HomeScreen(
                    te = te,
                    localities = localities,
                    activeLocality = activeLocality,
                    bookings = bookings,
                    reports = reports,
                    suppliers = suppliers,
                    weatherState = weatherState,
                    weatherLoading = weatherLoading,
                    onRefreshWeather = onRefreshWeather,
                    onOpenWeather = {
                        moreSubTab = 2
                        selectedTab = 4
                    },
                    onSelectLocality = onSelectLocality,
                    onNavigate = { selectedTab = it },
                    wardReports = marketplaceState.wardReports,
                    onSubmitWardReport = { key, name, st ->
                        onUpdateMarketplace { prev ->
                            prev.copy(
                                wardReports = (listOf(
                                    WardPulseModel("WP-${System.currentTimeMillis()}", key, name, st, System.currentTimeMillis())
                                ) + prev.wardReports).take(24)
                            )
                        }
                    }
                )
                1 -> BookingScreen(
                    te = te,
                    localities = localities,
                    activeLocality = activeLocality,
                    suppliers = suppliers,
                    products = products,
                    bookings = bookings,
                    marketplaceState = marketplaceState,
                    onUpdateMarketplace = onUpdateMarketplace,
                    onCreateBooking = onCreateBooking,
                    onCancelBooking = { onUpdateBookingStatus(it, "cancelled") },
                    onCompleteWithProof = { b, proof ->
                        onUpdateMarketplace { prev ->
                            prev.copy(proofs = prev.proofs + (b.id to proof))
                        }
                        onUpdateBookingStatus(b, "completed")
                    }
                )
                2 -> CommunitiesScreen(
                    te = te,
                    communities = communities,
                    posts = posts,
                    marketplaceState = marketplaceState,
                    onUpdateMarketplace = onUpdateMarketplace,
                    onBookTanker = { selectedTab = 1 },
                    onToggleJoin = onToggleJoinCommunity,
                    onCreatePost = onCreatePost,
                    onFlagPost = onFlagPost
                )
                3 -> if (awarenessDataset != null) {
                    AwarenessScreen(
                        te = te,
                        dataset = awarenessDataset,
                        progress = awarenessProgress,
                        onSaveProgress = onSaveAwarenessProgress
                    )
                }
                else -> {
                    Column(modifier = Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            FilterChip(
                                selected = moreSubTab == 0,
                                onClick = { moreSubTab = 0 },
                                label = { Text(if (te) "సేవలు" else "Services") }
                            )
                            FilterChip(
                                selected = moreSubTab == 1,
                                onClick = { moreSubTab = 1 },
                                label = { Text(if (te) "సమాచారం & మ్యాప్" else "Intel & Map") }
                            )
                            FilterChip(
                                selected = moreSubTab == 2,
                                onClick = { moreSubTab = 2 },
                                label = { Text(if (te) "వాతావరణం" else "Weather") }
                            )
                        }
                        when (moreSubTab) {
                            2 -> WeatherScreen(
                                te = te,
                                localities = localities,
                                selectedLocation = weatherLocation,
                                state = weatherState,
                                loading = weatherLoading,
                                onSelectLocation = onSelectWeatherLocation,
                                onRefresh = onRefreshWeather,
                                onOpenLearn = { selectedTab = 3 }
                            )
                            1 -> IntelAndMapListScreen(
                                te = te,
                                localities = localities,
                                qualityReports = qualityReports,
                                reports = reports,
                                content = content
                            )
                            else -> MoreScreen(
                                te = te,
                                prefs = prefs,
                                localities = localities,
                                suppliers = suppliers,
                                reports = reports,
                                bookings = bookings,
                                notifications = notifications,
                                onToggleLargeText = onToggleLargeText,
                                onSelectRole = onSelectRole,
                                onToggleLanguage = onToggleLanguage,
                                onSelectThemeMode = onSelectThemeMode,
                                onCreateReport = onCreateReport,
                                onConfirmReport = onConfirmReport,
                                onToggleSupplierOnline = onToggleSupplierOnline,
                                onUpdateBookingStatus = onUpdateBookingStatus,
                                onUpdateLocalityStatus = onUpdateLocalityStatus,
                                onMarkAllAlertsRead = onMarkAllAlertsRead,
                                onResetDemo = onResetDemo
                            )
                        }
                    }
                }
            }
            }
        }

        // Compact 46dp AI Bot floating cleanly ABOVE the pill dock
        AquaBuddyFab(
            te = te,
            onClick = { showBuddy = true },
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .navigationBarsPadding()
                .padding(end = 16.dp, bottom = 92.dp)
        )

        // Detached Floating Liquid-Glass Pill Dock
        FloatingLiquidDock(
            te = te,
            dark = resolvedDark,
            selectedTab = selectedTab,
            onSelectTab = { selectedTab = it },
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 16.dp, vertical = 14.dp)
        )
    }

    if (showBuddy) {
        AquaBuddySheet(
            te = te,
            localities = localities,
            suppliers = suppliers,
            weatherState = weatherState,
            onNavigateTarget = { target ->
                if (target == 5) {
                    moreSubTab = 2
                    selectedTab = 4
                } else {
                    selectedTab = target
                }
            },
            onDismiss = { showBuddy = false }
        )
    }
}

@Composable
private fun AuroraAmbientBackground(dark: Boolean) {
    val inf = rememberInfiniteTransition(label = "aurora")
    val drift by inf.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 16000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "drift"
    )
    Canvas(modifier = Modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        val cyanAlpha = if (dark) 0.10f else 0.12f
        val emeraldAlpha = if (dark) 0.08f else 0.10f
        val indigoAlpha = if (dark) 0.08f else 0.09f

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(AuroraCyan.copy(alpha = cyanAlpha), Color.Transparent),
                center = Offset(w * (0.12f + 0.18f * drift), h * (0.10f + 0.06f * drift)),
                radius = w * 0.85f
            )
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(AuroraEmerald.copy(alpha = emeraldAlpha), Color.Transparent),
                center = Offset(w * (0.88f - 0.16f * drift), h * (0.45f + 0.08f * drift)),
                radius = w * 0.78f
            )
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(AuroraIndigo.copy(alpha = indigoAlpha), Color.Transparent),
                center = Offset(w * (0.35f + 0.20f * drift), h * (0.84f - 0.10f * drift)),
                radius = w * 0.82f
            )
        )
    }
}

@Composable
private fun FloatingLiquidDock(
    te: Boolean,
    dark: Boolean,
    selectedTab: Int,
    onSelectTab: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val items = listOf(
        Triple(0, if (te) "డిస్కవర్" else "Discover", Icons.Filled.Explore),
        Triple(1, if (te) "బుక్" else "Book", Icons.Filled.WaterDrop),
        Triple(2, if (te) "కమ్యూనిటీ" else "Community", Icons.Filled.Groups),
        Triple(3, if (te) "నేర్చుకోండి" else "Learn", Icons.Filled.MenuBook),
        Triple(4, if (te) "మై ఆక్వా" else "My Aqua", Icons.Filled.Person)
    )
    Row(
        modifier = modifier
            .fillMaxWidth()
            .shadow(
                elevation = 20.dp,
                shape = RoundedCornerShape(32.dp),
                ambientColor = Color.Black,
                spotColor = Color.Black
            )
            .clip(RoundedCornerShape(32.dp))
            .background(if (dark) ObsidianSurfaceStrong else Color(0xD9FFFFFF))
            .border(1.dp, if (dark) ObsidianBorder else Color(0x18000000), RoundedCornerShape(32.dp))
            .padding(horizontal = 6.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.SpaceEvenly,
        verticalAlignment = Alignment.CenterVertically
    ) {
        items.forEach { (idx, label, icon) ->
            val active = selectedTab == idx
            Column(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(26.dp))
                    .background(
                        if (active) {
                            if (dark) Color.White.copy(alpha = 0.14f) else Color(0xFF101828)
                        } else Color.Transparent
                    )
                    .border(
                        width = if (active && dark) 1.dp else 0.dp,
                        color = if (active && dark) Color.White.copy(alpha = 0.22f) else Color.Transparent,
                        shape = RoundedCornerShape(26.dp)
                    )
                    .clickable { onSelectTab(idx) }
                    .padding(vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    modifier = Modifier.size(19.dp),
                    tint = if (active) {
                        if (dark) AuroraCyan else Color.White
                    } else MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                    maxLines = 1,
                    color = if (active) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun HomeScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    activeLocality: LocalityEntity?,
    bookings: List<BookingEntity>,
    reports: List<WaterReportEntity>,
    suppliers: List<SupplierEntity>,
    weatherState: WeatherLoadState,
    weatherLoading: Boolean,
    onRefreshWeather: () -> Unit,
    onOpenWeather: () -> Unit,
    onSelectLocality: (String) -> Unit,
    onNavigate: (Int) -> Unit,
    wardReports: List<WardPulseModel> = emptyList(),
    onSubmitWardReport: (String, String, String) -> Unit = { _, _, _ -> }
) {
    val glassFill = MaterialTheme.colorScheme.surface.copy(alpha = 0.62f)
    val glassBorder = MaterialTheme.colorScheme.outlineVariant

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 10.dp, bottom = 118.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Sleek Mesh-Glass Hero Card
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(28.dp))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF0A0C12), Color(0xFF0E131D), Color(0xFF0A0E14))
                        )
                    )
                    .background(
                        Brush.radialGradient(
                            colors = listOf(AuroraCyan.copy(alpha = 0.16f), Color.Transparent),
                            center = Offset(140f, 80f),
                            radius = 520f
                        )
                    )
                    .background(
                        Brush.radialGradient(
                            colors = listOf(AuroraIndigo.copy(alpha = 0.16f), Color.Transparent),
                            center = Offset(820f, 220f),
                            radius = 480f
                        )
                    )
                    .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(28.dp))
                    .padding(20.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (te) "విశాఖపట్నం · స్మార్ట్ నీటి వేదిక" else "Visakhapatnam · Civic Water Hub",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White.copy(alpha = 0.70f)
                    )
                    Text(
                        text = if (te) "విశాఖపట్నం కోసం స్వచ్ఛమైన తాగునీరు & నీటి సంరక్షణ." else "Clean water access & local resilience for Vizag.",
                        style = MaterialTheme.typography.headlineMedium,
                        color = Color.White
                    )
                    Text(
                        text = if (te) "RO హబ్ వద్ద ₹15 పికప్ · కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు పార్ట్‌నర్ బల్క్ డెలివరీ." else "₹15 RO hub self-pickup · Partner bulk delivery for companies & gated communities.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.78f)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = { onNavigate(1) },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color.White,
                                contentColor = ObsidianCanvas
                            ),
                            shape = RoundedCornerShape(50)
                        ) {
                            Text(if (te) "నీరు బుక్ చేయండి" else "Book Water", fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = { onNavigate(3) },
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.28f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = Color.White.copy(alpha = 0.08f),
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(50)
                        ) {
                            Text(if (te) "నేర్చుకోండి" else "Learn")
                        }
                    }
                }
            }
        }
        // 2. Asymmetrical Bento Grid: Weather Widget + 4 Quick-Action Tiles
        item {
            CompactWeatherRow(
                te = te,
                state = weatherState,
                loading = weatherLoading,
                onOpenWeather = onOpenWeather,
                onRefresh = onRefreshWeather
            )
        }
        item {
            val actions = listOf(
                Triple(if (te) "₹15 క్యాన్" else "₹15 Can", Icons.Filled.WaterDrop, AuroraCyan) to { onNavigate(1) },
                Triple(if (te) "వాతావరణం" else "Weather", Icons.Filled.CloudQueue, AuroraIndigo) to { onOpenWeather() },
                Triple(if (te) "RWH ల్యాబ్" else "RWH Lab", Icons.Filled.MenuBook, AuroraEmerald) to { onNavigate(3) },
                Triple(if (te) "కమ్యూనిటీ" else "Groups", Icons.Filled.Groups, StatusAmber) to { onNavigate(2) }
            )
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                actions.chunked(2).forEach { pair ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        pair.forEach { (meta, action) ->
                            val (label, icon, tint) = meta
                            Row(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(24.dp))
                                    .background(glassFill)
                                    .border(1.dp, glassBorder, RoundedCornerShape(24.dp))
                                    .clickable(onClick = action)
                                    .padding(horizontal = 14.dp, vertical = 14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(tint.copy(alpha = 0.14f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = icon,
                                        contentDescription = label,
                                        tint = tint,
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        }
        // 3. Unified Translucent Metrics Strip (hairline vertical dividers)
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(24.dp))
                    .background(glassFill)
                    .border(1.dp, glassBorder, RoundedCornerShape(24.dp))
                    .padding(vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                listOf(
                    Triple("${suppliers.size}", if (te) "సరఫరాదారులు" else "Suppliers", MaterialTheme.colorScheme.onSurface),
                    Triple("${bookings.size}", if (te) "బుకింగ్‌లు" else "Bookings", AuroraCyan),
                    Triple("${reports.size}", if (te) "నివేదికలు" else "Reports", AuroraEmerald)
                ).forEachIndexed { idx, (value, label, valueColor) ->
                    if (idx > 0) {
                        Box(
                            modifier = Modifier
                                .width(1.dp)
                                .height(32.dp)
                                .background(glassBorder)
                        )
                    }
                    Column(
                        modifier = Modifier.weight(1f),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        Text(
                            text = value,
                            style = MaterialTheme.typography.titleLarge,
                            color = valueColor,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
        // 4. Smarter Active Locality with live glowing dot + horizontal supply bar
        if (activeLocality != null) {
            item {
                val dotColor = when (activeLocality.waterStatus) {
                    "critical" -> StatusCoral
                    "limited" -> StatusAmber
                    else -> StatusEmerald
                }
                val supplyFraction = (activeLocality.dailySupplyHours / 8.0).coerceIn(0.08, 1.0).toFloat()
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(24.dp))
                        .background(glassFill)
                        .border(1.dp, dotColor.copy(alpha = 0.35f), RoundedCornerShape(24.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(9.dp)
                                    .shadow(8.dp, CircleShape, ambientColor = dotColor, spotColor = dotColor)
                                    .clip(CircleShape)
                                    .background(dotColor)
                            )
                            Text(
                                text = if (te) "ప్రస్తుత ప్రాంతం" else "Active Locality",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = activeLocality.waterStatus.uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = dotColor
                        )
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Text(
                            text = if (te) activeLocality.nameTe else activeLocality.nameEn,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${activeLocality.dailySupplyHours} hrs / 8 hrs",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(RoundedCornerShape(50))
                            .background(MaterialTheme.colorScheme.outlineVariant)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxHeight()
                                .fillMaxWidth(supplyFraction)
                                .clip(RoundedCornerShape(50))
                                .background(dotColor)
                        )
                    }
                    Text(
                        text = "${suppliers.count { it.serviceLocalityIdsCsv.contains(activeLocality.id) }} suppliers · ${reports.count { it.localityId == activeLocality.id }} reports · ${activeLocality.demandLevel} demand",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
        // 4b. Hyperlocal Ward Status & GVMC Civic Fallback (1800 425 0009)
        item {
            WardPulseAndGvmcSection(
                te = te,
                reports = wardReports,
                onSubmitReport = onSubmitWardReport
            )
        }
        // 5. Sleek Compact Locality Glass Cards
        item {
            Text(
                text = if (te) "ప్రాంతాన్ని ఎంచుకోండి" else "Select Vizag Locality",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        items(localities, key = { it.id }) { loc ->
            val statusDot = when (loc.waterStatus) {
                "critical" -> StatusCoral
                "limited" -> StatusAmber
                else -> StatusEmerald
            }
            val selected = loc.id == activeLocality?.id
            val frac = (loc.dailySupplyHours / 8.0).coerceIn(0.08, 1.0).toFloat()
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(if (selected) statusDot.copy(alpha = 0.09f) else glassFill)
                    .border(
                        1.dp,
                        if (selected) statusDot.copy(alpha = 0.45f) else glassBorder,
                        RoundedCornerShape(22.dp)
                    )
                    .clickable { onSelectLocality(loc.id) }
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(9.dp)
                            .shadow(6.dp, CircleShape, ambientColor = statusDot, spotColor = statusDot)
                            .clip(CircleShape)
                            .background(statusDot)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            if (te) loc.nameTe else loc.nameEn,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            "Ward ${loc.wardNumber} · ${loc.dailySupplyHours}h / 8h",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(
                        text = loc.waterStatus.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = statusDot
                    )
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(4.dp)
                        .clip(RoundedCornerShape(50))
                        .background(MaterialTheme.colorScheme.outlineVariant)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(frac)
                            .clip(RoundedCornerShape(50))
                            .background(statusDot)
                    )
                }
            }
        }
    }
}

@Composable
private fun BookingScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    activeLocality: LocalityEntity?,
    suppliers: List<SupplierEntity>,
    products: List<ProductEntity>,
    bookings: List<BookingEntity>,
    marketplaceState: AndroidMarketplaceState,
    onUpdateMarketplace: ((AndroidMarketplaceState) -> AndroidMarketplaceState) -> Unit,
    onCreateBooking: (BookingEntity) -> Unit,
    onCancelBooking: (BookingEntity) -> Unit,
    onCompleteWithProof: (BookingEntity, `in`.vizagaqua.app.data.DeliveryProofModel) -> Unit
) {
    val activeProducts = products.filter { it.active }
    var hubTab by remember { mutableIntStateOf(0) } // 0=Pickup/Tankers, 1=B2B/Gated, 2=Partner, 3=Subscriptions
    var proofBooking by remember { mutableStateOf<BookingEntity?>(null) }
    var selectedProduct by remember(activeProducts) { mutableStateOf(activeProducts.firstOrNull()) }
    var qty by remember { mutableIntStateOf(1) }
    var address by remember { mutableStateOf("") }
    var feedback by remember { mutableStateOf<String?>(null) }

    // B2B / Gated Community quote state
    var b2bOrg by remember { mutableStateOf("") }
    var b2bOrgType by remember { mutableStateOf("Company / IT Park") }
    var b2bVolume by remember { mutableIntStateOf(60) }
    var b2bIncludeGst by remember { mutableStateOf(true) }

    // Partner / Delivery onboarding state
    var partnerName by remember { mutableStateOf("") }
    var partnerRole by remember { mutableStateOf("Delivery Partner") }
    var partnerPhone by remember { mutableStateOf("") }
    var partnerZones by remember { mutableStateOf("Madhurawada, Rushikonda") }

    val isPickupOnly = selectedProduct?.supportsPickup == true
    val unitPrice = remember(selectedProduct, isPickupOnly) {
        val p = selectedProduct ?: return@remember 15
        if (isPickupOnly) p.pickupPrice else p.baseDeliveryPrice
    }
    val total = unitPrice * qty

    val b2bUnitRate = when {
        b2bVolume >= 200 -> 16
        b2bVolume >= 50 -> 19
        else -> 22
    }
    val b2bSubtotal = b2bVolume * b2bUnitRate
    val b2bTotal = if (b2bIncludeGst) (b2bSubtotal * 1.18).toInt() else b2bSubtotal

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        // 4-Mode Marketplace Switch (horizontally scrollable for compact phones)
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                listOf(
                    0 to (if (te) "పికప్ / ట్యాంకర్" else "Pickup / Tanker"),
                    3 to (if (te) "సబ్‌స్క్రిప్షన్లు" else "Subscriptions"),
                    1 to (if (te) "B2B / గేటెడ్" else "B2B / Gated"),
                    2 to (if (te) "పార్ట్‌నర్" else "Partner")
                ).forEach { (idx, label) ->
                    FilterChip(
                        selected = hubTab == idx,
                        onClick = { hubTab = idx; feedback = null },
                        label = { Text(label, maxLines = 1, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold) }
                    )
                }
            }
        }

        if (hubTab == 3) {
            item {
                SubscriptionsTabSection(
                    te = te,
                    suppliers = suppliers,
                    plans = marketplaceState.plans,
                    subscriptions = marketplaceState.subscriptions,
                    onPublishPlan = { plan ->
                        onUpdateMarketplace { prev -> prev.copy(plans = listOf(plan) + prev.plans) }
                    },
                    onCreateSubscription = { sub ->
                        onUpdateMarketplace { prev -> prev.copy(subscriptions = listOf(sub) + prev.subscriptions) }
                    },
                    onUpdateSubscription = { id, updater ->
                        onUpdateMarketplace { prev ->
                            prev.copy(subscriptions = prev.subscriptions.map { if (it.id == id) updater(it) else it })
                        }
                    },
                    onCancelSubscription = { id ->
                        onUpdateMarketplace { prev ->
                            prev.copy(subscriptions = prev.subscriptions.filterNot { it.id == id })
                        }
                    }
                )
            }
        }

        if (hubTab == 0) {
            item {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = if (te) "₹15 హబ్ పికప్ / ట్యాంకర్ డెలివరీ" else "₹15 Hub Pickup & Tankers",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = if (te)
                                "హోమ్ డెలివరీ లేదు. 20L క్యాన్లు RO హబ్‌లో ₹15 పికప్ మాత్రమే. కంపెనీలు & గేటెడ్ కమ్యూనిటీలకు పార్ట్‌నర్ డెలివరీ."
                            else
                                "No individual home delivery. 20L cans are flat ₹15 RO hub self-pickup. Partner delivery is for companies, gated communities & tankers.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        activeProducts.forEach { prod ->
                            FilterChip(
                                selected = selectedProduct?.id == prod.id,
                                onClick = { selectedProduct = prod },
                                label = {
                                    Text(
                                        if (prod.supportsPickup) "${if (te) prod.nameTe else prod.nameEn} · ₹${prod.pickupPrice} Pickup"
                                        else "${if (te) prod.nameTe else prod.nameEn} · Partner Delivery"
                                    )
                                }
                            )
                        }
                        if (isPickupOnly) {
                            OutlinedButton(
                                onClick = { hubTab = 1 },
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(if (te) "కంపెనీ / గేటెడ్ కమ్యూనిటీ బల్క్ డెలివరీ →" else "Need bulk delivery for company / gated community? →")
                            }
                        } else {
                            OutlinedTextField(
                                value = address,
                                onValueChange = { address = it },
                                label = { Text(if (te) "కంపెనీ / గేటెడ్ కమ్యూనిటీ చిరునామా" else "Company / Gated Community Address") },
                                modifier = Modifier.fillMaxWidth(),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp)
                            )
                        }
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            OutlinedButton(onClick = { if (qty > 1) qty-- }, shape = RoundedCornerShape(12.dp)) { Text("−") }
                            Text("Qty: $qty", fontWeight = FontWeight.Bold)
                            OutlinedButton(onClick = { if (qty < 10) qty++ }, shape = RoundedCornerShape(12.dp)) { Text("+") }
                            Spacer(Modifier.weight(1f))
                            Text("₹$total", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                        }
                        Button(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            onClick = {
                                val prod = selectedProduct ?: return@Button
                                val locId = activeLocality?.id ?: localities.firstOrNull()?.id ?: "LOC-MDW"
                                val id = "BKG-${(1000..9999).random()}"
                                onCreateBooking(
                                    BookingEntity(
                                        id = id,
                                        supplierId = prod.supplierId,
                                        localityId = locId,
                                        productName = prod.nameEn,
                                        qty = qty,
                                        fulfillmentMode = if (isPickupOnly) "pickup" else "delivery",
                                        slotLabel = "Next Available Slot",
                                        address = if (isPickupOnly) "RO Hub Self Pickup (No Home Delivery)" else address.ifBlank { "Company / Gated Community Gate" },
                                        returnedEmptyCan = true,
                                        totalAmount = total,
                                        status = "pending",
                                        isDemoTransaction = true,
                                        createdAt = utcNowIso(),
                                        recordSource = "user"
                                    )
                                )
                                feedback = "Booking $id saved on this device."
                                address = ""
                            }
                        ) {
                            Text(if (te) "బుకింగ్ చేయండి (₹$total)" else "Place Booking (₹$total)")
                        }
                        Text(
                            text = if (te) "ధరలు డిమాండ్, దూరం & స్లాట్ ఆధారంగా మారవచ్చు." else "Indicative total · Prices may vary on demand, distance & slot.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        feedback?.let {
                            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
                        }
                    }
                }
            }
        } else if (hubTab == 1) {
            item {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = if (te) "కంపెనీలు & గేటెడ్ కమ్యూనిటీ బల్క్ కోట్" else "Bulk Delivery Quote (B2B & Gated)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "Tiered estimate: ₹22 (1–49) · ₹19 (50–199) · ₹16 (200+ cans/mo)",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("Company / IT Park", "Gated Community").forEach { kind ->
                                FilterChip(
                                    selected = b2bOrgType == kind,
                                    onClick = { b2bOrgType = kind },
                                    label = { Text(kind) }
                                )
                            }
                        }
                        OutlinedTextField(
                            value = b2bOrg,
                            onValueChange = { b2bOrg = it },
                            label = { Text("Company / Community Name") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            OutlinedButton(onClick = { b2bVolume = (b2bVolume - 10).coerceAtLeast(10) }) { Text("-10") }
                            Text("$b2bVolume cans @ ₹$b2bUnitRate", fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                            OutlinedButton(onClick = { b2bVolume += 10 }) { Text("+10") }
                        }
                        FilterChip(
                            selected = b2bIncludeGst,
                            onClick = { b2bIncludeGst = !b2bIncludeGst },
                            label = { Text(if (b2bIncludeGst) "GST Estimate Included (+18%)" else "Without GST Estimate") }
                        )
                        Button(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            onClick = {
                                val locId = activeLocality?.id ?: localities.firstOrNull()?.id ?: "LOC-MDW"
                                val id = "B2B-${(1000..9999).random()}"
                                onCreateBooking(
                                    BookingEntity(
                                        id = id,
                                        supplierId = "SUP-01",
                                        localityId = locId,
                                        productName = "$b2bOrgType · 20L RO Bulk Cans",
                                        qty = b2bVolume,
                                        fulfillmentMode = "delivery",
                                        slotLabel = "Recurring Partner Delivery",
                                        address = b2bOrg.ifBlank { b2bOrgType },
                                        returnedEmptyCan = true,
                                        totalAmount = b2bTotal,
                                        status = "pending",
                                        isDemoTransaction = true,
                                        createdAt = utcNowIso(),
                                        recordSource = "user"
                                    )
                                )
                                feedback = "B2B quote $id saved (₹$b2bTotal est. — prices may vary on demand)."
                                b2bOrg = ""
                            }
                        ) {
                            Text("Request Bulk Quote · ₹$b2bTotal")
                        }
                        Text(
                            text = if (te) "సూచనాత్మక ధరలు · డిమాండ్ & GST ఆధారంగా మారవచ్చు." else "Indicative rates · Final prices may vary on demand, distance & GST.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        feedback?.let {
                            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
                        }
                    }
                }
            }
        } else {
            item {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = if (te) "ఆక్వాVలో డెలివరీ / విక్రయం" else "Deliver / Sell via AquaV",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "Onboard as a local delivery partner, RO plant, tanker fleet, or bottled distributor.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("Delivery Partner", "RO Plant", "Tanker Fleet").forEach { role ->
                                FilterChip(
                                    selected = partnerRole == role,
                                    onClick = { partnerRole = role },
                                    label = { Text(role, style = MaterialTheme.typography.labelSmall) }
                                )
                            }
                        }
                        OutlinedTextField(
                            value = partnerName,
                            onValueChange = { partnerName = it },
                            label = { Text("Name / Business Name") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )
                        OutlinedTextField(
                            value = partnerPhone,
                            onValueChange = { partnerPhone = it },
                            label = { Text("Phone Number") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )
                        OutlinedTextField(
                            value = partnerZones,
                            onValueChange = { partnerZones = it },
                            label = { Text("Vizag Service Zones") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp)
                        )
                        Button(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(16.dp),
                            onClick = {
                                if (partnerName.isNotBlank()) {
                                    feedback = "Partner '$partnerName' ($partnerRole) submitted for $partnerZones!"
                                    partnerName = ""
                                    partnerPhone = ""
                                } else {
                                    feedback = "Enter a name or business name to register."
                                }
                            }
                        ) {
                            Text("Register as Partner")
                        }
                        feedback?.let {
                            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
                        }
                    }
                }
            }
        }
        item {
            Text(
                text = if (te) "బుకింగ్ చరిత్ర (${bookings.size})" else "Booking History (${bookings.size})",
                style = MaterialTheme.typography.titleMedium
            )
        }
        items(bookings, key = { it.id }) { b ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${b.id} · ${b.status.uppercase()}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("₹${b.totalAmount}", fontWeight = FontWeight.Bold)
                    }
                    Text("${b.qty}× ${b.productName} (${b.fulfillmentMode})", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "${b.address} · ${b.recordSource}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    val proof = marketplaceState.proofs[b.id]
                    if (proof?.verified == true) {
                        Text(
                            "✓ OTP Verified (${proof.otpCode})",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = StatusEmerald
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (b.status in listOf("pending", "accepted", "preparing", "out_for_delivery")) {
                            TextButton(onClick = { proofBooking = b }) {
                                Text(if (te) "OTP ధృవీకరణ" else "Verify Delivery (OTP)", color = AuroraCyan)
                            }
                        }
                        if (b.status == "pending") {
                            TextButton(onClick = { onCancelBooking(b) }) {
                                Text(if (te) "రద్దు చేయండి" else "Cancel Booking")
                            }
                        }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }

    proofBooking?.let { target ->
        DeliveryProofDialog(
            bookingId = target.id,
            address = target.address,
            existing = marketplaceState.proofs[target.id],
            onConfirm = { proof -> onCompleteWithProof(target, proof) },
            onDismiss = { proofBooking = null }
        )
    }
}

@Composable
private fun CommunitiesScreen(
    te: Boolean,
    communities: List<CommunityEntity>,
    posts: List<CommunityPostEntity>,
    marketplaceState: AndroidMarketplaceState,
    onUpdateMarketplace: ((AndroidMarketplaceState) -> AndroidMarketplaceState) -> Unit,
    onBookTanker: () -> Unit,
    onToggleJoin: (CommunityEntity) -> Unit,
    onCreatePost: (CommunityPostEntity) -> Unit,
    onFlagPost: (CommunityPostEntity) -> Unit
) {
    var tankerCostText by remember { mutableStateOf("1100") }
    var homesText by remember { mutableStateOf("8") }
    var postTitle by remember { mutableStateOf("") }
    var postBody by remember { mutableStateOf("") }

    val tankerCost = tankerCostText.toIntOrNull()?.coerceAtLeast(100) ?: 1100
    val homes = homesText.toIntOrNull()?.coerceAtLeast(1) ?: 8
    val perHome = ceil(tankerCost.toDouble() / homes.toDouble()).toInt()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                Text(
                    text = if (te) "ఈ పరికరంలో సేవ్ చేయబడిన కమ్యూనిటీ పోస్ట్‌లు మరియు ఓట్లు ఇక్కడ కనిపిస్తాయి." else "Community posts and flags are stored privately on this device.",
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = if (te) "షేర్డ్ ట్యాంకర్ ఖర్చు కాలిక్యులేటర్" else "Shared Tanker Contribution Calculator",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = tankerCostText,
                            onValueChange = { tankerCostText = it.filter(Char::isDigit) },
                            label = { Text("Cost (₹)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )
                        OutlinedTextField(
                            value = homesText,
                            onValueChange = { homesText = it.filter(Char::isDigit) },
                            label = { Text("Homes") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )
                    }
                    Text(
                        text = "₹$perHome per household · ${((5000.0 / homes).roundToInt())} L share (5kL tanker)",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.secondary,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
        items(communities, key = { it.id }) { c ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(if (te) c.nameTe else c.nameEn, fontWeight = FontWeight.Bold)
                        Text(
                            "${c.type} · ${c.memberCount} members · ${c.recordSource}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    OutlinedButton(onClick = { onToggleJoin(c) }) {
                        Text(if (c.isJoined) "Joined" else "Join")
                    }
                }
            }
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("New Local Post", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(
                        value = postTitle,
                        onValueChange = { postTitle = it },
                        label = { Text("Title") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = postBody,
                        onValueChange = { postBody = it },
                        label = { Text("Details") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = {
                            if (postTitle.isBlank() || postBody.isBlank()) return@Button
                            onCreatePost(
                                CommunityPostEntity(
                                    id = "PST-${(1000..9999).random()}",
                                    communityId = communities.firstOrNull()?.id ?: "COM-01",
                                    authorName = "Vizag Resident",
                                    postType = "update",
                                    title = postTitle.trim(),
                                    body = postBody.trim(),
                                    targetLiters = 0,
                                    householdCount = 0,
                                    confirms = 0,
                                    helpfuls = 0,
                                    urgents = 0,
                                    flagged = false,
                                    moderationStatus = "visible",
                                    createdAt = utcNowIso(),
                                    recordSource = "user"
                                )
                            )
                            postTitle = ""
                            postBody = ""
                        }
                    ) { Text("Publish Locally") }
                }
            }
        }
        items(posts, key = { it.id }) { p ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "${p.postType.uppercase()} · ${p.authorName} · ${p.recordSource}${if (p.flagged) " · FLAGGED" else ""}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(p.title, fontWeight = FontWeight.Bold)
                    Text(p.body, style = MaterialTheme.typography.bodySmall)
                    TextButton(onClick = { onFlagPost(p) }) {
                        Text(if (p.flagged) "Clear Flag" else "Flag for Moderation")
                    }
                }
            }
        }
        item {
            SocietyWatchmanSection(
                te = te,
                sump = marketplaceState.sump,
                ledger = marketplaceState.ledger,
                onChangeSump = { next -> onUpdateMarketplace { prev -> prev.copy(sump = next) } },
                onAddLedgerEntry = { entry ->
                    onUpdateMarketplace { prev -> prev.copy(ledger = listOf(entry) + prev.ledger) }
                },
                onToggleBilled = { id ->
                    onUpdateMarketplace { prev ->
                        prev.copy(ledger = prev.ledger.map { if (it.id == id) it.copy(billed = !it.billed) else it })
                    }
                },
                onBookTanker = onBookTanker
            )
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun IntelAndMapListScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    qualityReports: List<WaterQualityEntity>,
    reports: List<WaterReportEntity>,
    content: List<ContentEntity>
) {
    var roofSqFt by remember { mutableStateOf(1200f) }
    val annualLiters = (roofSqFt * 0.092903f * 1050f * 0.8f).roundToInt()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = if (te) "వర్షపు నీటి సంరక్షణ కాలిక్యులేటర్" else "Rainwater Harvesting Calculator (Vizag)",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = "Roof: ${roofSqFt.roundToInt()} sq ft → ~$annualLiters L/year (1,050 mm ref)",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.secondary,
                        fontWeight = FontWeight.Bold
                    )
                    Slider(value = roofSqFt, onValueChange = { roofSqFt = it }, valueRange = 200f..5000f)
                }
            }
        }
        item { Text("Water Quality Records (Sample + User)", style = MaterialTheme.typography.titleMedium) }
        items(qualityReports, key = { it.id }) { q ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${q.sourceLabel} · ${q.recordSource}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                    Text("TDS: ${q.tdsPpm} ppm · pH: ${q.ph} · Cl: ${q.chlorineMgL} · Turb: ${q.turbidityNtu} NTU")
                    if (q.notes.isNotBlank()) Text(q.notes, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        item { Text("Vizag Coordinates List (Offline Map Fallback)", style = MaterialTheme.typography.titleMedium) }
        items(localities, key = { "map-${it.id}" }) { loc ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("${if (te) loc.nameTe else loc.nameEn} (${loc.waterStatus})", fontWeight = FontWeight.SemiBold)
                    Text(
                        "%.4f, %.4f · Reports: %d".format(loc.lat, loc.lng, reports.count { it.localityId == loc.id }),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
        item { Text("Conservation Tips & Guides", style = MaterialTheme.typography.titleMedium) }
        items(content.filter { it.published }, key = { it.id }) { item ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(if (te) item.titleTe else item.titleEn, fontWeight = FontWeight.Bold)
                    Text(if (te) item.bodyTe else item.bodyEn, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun MoreScreen(
    te: Boolean,
    prefs: AppPrefs,
    localities: List<LocalityEntity>,
    suppliers: List<SupplierEntity>,
    reports: List<WaterReportEntity>,
    bookings: List<BookingEntity>,
    notifications: List<NotificationEntity>,
    onToggleLargeText: (Boolean) -> Unit,
    onSelectRole: (String) -> Unit,
    onToggleLanguage: () -> Unit,
    onSelectThemeMode: (String) -> Unit,
    onCreateReport: (WaterReportEntity) -> Unit,
    onConfirmReport: (WaterReportEntity) -> Unit,
    onToggleSupplierOnline: (SupplierEntity) -> Unit,
    onUpdateBookingStatus: (BookingEntity, String) -> Unit,
    onUpdateLocalityStatus: (LocalityEntity, String) -> Unit,
    onMarkAllAlertsRead: () -> Unit,
    onResetDemo: () -> Unit
) {
    var landmark by remember { mutableStateOf("") }
    var desc by remember { mutableStateOf("") }
    var confirmReset by remember { mutableStateOf(false) }
    var showTerms by remember { mutableStateOf(false) }

    if (showTerms) {
        AlertDialog(
            onDismissRequest = { showTerms = false },
            title = {
                Text(
                    text = if (te) "నిబంధనలు & కాపీరైట్" else "Terms, Pricing & Copyright",
                    fontWeight = FontWeight.Bold
                )
            },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = if (te) {
                            "1. ధరలు డిమాండ్ ఆధారంగా మారవచ్చు"
                        } else {
                            "1. Prices May Vary on Demand"
                        },
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge
                    )
                    Text(
                        text = if (te) {
                            "ఈ యాప్‌లో చూపిన అన్ని ధరలు (₹15 హబ్ పికప్, బల్క్ 20L క్యాన్లు, ట్యాంకర్లు, GST అంచనాలు) సూచనాత్మకమైనవి. వాస్తవ ధరలు డిమాండ్, దూరం, డెలివరీ స్లాట్, సీజనల్ లభ్యత, ఇంధన ఖర్చు, GST మరియు పార్ట్‌నర్ రేట్ల ఆధారంగా మారవచ్చు."
                        } else {
                            "All prices displayed in AquaV (including ₹15 hub pickup base rate, bulk 20L cans, tankers, and GST estimates) are indicative. Actual prices may vary based on demand, distance, delivery slot, seasonal availability, fuel cost, applicable taxes/GST, and partner rates."
                        },
                        style = MaterialTheme.typography.bodySmall
                    )
                    Text(
                        text = if (te) "2. సేవా విధానం" else "2. Fulfillment Policy",
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge
                    )
                    Text(
                        text = if (te) {
                            "వ్యక్తిగత 20L RO క్యాన్లు హబ్ సెల్ఫ్-పికప్ మాత్రమే (వ్యక్తిగత హోమ్ డెలివరీ లేదు). పార్ట్‌నర్ డెలివరీ కంపెనీలు, ఐటీ పార్కులు, గేటెడ్ కమ్యూనిటీలు, హోటళ్లు, అపార్ట్‌మెంట్లు & బల్క్ ట్యాంకర్ ఆర్డర్లకు మాత్రమే."
                        } else {
                            "Individual 20L RO cans are Hub Self-Pickup only (no single-can home delivery). Partner delivery serves companies, IT parks, gated communities, hotels, apartments, events, and bulk tankers."
                        },
                        style = MaterialTheme.typography.bodySmall
                    )
                    Text(
                        text = if (te) "3. ప్రోటోటైప్ & ప్రైవసీ" else "3. Prototype Preview & Local Privacy",
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge
                    )
                    Text(
                        text = if (te) {
                            "ఇది లోకల్-ఫస్ట్ ప్రోటోటైప్ ప్రివ్యూ. మీ డేటా ఈ ఫోన్‌లోని Room & DataStore లోనే ఉంటుంది. ప్రివ్యూలో ఎటువంటి ఆన్‌లైన్ చెల్లింపులు జరగవు."
                        } else {
                            "This build is a local-first prototype preview. Your data stays privately on this device in Room & DataStore. No real online payments or live dispatch are processed."
                        },
                        style = MaterialTheme.typography.bodySmall
                    )
                    Text(
                        text = if (te) "4. మూడవ పక్ష డేటా & భద్రత" else "4. Weather, Water & Official Sources",
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge
                    )
                    Text(
                        text = if (te) {
                            "వాతావరణ అంచనాలు Open-Meteo ద్వారా అందించబడతాయి. తీవ్ర వాతావరణ హెచ్చరికలను ఎప్పుడూ IMD Mausam / AP SDMA వద్ద ధృవీకరించండి."
                        } else {
                            "Weather forecasts use Open-Meteo (model-based, not guaranteed rainfall). Map tiles use OpenStreetMap when enabled. Always verify official severe weather warnings directly with IMD Mausam / AP SDMA."
                        },
                        style = MaterialTheme.typography.bodySmall
                    )
                    Text(
                        text = "© 2026 AquaV. All rights reserved.",
                        fontWeight = FontWeight.Bold,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = { showTerms = false }) {
                    Text(if (te) "మూసివేయండి" else "Close")
                }
            }
        )
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Profile & Accessibility", style = MaterialTheme.typography.titleMedium)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Large Text (Older Users)")
                        Switch(checked = prefs.largeText, onCheckedChange = onToggleLargeText)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = onToggleLanguage) { Text(if (te) "Switch to EN" else "తెలుగులో") }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("light" to "Light", "dark" to "Dark", "system" to "System").forEach { (mode, label) ->
                            FilterChip(
                                selected = prefs.themeMode == mode,
                                onClick = { onSelectThemeMode(mode) },
                                label = { Text(label) }
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("resident", "supplier", "admin").forEach { role ->
                            FilterChip(
                                selected = prefs.activeRole == role,
                                onClick = { onSelectRole(role) },
                                label = { Text(role.replaceFirstChar(Char::uppercase)) }
                            )
                        }
                    }
                    if (!confirmReset) {
                        OutlinedButton(onClick = { confirmReset = true }) { Text(if (te) "స్థానిక డేటా రీసెట్" else "Reset Local Data") }
                    } else {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(onClick = { onResetDemo(); confirmReset = false }) { Text("Confirm Reset") }
                            TextButton(onClick = { confirmReset = false }) { Text("Cancel") }
                        }
                    }
                }
            }
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Report Leakage / Shortage", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(
                        value = landmark,
                        onValueChange = { landmark = it },
                        label = { Text("Landmark") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = desc,
                        onValueChange = { desc = it },
                        label = { Text("Description") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = {
                            if (landmark.isBlank()) return@Button
                            val loc = localities.find { it.id == prefs.activeLocalityId } ?: localities.firstOrNull()
                            onCreateReport(
                                WaterReportEntity(
                                    id = "RPT-${(1000..9999).random()}",
                                    localityId = loc?.id ?: "LOC-MDW",
                                    category = "leakage",
                                    severity = "high",
                                    landmark = landmark.trim(),
                                    description = desc.ifBlank { "Reported from this device." },
                                    estimatedLitersPerDay = 1500,
                                    lat = loc?.lat ?: 17.738,
                                    lng = loc?.lng ?: 83.318,
                                    status = "open",
                                    confirmations = 1,
                                    reporterName = "Local Resident",
                                    createdAt = utcNowIso(),
                                    recordSource = "user"
                                )
                            )
                            landmark = ""
                            desc = ""
                        }
                    ) { Text("Submit Local Report") }
                }
            }
        }
        item { Text("Suppliers (${suppliers.size})", style = MaterialTheme.typography.titleMedium) }
        items(suppliers, key = { it.id }) { s ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(s.businessName, fontWeight = FontWeight.Bold)
                        Text("${s.operatingHours} · ★ ${s.ratingAvg}", style = MaterialTheme.typography.bodySmall)
                        Spacer(Modifier.height(4.dp))
                        QualityTdsBadgeRow(supplierQualityFor(s.id, s.waterTypesCsv), te)
                    }
                    OutlinedButton(onClick = { onToggleSupplierOnline(s) }) {
                        Text(if (s.isOnline) "Online" else "Offline")
                    }
                }
            }
        }
        if (prefs.activeRole == "supplier" || prefs.activeRole == "admin") {
            item {
                Text(
                    if (prefs.activeRole == "admin") "Admin Console" else "Supplier Booking Queue",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.primary
                )
            }
            items(bookings.take(5), key = { "q-${it.id}" }) { b ->
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("${b.id} · ${b.status.uppercase()} · ₹${b.totalAmount}", fontWeight = FontWeight.SemiBold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            TextButton(onClick = { onUpdateBookingStatus(b, "accepted") }) { Text("Accept") }
                            TextButton(onClick = { onUpdateBookingStatus(b, "out_for_delivery") }) { Text("Dispatch") }
                            TextButton(onClick = { onUpdateBookingStatus(b, "completed") }) { Text("Complete") }
                        }
                    }
                }
            }
        }
        if (prefs.activeRole == "admin") {
            item {
                val firstLoc = localities.firstOrNull()
                if (firstLoc != null) {
                    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Locality Status: ${firstLoc.nameEn}", fontWeight = FontWeight.SemiBold)
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                listOf("adequate", "limited", "critical").forEach { st ->
                                    FilterChip(
                                        selected = firstLoc.waterStatus == st,
                                        onClick = { onUpdateLocalityStatus(firstLoc, st) },
                                        label = { Text(st) }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        item { Text("Recent Reports (${reports.size})", style = MaterialTheme.typography.titleMedium) }
        items(reports.take(6), key = { it.id }) { r ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text("${r.category.uppercase()}: ${r.landmark}", fontWeight = FontWeight.SemiBold)
                        Text("${r.severity} · ${r.status} · ${r.recordSource}", style = MaterialTheme.typography.bodySmall)
                    }
                    TextButton(onClick = { onConfirmReport(r) }) { Text("+1 (${r.confirmations})") }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Alerts (${notifications.count { !it.isRead }} unread)", style = MaterialTheme.typography.titleMedium)
                TextButton(onClick = onMarkAllAlertsRead) { Text("Mark all read") }
            }
        }
        items(notifications.take(5), key = { it.id }) { n ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(Modifier.padding(12.dp)) {
                    Text(if (te) n.titleTe else n.titleEn, fontWeight = FontWeight.SemiBold)
                    Text(if (te) n.bodyTe else n.bodyEn, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        item {
            Card(
                shape = RoundedCornerShape(20.dp),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = if (te) "నిబంధనలు & కాపీరైట్" else "Terms, Conditions & Copyright",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = if (te) {
                            "ధరలు డిమాండ్, దూరం, స్లాట్ & పార్ట్‌నర్ లభ్యత ఆధారంగా మారవచ్చు. వ్యక్తిగత 20L క్యాన్లు హబ్ పికప్ మాత్రమే."
                        } else {
                            "Prices may vary based on demand, distance, slot, GST, and partner availability. 20L RO cans are Hub Self-Pickup only."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "© 2026 AquaV. All rights reserved.",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary
                        )
                        TextButton(onClick = { showTerms = true }) {
                            Text(if (te) "వివరాలు" else "View Terms")
                        }
                    }
                }
            }
        }
        item {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Text(
                    text = if (te) {
                        "ప్రోటోటైప్ · లోకల్-ఫస్ట్ ప్రివ్యూ · డేటా ఈ ఫోన్‌లోనే ఉంటుంది · ప్రివ్యూలో నిజమైన చెల్లింపులు జరగవు."
                    } else {
                        "Prototype · Local-First Preview · Saved privately on this device · Sample data is not live telemetry or real payments."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(14.dp)
                )
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}
