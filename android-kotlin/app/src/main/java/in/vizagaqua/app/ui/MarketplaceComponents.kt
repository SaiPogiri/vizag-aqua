package `in`.vizagaqua.app.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import `in`.vizagaqua.app.data.CustomerSubscriptionModel
import `in`.vizagaqua.app.data.DeliveryProofModel
import `in`.vizagaqua.app.data.QualityProfile
import `in`.vizagaqua.app.data.SubscriptionPlanModel
import `in`.vizagaqua.app.data.SumpStateModel
import `in`.vizagaqua.app.data.SupplierEntity
import `in`.vizagaqua.app.data.TankerLedgerModel
import `in`.vizagaqua.app.data.VIZAG_WARD_LIST
import `in`.vizagaqua.app.data.WardPulseModel
import `in`.vizagaqua.app.data.deterministicOtpForBooking
import `in`.vizagaqua.app.data.dropsPerMonthFor
import `in`.vizagaqua.app.data.qualityLabel
import kotlin.math.ceil
import kotlin.math.roundToInt

private fun relativeMinutesAgo(tsMs: Long): String {
    val mins = ((System.currentTimeMillis() - tsMs) / 60000L).coerceAtLeast(1L)
    return if (mins < 60L) "${mins}m ago" else "${mins / 60L}h ago"
}

@Composable
fun QualityTdsBadgeRow(
    profile: QualityProfile,
    te: Boolean
) {
    val sourceColor = when (profile.sourceType) {
        "ro_purified" -> AuroraCyan
        "mineral" -> StatusEmerald
        "municipal_godavari" -> AuroraIndigo
        else -> StatusAmber
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .background(sourceColor.copy(alpha = 0.14f))
                .border(1.dp, sourceColor.copy(alpha = 0.35f), RoundedCornerShape(50))
                .padding(horizontal = 10.dp, vertical = 4.dp)
        ) {
            Text(
                text = qualityLabel(profile.sourceType, te),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = sourceColor
            )
        }
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.85f))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(50))
                .padding(horizontal = 10.dp, vertical = 4.dp)
        ) {
            Text(
                text = "TDS ${profile.tdsPpm} ppm",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
        val verColor = if (profile.verifiedLab) StatusEmerald else MaterialTheme.colorScheme.onSurfaceVariant
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .background(verColor.copy(alpha = 0.12f))
                .border(1.dp, verColor.copy(alpha = 0.32f), RoundedCornerShape(50))
                .padding(horizontal = 10.dp, vertical = 4.dp)
        ) {
            Text(
                text = if (profile.verifiedLab) (if (te) "ల్యాబ్ ధృవీకృతం" else "Verified Lab")
                else (if (te) "స్వీయ నివేదిక" else "Self-Reported"),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = verColor
            )
        }
    }
}

