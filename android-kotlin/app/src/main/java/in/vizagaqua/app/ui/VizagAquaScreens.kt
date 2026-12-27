package `in`.vizagaqua.app.ui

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BrightnessAuto
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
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
import `in`.vizagaqua.app.data.WaterQualityEntity
import `in`.vizagaqua.app.data.WaterReportEntity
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
    val te = prefs.language == "te"
    val activeLocality = localities.find { it.id == prefs.activeLocalityId } ?: localities.firstOrNull()
    val themeIcon = when (prefs.themeMode) {
        "system" -> Icons.Filled.BrightnessAuto
        else -> if (resolvedDark) Icons.Filled.LightMode else Icons.Filled.DarkMode
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.92f)
                ),
                title = {
                    Column {
                        Text(
                            text = if (te) "వైజాగ్ ఆక్వా" else "Vizag Aqua",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            text = if (te) "విశాఖపట్నం" else "Visakhapatnam",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                },
                actions = {
                    TextButton(onClick = onToggleLanguage) {
                        Text(if (te) "EN" else "తెలుగు", fontWeight = FontWeight.Bold)
                    }
                    IconButton(onClick = onCycleTheme) {
                        Icon(
                            imageVector = themeIcon,
                            contentDescription = "Cycle theme (Light, Dark, System)"
                        )
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.96f),
                tonalElevation = 0.dp
            ) {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Filled.Explore, contentDescription = null) },
                    label = { Text(if (te) "డిస్కవర్" else "Discover") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.Filled.WaterDrop, contentDescription = null) },
                    label = { Text(if (te) "బుక్" else "Book") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Filled.Groups, contentDescription = null) },
                    label = { Text(if (te) "కమ్యూనిటీ" else "Community") }
                )
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Filled.MenuBook, contentDescription = null) },
                    label = { Text(if (te) "నేర్చుకోండి" else "Learn") }
                )
                NavigationBarItem(
                    selected = selectedTab == 4,
                    onClick = { selectedTab = 4 },
                    icon = { Icon(Icons.Filled.Person, contentDescription = null) },
                    label = { Text(if (te) "మై ఆక్వా" else "My Aqua") }
                )
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            when (selectedTab) {
                0 -> HomeScreen(
                    te = te,
                    localities = localities,
                    activeLocality = activeLocality,
                    bookings = bookings,
                    reports = reports,
                    suppliers = suppliers,
                    onSelectLocality = onSelectLocality,
                    onNavigate = { selectedTab = it }
                )
                1 -> BookingScreen(
                    te = te,
                    localities = localities,
                    activeLocality = activeLocality,
                    products = products,
                    bookings = bookings,
                    onCreateBooking = onCreateBooking,
                    onCancelBooking = { onUpdateBookingStatus(it, "cancelled") }
                )
                2 -> CommunitiesScreen(
                    te = te,
                    communities = communities,
                    posts = posts,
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
                    var showIntel by remember { mutableStateOf(false) }
                    Column(modifier = Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            FilterChip(
                                selected = !showIntel,
                                onClick = { showIntel = false },
                                label = { Text(if (te) "సేవలు & ప్రొఫైల్" else "Services & Prefs") }
                            )
                            FilterChip(
                                selected = showIntel,
                                onClick = { showIntel = true },
                                label = { Text(if (te) "నీటి సమాచారం & మ్యాప్" else "Water Intel & Map") }
                            )
                        }
                        if (showIntel) {
                            IntelAndMapListScreen(
                                te = te,
                                localities = localities,
                                qualityReports = qualityReports,
                                reports = reports,
                                content = content
                            )
                        } else {
                            MoreScreen(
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
}

@Composable
private fun HomeScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    activeLocality: LocalityEntity?,
    bookings: List<BookingEntity>,
    reports: List<WaterReportEntity>,
    suppliers: List<SupplierEntity>,
    onSelectLocality: (String) -> Unit,
    onNavigate: (Int) -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(26.dp))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(DeepOceanNavy, OceanBlue, Color(0xFF0A9AB5))
                        )
                    )
                    .padding(20.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (te) "విశాఖపట్నం · స్మార్ట్ నీటి వేదిక" else "Visakhapatnam · Civic Aqua",
                        style = MaterialTheme.typography.labelSmall,
                        color = LightAqua
                    )
                    Text(
                        text = if (te) "విశాఖపట్నం కోసం స్వచ్ఛమైన తాగునీరు & నీటి సంరక్షణ." else "Clean water access & local resilience for Vizag.",
                        style = MaterialTheme.typography.headlineMedium,
                        color = Color.White
                    )
                    Text(
                        text = if (te) "RO హబ్ వద్ద ₹15 పికప్ · ₹20–₹30 హోమ్ డెలివరీ · ట్యాంకర్లు · ఆక్వా కమ్యూనిటీలు." else "₹15 RO hub self-pickup · ₹20–₹30 demand-priced delivery · tankers · Aqua Communities.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.88f)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = { onNavigate(1) },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = AquaCyan,
                                contentColor = DeepOceanNavy
                            ),
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Text(if (te) "నీరు బుక్ చేయండి" else "Book Water", fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = { onNavigate(3) },
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.45f)),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Text(if (te) "నేర్చుకోండి" else "Learn")
                        }
                    }
                }
            }
        }
        // Bento KPI Summary Row
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = "${suppliers.size}",
                            style = MaterialTheme.typography.titleLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (te) "సరఫరాదారులు" else "Suppliers",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = "${bookings.size}",
                            style = MaterialTheme.typography.titleLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (te) "బుకింగ్‌లు" else "Bookings",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = "${reports.size}",
                            style = MaterialTheme.typography.titleLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (te) "నివేదికలు" else "Reports",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
        if (activeLocality != null) {
            item {
                Card(
                    shape = RoundedCornerShape(24.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = if (te) "ప్రస్తుత ప్రాంతం · నమూనా డేటా" else "Active Locality · Sample Data",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (te) activeLocality.nameTe else activeLocality.nameEn,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = "Status: ${activeLocality.waterStatus.uppercase()} · Demand: ${activeLocality.demandLevel} · ${activeLocality.dailySupplyHours} hrs/day",
                            style = MaterialTheme.typography.bodySmall
                        )
                        Text(
                            text = "Suppliers nearby: ${suppliers.count { it.serviceLocalityIdsCsv.contains(activeLocality.id) }} · Reports: ${reports.count { it.localityId == activeLocality.id }}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
        item {
            Text(
                text = if (te) "ప్రాంతాన్ని ఎంచుకోండి" else "Select Vizag Locality",
                style = MaterialTheme.typography.labelMedium
            )
        }
        items(localities, key = { it.id }) { loc ->
            Card(
                colors = CardDefaults.cardColors(
                    containerColor = if (loc.id == activeLocality?.id)
                        MaterialTheme.colorScheme.surfaceVariant
                    else MaterialTheme.colorScheme.surface
                ),
                onClick = { onSelectLocality(loc.id) }
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(if (te) loc.nameTe else loc.nameEn, fontWeight = FontWeight.SemiBold)
                        Text(
                            "Ward ${loc.wardNumber} · ${loc.dailySupplyHours}h · ${loc.recordSource}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(
                        text = loc.waterStatus.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        color = when (loc.waterStatus) {
                            "critical" -> Color(0xFFB91C1C)
                            "limited" -> Color(0xFFB45309)
                            else -> Color(0xFF0F766E)
                        }
                    )
                }
            }
        }
        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
private fun BookingScreen(
    te: Boolean,
    localities: List<LocalityEntity>,
    activeLocality: LocalityEntity?,
    products: List<ProductEntity>,
    bookings: List<BookingEntity>,
    onCreateBooking: (BookingEntity) -> Unit,
    onCancelBooking: (BookingEntity) -> Unit
) {
    val activeProducts = products.filter { it.active }
    var selectedProduct by remember(activeProducts) { mutableStateOf(activeProducts.firstOrNull()) }
    var isPickup by remember { mutableStateOf(true) }
    var qty by remember { mutableIntStateOf(1) }
    var address by remember { mutableStateOf("") }
    var feedback by remember { mutableStateOf<String?>(null) }

    val unitPrice = remember(selectedProduct, isPickup) {
        val p = selectedProduct ?: return@remember 15
        if (isPickup && p.supportsPickup) p.pickupPrice else p.baseDeliveryPrice
    }
    val total = unitPrice * qty

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (te) "₹15 పికప్ / ₹20–30 డెలివరీ / ట్యాంకర్లు" else "₹15 Pickup / ₹20–30 Delivery / Tankers",
                        style = MaterialTheme.typography.titleMedium
                    )
                    activeProducts.forEach { prod ->
                        FilterChip(
                            selected = selectedProduct?.id == prod.id,
                            onClick = {
                                selectedProduct = prod
                                if (!prod.supportsPickup) isPickup = false
                            },
                            label = { Text(if (te) prod.nameTe else prod.nameEn) }
                        )
                    }
                    if (selectedProduct?.supportsPickup == true) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(
                                selected = isPickup,
                                onClick = { isPickup = true },
                                label = { Text("Pickup · ₹${selectedProduct?.pickupPrice ?: 15}") }
                            )
                            FilterChip(
                                selected = !isPickup,
                                onClick = { isPickup = false },
                                label = { Text("Delivery · ₹${selectedProduct?.baseDeliveryPrice ?: 20}–${selectedProduct?.maxDeliveryPrice ?: 30}") }
                            )
                        }
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        OutlinedButton(onClick = { if (qty > 1) qty-- }) { Text("−") }
                        Text("Qty: $qty", fontWeight = FontWeight.Bold)
                        OutlinedButton(onClick = { if (qty < 10) qty++ }) { Text("+") }
                        Spacer(Modifier.weight(1f))
                        Text("₹$total", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                    }
                    if (!isPickup) {
                        OutlinedTextField(
                            value = address,
                            onValueChange = { address = it },
                            label = { Text(if (te) "డెలివరీ చిరునామా" else "Delivery Address") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true
                        )
                    }
                    Button(
                        modifier = Modifier.fillMaxWidth(),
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
                                    fulfillmentMode = if (isPickup) "pickup" else "delivery",
                                    slotLabel = "Next Available Slot",
                                    address = if (isPickup) "RO Hub Self Pickup" else address.ifBlank { "Vizag Locality" },
                                    returnedEmptyCan = true,
                                    totalAmount = total,
                                    status = "pending",
                                    isDemoTransaction = true,
                                    createdAt = utcNowIso(),
                                    recordSource = "user"
                                )
                            )
                            feedback = "Demo booking $id saved locally in Room."
                            address = ""
                        }
                    ) {
                        Text(if (te) "డెమో బుకింగ్ చేయండి (₹$total)" else "Place Demo Booking (₹$total)")
                    }
                    feedback?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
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
                        "${b.address} · ${b.recordSource} · Demo",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    if (b.status == "pending") {
                        TextButton(onClick = { onCancelBooking(b) }) {
                            Text(if (te) "రద్దు చేయండి" else "Cancel Demo Booking")
                        }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
private fun CommunitiesScreen(
    te: Boolean,
    communities: List<CommunityEntity>,
    posts: List<CommunityPostEntity>,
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
                    text = if (te) "సింగిల్-డివైస్ లోకల్ డెమో: పోస్ట్‌లు ఈ ఫోన్‌లోనే సేవ్ అవుతాయి." else "Single-device local demo: community posts and flags are stored only in Room on this device.",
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
                                    authorName = "Vizag Resident (Demo)",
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
        item { Spacer(Modifier.height(12.dp)) }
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
        item { Spacer(Modifier.height(12.dp)) }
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
                        OutlinedButton(onClick = { confirmReset = true }) { Text("Reset Demo Data") }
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
                                    description = desc.ifBlank { "Local device report (demo)." },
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
                    if (prefs.activeRole == "admin") "Admin Demo Controls (Not Production Secure)" else "Supplier Booking Queue",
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
                            Text("Locality Status Demo: ${firstLoc.nameEn}", fontWeight = FontWeight.SemiBold)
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
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Text(
                    text = if (te) {
                        "లోకల్-ఫస్ట్ డెమో · డేటా ఈ ఫోన్‌లోని Room & DataStore లోనే ఉంటుంది · నమూనా డేటా నిజమైన చెల్లింపులు కాదు."
                    } else {
                        "Local-first demo · Saved only on this device in Room & DataStore · Sample data is not live telemetry or real payments."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(14.dp)
                )
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}