@Composable
fun WardPulseAndGvmcSection(
    te: Boolean,
    reports: List<WardPulseModel>,
    onSubmitReport: (String, String, String) -> Unit
) {
    val ctx = LocalContext.current
    var selectedKey by remember { mutableStateOf(VIZAG_WARD_LIST.first().first) }
    var justLogged by remember { mutableStateOf<String?>(null) }
    val selected = VIZAG_WARD_LIST.find { it.first == selectedKey } ?: VIZAG_WARD_LIST.first()

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        // Crowd-Sourced Ward Status Quick-Report Bar
        Card(
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.72f),
                contentColor = MaterialTheme.colorScheme.onSurface
            )
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = if (te) "వార్డు నీటి స్థితి (ప్రజల నివేదిక)" else "Crowd-Sourced Ward Status",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    VIZAG_WARD_LIST.forEach { (key, en, teName) ->
                        val latest = reports.firstOrNull { it.localityKey == key }
                        val dotColor = when (latest?.status) {
                            "water_came" -> StatusEmerald
                            "dry_tap" -> StatusCoral
                            "low_pressure" -> StatusAmber
                            else -> MaterialTheme.colorScheme.onSurfaceVariant
                        }
                        val active = key == selectedKey
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(
                                    if (active) MaterialTheme.colorScheme.onSurface
                                    else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f)
                                )
                                .clickable { selectedKey = key }
                                .padding(horizontal = 12.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Box(Modifier.size(7.dp).clip(CircleShape).background(dotColor))
                            Text(
                                text = if (te) teName else en,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = if (active) MaterialTheme.colorScheme.surface else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf(
                        Triple("water_came", if (te) "నీరు వచ్చింది" else "Water Came", StatusEmerald),
                        Triple("low_pressure", if (te) "తక్కువ ఒత్తిడి" else "Low Pressure", StatusAmber),
                        Triple("dry_tap", if (te) "నీరు రాలేదు" else "Dry Tap", StatusCoral)
                    ).forEach { (st, lbl, col) ->
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(16.dp))
                                .background(col.copy(alpha = 0.14f))
                                .border(1.dp, col.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                                .clickable {
                                    onSubmitReport(selected.first, selected.second, st)
                                    justLogged = "${selected.second}: $lbl"
                                }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = lbl,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = col,
                                maxLines = 1
                            )
                        }
                    }
                }
                justLogged?.let {
                    Text(
                        text = "Logged $it",
                        style = MaterialTheme.typography.labelSmall,
                        color = StatusEmerald
                    )
                }
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    reports.take(4).forEach { r ->
                        Column(
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f))
                                .padding(horizontal = 10.dp, vertical = 7.dp)
                        ) {
                            Text(r.localityName, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
                            Text(
                                "${r.status.replace('_', ' ')} · ${relativeMinutesAgo(r.createdAtMs)}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }

        // GVMC Civic Fallback Card (1800 425 0009)
        Card(
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.dp, AuroraCyan.copy(alpha = 0.35f)),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.72f),
                contentColor = MaterialTheme.colorScheme.onSurface
            )
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = if (te) "GVMC పౌర సహాయ కేంద్రం" else "GVMC Civic Fallback · Dial-a-Tanker",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = AuroraCyan
                )
                Text(
                    text = "1800 425 0009",
                    style = MaterialTheme.typography.headlineMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = if (te) "అధికారిక టోల్-ఫ్రీ నంబర్. ప్రస్తుత మునిసిపల్ ట్యాంకర్ ధరలను GVMC వద్ద నిర్ధారించుకోండి."
                    else "Official toll-free reference for Visakhapatnam. Confirm current subsidized civic tanker rates directly with GVMC.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            runCatching { ctx.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:18004250009"))) }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = ObsidianCanvas),
                        shape = RoundedCornerShape(50),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (te) "కాల్ చేయండి" else "Call GVMC", fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.gvmc.gov.in/"))) }
                        },
                        shape = RoundedCornerShape(50),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (te) "ఫిర్యాదు" else "Complaint")
                    }
                }
            }
        }
    }
}

@Composable
fun DeliveryProofDialog(
    bookingId: String,
    address: String,
    existing: DeliveryProofModel?,
    onConfirm: (DeliveryProofModel) -> Unit,
    onDismiss: () -> Unit
) {
    val expectedOtp = existing?.otpCode ?: deterministicOtpForBooking(bookingId)
    var entered by remember { mutableStateOf(if (existing?.verified == true) expectedOtp else "") }
    var note by remember { mutableStateOf(existing?.note ?: "") }
    var err by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Gate OTP Delivery Proof · $bookingId") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(address, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(AuroraCyan.copy(alpha = 0.12f))
                        .border(1.dp, AuroraCyan.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
                        .padding(12.dp)
                ) {
                    Text(
                        text = "Buyer Gate PIN: $expectedOtp",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = AuroraCyan
                    )
                }
                OutlinedTextField(
                    value = entered,
                    onValueChange = { entered = it.filter(Char::isDigit).take(4) },
                    label = { Text("Enter 4-digit OTP / PIN") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = note,
                    onValueChange = { note = it },
                    label = { Text("Watchman / Gate Note (Optional)") },
                    modifier = Modifier.fillMaxWidth()
                )
                err?.let {
                    Text(it, style = MaterialTheme.typography.bodySmall, color = StatusCoral)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (entered != expectedOtp) {
                        err = "PIN mismatch. Expected $expectedOtp."
                    } else {
                        onConfirm(DeliveryProofModel(bookingId, expectedOtp, true, note.trim()))
                        onDismiss()
                    }
                }
            ) {
                Text("Confirm Delivered")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Close") }
        }
    )
}

@Composable
fun SubscriptionsTabSection(
    te: Boolean,
    suppliers: List<SupplierEntity>,
    plans: List<SubscriptionPlanModel>,
    subscriptions: List<CustomerSubscriptionModel>,
    onPublishPlan: (SubscriptionPlanModel) -> Unit,
    onCreateSubscription: (CustomerSubscriptionModel) -> Unit,
    onUpdateSubscription: (String, (CustomerSubscriptionModel) -> CustomerSubscriptionModel) -> Unit,
    onCancelSubscription: (String) -> Unit
) {
    var buyerFilter by remember { mutableStateOf("all") }
    var waterFilter by remember { mutableStateOf("all") }
    var showPublish by remember { mutableStateOf(false) }
    var selectedPlan by remember { mutableStateOf<SubscriptionPlanModel?>(null) }

    // Publish form state
    var pubTitle by remember { mutableStateOf("") }
    var pubWaterType by remember { mutableStateOf("cans") }
    var pubPrice by remember { mutableStateOf("25") }
    var pubTds by remember { mutableStateOf("72") }
    var pubGst by remember { mutableStateOf(true) }

    val filtered = plans.filter { p ->
        (buyerFilter == "all" || p.buyerTypesCsv.contains(buyerFilter)) &&
            (waterFilter == "all" || p.waterType == waterFilter)
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = if (te) "సబ్‌స్క్రిప్షన్ మార్కెట్" else "Subscriptions Marketplace",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.onSurface
            )
            OutlinedButton(
                onClick = { showPublish = !showPublish },
                shape = RoundedCornerShape(50)
            ) {
                Text(if (showPublish) "Close" else "+ Publish Plan", style = MaterialTheme.typography.labelSmall)
            }
        }

        if (showPublish) {
            Card(
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(1.dp, AuroraCyan.copy(alpha = 0.35f)),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Publish Recurring Plan (All Suppliers)", fontWeight = FontWeight.Bold)
                    OutlinedTextField(
                        value = pubTitle,
                        onValueChange = { pubTitle = it },
                        label = { Text("Plan Title") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("cans", "cases", "tankers").forEach { wt ->
                            FilterChip(
                                selected = pubWaterType == wt,
                                onClick = { pubWaterType = wt },
                                label = { Text(wt.uppercase(), style = MaterialTheme.typography.labelSmall) }
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = pubPrice,
                            onValueChange = { pubPrice = it.filter(Char::isDigit) },
                            label = { Text("Price (₹)") },
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = pubTds,
                            onValueChange = { pubTds = it.filter(Char::isDigit) },
                            label = { Text("TDS ppm") },
                            modifier = Modifier.weight(1f)
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text("GST Invoice Available", style = MaterialTheme.typography.bodySmall)
                        Switch(checked = pubGst, onCheckedChange = { pubGst = it })
                    }
                    Button(
                        modifier = Modifier.fillMaxWidth(),
                        onClick = {
                            val sup = suppliers.firstOrNull()
                            if (pubTitle.isNotBlank()) {
                                val unit = when (pubWaterType) {
                                    "cases" -> "Case (12×1L)"
                                    "tankers" -> "5,000L Tanker"
                                    else -> "20L Can"
                                }
                                onPublishPlan(
                                    SubscriptionPlanModel(
                                        id = "PLAN-${System.currentTimeMillis()}",
                                        supplierId = sup?.id ?: "SUP-01",
                                        supplierName = sup?.businessName ?: "Local Partner",
                                        title = pubTitle.trim(),
                                        buyerTypesCsv = "home,business",
                                        waterType = pubWaterType,
                                        unitLabel = unit,
                                        pricePerUnit = (pubPrice.toIntOrNull() ?: 25).coerceAtLeast(1),
                                        minVolume = 1,
                                        deliveryDays = "Mon–Sat",
                                        timeSlot = "7:30–10:30 AM",
                                        zones = "Madhurawada, Rushikonda",
                                        sourceType = "ro_purified",
                                        tdsPpm = pubTds.toIntOrNull() ?: 75,
                                        verifiedLab = false,
                                        gstAvailable = pubGst
                                    )
                                )
                                pubTitle = ""
                                showPublish = false
                            }
                        }
                    ) {
                        Text("Publish to Marketplace")
                    }
                }
            }
        }

        // Filter bar
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            listOf("all" to "All Buyers", "home" to "Home", "business" to "B2B").forEach { (id, lbl) ->
                FilterChip(selected = buyerFilter == id, onClick = { buyerFilter = id }, label = { Text(lbl, style = MaterialTheme.typography.labelSmall) })
            }
            listOf("all" to "All Types", "cans" to "Cans", "cases" to "Cases", "tankers" to "Tankers").forEach { (id, lbl) ->
                FilterChip(selected = waterFilter == id, onClick = { waterFilter = id }, label = { Text(lbl, style = MaterialTheme.typography.labelSmall) })
            }
        }

        filtered.forEach { plan ->
            Card(
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(plan.supplierName, style = MaterialTheme.typography.labelSmall, color = AuroraCyan, fontWeight = FontWeight.Bold)
                            Text(plan.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        }
                        Text("₹${plan.pricePerUnit}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurface)
                    }
                    QualityTdsBadgeRow(QualityProfile(plan.sourceType, plan.tdsPpm, "2026-12", plan.verifiedLab), te)
                    Text(
                        "${plan.unitLabel} · Min ${plan.minVolume} · ${plan.deliveryDays} (${plan.timeSlot})${if (plan.gstAvailable) " · GST" else ""}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(50),
                        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = ObsidianCanvas),
                        onClick = { selectedPlan = plan }
                    ) {
                        Text("Schedule & Subscribe", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // My Active Subscriptions
        Text(
            text = "My Subscriptions (${subscriptions.size})",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface
        )
        subscriptions.forEach { sub ->
            val pending = (sub.issuedContainers - sub.returnedContainers).coerceAtLeast(0)
            val deposit = pending * sub.depositPerContainer
            val drops = if (sub.paused) 0 else dropsPerMonthFor(sub.scheduleType, sub.customDays)
            val moSub = drops * sub.qtyPerDrop * sub.pricePerUnit
            val moTotal = if (sub.gstEnabled) (moSub * 1.18).roundToInt() else moSub
            Card(
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(1.dp, if (sub.paused) StatusAmber.copy(alpha = 0.4f) else StatusEmerald.copy(alpha = 0.35f)),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${sub.id} · ${if (sub.paused) "PAUSED" else "ACTIVE"}", style = MaterialTheme.typography.labelSmall, color = if (sub.paused) StatusAmber else StatusEmerald, fontWeight = FontWeight.Bold)
                        Text("₹$moTotal / mo", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = AuroraCyan)
                    }
                    Text(sub.planTitle, fontWeight = FontWeight.Bold)
                    Text("${sub.orgName} · ${sub.qtyPerDrop}× ${sub.unitLabel} · ${sub.scheduleType.replace('_', ' ')}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (sub.waterType != "tankers") {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("Deposits: $pending pending (₹$deposit)", style = MaterialTheme.typography.bodySmall)
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedButton(onClick = { onUpdateSubscription(sub.id) { it.copy(issuedContainers = it.issuedContainers + 1) } }) { Text("+Out", style = MaterialTheme.typography.labelSmall) }
                                OutlinedButton(onClick = { onUpdateSubscription(sub.id) { it.copy(returnedContainers = (it.returnedContainers + 1).coerceAtMost(it.issuedContainers)) } }) { Text("+Ret", style = MaterialTheme.typography.labelSmall) }
                            }
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            modifier = Modifier.weight(1f),
                            onClick = { onUpdateSubscription(sub.id) { it.copy(paused = !it.paused) } }
                        ) {
                            Text(if (sub.paused) "Resume" else "Pause / Skip")
                        }
                        TextButton(onClick = { onCancelSubscription(sub.id) }) {
                            Text("Cancel", color = StatusCoral)
                        }
                    }
                }
            }
        }
    }

    selectedPlan?.let { plan ->
        var sched by remember { mutableStateOf("custom") }
        var qtyText by remember { mutableStateOf(plan.minVolume.coerceAtLeast(1).toString()) }
        var orgText by remember { mutableStateOf("") }
        var gst by remember { mutableStateOf(plan.gstAvailable) }
        AlertDialog(
            onDismissRequest = { selectedPlan = null },
            title = { Text("Subscribe · ${plan.title}") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = orgText, onValueChange = { orgText = it }, label = { Text("Home / Company Name") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = qtyText, onValueChange = { qtyText = it.filter(Char::isDigit) }, label = { Text("Qty per drop (${plan.unitLabel})") }, modifier = Modifier.fillMaxWidth())
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("daily", "alternate", "custom", "monthly_contract").forEach { s ->
                            FilterChip(selected = sched == s, onClick = { sched = s }, label = { Text(s.replace('_', ' '), style = MaterialTheme.typography.labelSmall) })
                        }
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        Text("GST Invoice (18% est.)", style = MaterialTheme.typography.bodySmall)
                        Switch(checked = gst, onCheckedChange = { gst = it })
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val qty = (qtyText.toIntOrNull() ?: plan.minVolume).coerceAtLeast(1)
                    onCreateSubscription(
                        CustomerSubscriptionModel(
                            id = "SUB-${(1000..9999).random()}",
                            planId = plan.id,
                            supplierName = plan.supplierName,
                            planTitle = plan.title,
                            buyerType = if (plan.buyerTypesCsv.contains("home")) "home" else "business",
                            orgName = orgText.trim().ifBlank { "Local Account" },
                            waterType = plan.waterType,
                            unitLabel = plan.unitLabel,
                            pricePerUnit = plan.pricePerUnit,
                            qtyPerDrop = qty,
                            scheduleType = sched,
                            customDays = "Mon,Wed,Fri",
                            gstEnabled = gst,
                            paused = false,
                            skippedDates = "",
                            issuedContainers = if (plan.waterType == "tankers") 0 else qty,
                            returnedContainers = 0,
                            depositPerContainer = if (plan.waterType == "cans") 150 else if (plan.waterType == "cases") 40 else 0
                        )
                    )
                    selectedPlan = null
                }) { Text("Start Plan") }
            },
            dismissButton = { TextButton(onClick = { selectedPlan = null }) { Text("Close") } }
        )
    }
}

@Composable
fun SocietyWatchmanSection(
    te: Boolean,
    sump: SumpStateModel,
    ledger: List<TankerLedgerModel>,
    onChangeSump: (SumpStateModel) -> Unit,
    onAddLedgerEntry: (TankerLedgerModel) -> Unit,
    onToggleBilled: (String) -> Unit,
    onBookTanker: () -> Unit
) {
    val ctx = LocalContext.current
    var showAdd by remember { mutableStateOf(false) }
    var vendorText by remember { mutableStateOf("Kailasa Tanker Fleet") }
    var amountText by remember { mutableStateOf("1950") }
    var splitLoad by remember { mutableIntStateOf(5000) }
    var splitHouses by remember { mutableIntStateOf(3) }

    val litersLeft = (sump.levelPct / 100f * sump.capacityLiters).roundToInt()
    val daysLeft = if (sump.dailyUsageLiters > 0) "%.1f".format(litersLeft.toFloat() / sump.dailyUsageLiters) else "—"
    val lowAlert = sump.levelPct < 25
    val billedTotal = ledger.filter { it.billed }.sumOf { it.amount }
    val unbilledTotal = ledger.filter { !it.billed }.sumOf { it.amount }
    val splitTotal = if (splitLoad == 5000) 1050 else 1950
    val splitEach = ceil(splitTotal.toDouble() / splitHouses).toInt()

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = if (te) "అపార్ట్‌మెంట్ & వాచ్‌మెన్ మోడ్" else "Society & Watchman Mode",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = MaterialTheme.colorScheme.onSurface
        )

        // Sump / Tank Level Estimator
        Card(
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.dp, if (lowAlert) StatusCoral.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outlineVariant),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Sump Level: ${sump.levelPct}%", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold)
                    Text("$daysLeft days left", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = if (lowAlert) StatusCoral else StatusEmerald)
                }
                Text("$litersLeft L remaining of ${sump.capacityLiters} L (${sump.dailyUsageLiters} L/day)", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Slider(
                    value = sump.levelPct.toFloat(),
                    onValueChange = { onChangeSump(sump.copy(levelPct = it.roundToInt())) },
                    valueRange = 0f..100f
                )
                if (lowAlert) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(StatusCoral.copy(alpha = 0.14f))
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Below 25% — Book Tanker!", style = MaterialTheme.typography.labelMedium, color = StatusCoral, fontWeight = FontWeight.Bold)
                        Button(
                            onClick = onBookTanker,
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = ObsidianCanvas),
                            shape = RoundedCornerShape(50)
                        ) { Text("Book", fontWeight = FontWeight.Bold) }
                    }
                }
            }
        }

        // Group / Split Tanker (2-3 Neighbors)
        Card(
            shape = RoundedCornerShape(22.dp),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Group / Split Tanker (2–3 Neighbors)", fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(5000, 10000).forEach { sz ->
                        FilterChip(selected = splitLoad == sz, onClick = { splitLoad = sz }, label = { Text("${sz / 1000}k L") })
                    }
                    Spacer(Modifier.width(4.dp))
                    listOf(2, 3).forEach { n ->
                        FilterChip(selected = splitHouses == n, onClick = { splitHouses = n }, label = { Text("$n Houses") })
                    }
                }
                Text("₹$splitEach / house · ~${splitLoad / splitHouses} L each (Total ₹$splitTotal)", fontWeight = FontWeight.Bold, color = AuroraCyan)
            }
        }

        // Monthly Tanker Ledger + CSV Export
        Card(
            shape = RoundedCornerShape(22.dp),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column {
                        Text("Monthly Tanker Ledger (${ledger.size})", fontWeight = FontWeight.Bold)
                        Text("Billed ₹$billedTotal · Unbilled ₹$unbilledTotal", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        TextButton(onClick = { showAdd = !showAdd }) { Text("+Trip") }
                        TextButton(onClick = {
                            val csv = buildString {
                                appendLine("ID,Date,Vendor,CapacityL,AmountINR,Billed,OTP")
                                ledger.forEach {
                                    appendLine("${it.id},${it.date},\"${it.vendorName}\",${it.capacityLiters},${it.amount},${if (it.billed) "Billed" else "Unbilled"},${if (it.otpVerified) "Yes" else "No"}")
                                }
                            }
                            runCatching {
                                val send = Intent(Intent.ACTION_SEND).apply {
                                    type = "text/csv"
                                    putExtra(Intent.EXTRA_SUBJECT, "AquaV Tanker Ledger CSV")
                                    putExtra(Intent.EXTRA_TEXT, csv)
                                }
                                ctx.startActivity(Intent.createChooser(send, "Export Ledger CSV"))
                            }
                        }) { Text("CSV") }
                    }
                }
                if (showAdd) {
                    OutlinedTextField(value = vendorText, onValueChange = { vendorText = it }, label = { Text("Vendor") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = amountText, onValueChange = { amountText = it.filter(Char::isDigit) }, label = { Text("Amount (₹)") }, modifier = Modifier.fillMaxWidth())
                    Button(onClick = {
                        onAddLedgerEntry(
                            TankerLedgerModel("LED-${(300..999).random()}", "2026-12-27", vendorText.ifBlank { "Local Tanker" }, 10000, amountText.toIntOrNull() ?: 1950, false, true, 0)
                        )
                        showAdd = false
                    }, modifier = Modifier.fillMaxWidth()) { Text("Save Trip") }
                }
                ledger.forEach { row ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(row.vendorName, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                            Text("${row.date} · ${row.capacityLiters} L · ₹${row.amount}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background((if (row.billed) StatusEmerald else StatusAmber).copy(alpha = 0.16f))
                                .clickable { onToggleBilled(row.id) }
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = if (row.billed) "Billed" else "Unbilled",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = if (row.billed) StatusEmerald else StatusAmber
                            )
                        }
                    }
                }
            }
        }
    }
}
