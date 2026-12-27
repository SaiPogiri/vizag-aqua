package `in`.vizagaqua.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.*
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

private val BgBlack = Color(0xFF000000)
private val GlassCard = Color(0x14FFFFFF)
private val GlassBorder = Color(0x22FFFFFF)
private val CyanAccent = Color(0xFF22D3EE)
private val BlueAccent = Color(0xFF3B82F6)
private val GreenAccent = Color(0xFF10B981)
private val AmberAccent = Color(0xFFF59E0B)
private val RedAccent = Color(0xFFEF4444)
private val TextPrimary = Color(0xFFF5F9FF)
private val TextMuted = Color(0xFF93A4B8)

data class Product(
    val id: String,
    val emoji: String,
    val name: String,
    val meta: String,
    val basePrice: Int,
    val supportsPickup: Boolean
)

data class Area(
    val name: String,
    val demandBoost: Int
)

data class Order(
    val id: String,
    val productName: String,
    val mode: String,
    val qty: Int,
    val totalPrice: Int,
    val area: String,
    val address: String,
    val slot: String,
    val status: Int,
    val time: String
)

private val PRODUCTS = listOf(
    Product("can20", "\uD83E\uDED9", "20L RO Can", "₹15 pickup / ₹20–₹30 home", 20, true),
    Product("tanker3k", "\uD83D\uDE9A", "3,000L Tanker", "Home / Small Apt", 450, false),
    Product("tanker5k", "\uD83D\uDE9B", "5,000L Tanker", "Standard Apt", 700, false),
    Product("tanker10k", "\uD83D\uDCA7", "10,000L Tanker", "Bulk / Society", 1300, false)
)

private val AREAS = listOf(
    Area("Madhurawada", 2),
    Area("PM Palem", 1),
    Area("Yendada", 2),
    Area("Rushikonda", 1),
    Area("Kommadi", 4),
    Area("MVP Colony", 2)
)

private val SLOTS = listOf(
    "Off-Peak (12–4 PM)" to 0,
    "Evening (5–7 PM)" to 3,
    "Morning Rush (7–9 AM)" to 5,
    "Urgent / ASAP" to 6
)

private val DELIVERY_STEPS = listOf("Pending", "Accepted", "On the Way", "Delivered")
private val PICKUP_STEPS = listOf("Booked", "Ready", "Counter", "Picked Up")

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(background = BgBlack, primary = CyanAccent)) {
                VizagAquaApp()
            }
        }
    }
}

private fun loadOrders(ctx: Context): List<Order> {
    val prefs = ctx.getSharedPreferences("vizag_aqua_cache", Context.MODE_PRIVATE)
    val raw = prefs.getString("orders", "[]") ?: "[]"
    return try {
        val arr = JSONArray(raw)
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            Order(
                id = o.getString("id"),
                productName = o.getString("productName"),
                mode = o.getString("mode"),
                qty = o.getInt("qty"),
                totalPrice = o.getInt("totalPrice"),
                area = o.getString("area"),
                address = o.getString("address"),
                slot = o.getString("slot"),
                status = o.getInt("status"),
                time = o.getString("time")
            )
        }
    } catch (_: Exception) {
        emptyList()
    }
}

private fun saveOrders(ctx: Context, list: List<Order>) {
    val arr = JSONArray()
    list.take(50).forEach { o ->
        arr.put(
            JSONObject().apply {
                put("id", o.id)
                put("productName", o.productName)
                put("mode", o.mode)
                put("qty", o.qty)
                put("totalPrice", o.totalPrice)
                put("area", o.area)
                put("address", o.address)
                put("slot", o.slot)
                put("status", o.status)
                put("time", o.time)
            }
        )
    }
    ctx.getSharedPreferences("vizag_aqua_cache", Context.MODE_PRIVATE)
        .edit()
        .putString("orders", arr.toString())
        .apply()
}

@Composable
fun VizagAquaApp() {
    val ctx = LocalContext.current
    var appMode by remember { mutableStateOf("customer") }
    var orders by remember { mutableStateOf(loadOrders(ctx)) }
    var vendorOnline by remember { mutableStateOf(true) }

    var selectedProduct by remember { mutableStateOf(PRODUCTS.first()) }
    var fulfillMode by remember { mutableStateOf("pickup") }
    var selectedArea by remember { mutableStateOf(AREAS.first()) }
    var selectedSlotIndex by remember { mutableIntStateOf(0) }
    var qty by remember { mutableIntStateOf(1) }
    var address by remember { mutableStateOf("") }
    var returnEmptyCan by remember { mutableStateOf(true) }

    val effectiveMode = if (selectedProduct.supportsPickup) fulfillMode else "delivery"
    val slot = SLOTS[selectedSlotIndex]
    val unitPrice = when {
        selectedProduct.id == "can20" && effectiveMode == "pickup" -> 15
        selectedProduct.id == "can20" -> {
            val rebate = if (returnEmptyCan) 1 else 0
            min(30, max(20, 20 + selectedArea.demandBoost + slot.second - rebate))
        }
        else -> selectedProduct.basePrice + (selectedArea.demandBoost * 25)
    }
    val totalPrice = unitPrice * qty

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xFF061A21), BgBlack, Color(0xFF061224))
                )
            )
            .safeDrawingPadding()
    ) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                // Header matching the original dark-glass web UI
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = GlassCard,
                    border = BorderStroke(1.dp, GlassBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Brush.linearGradient(listOf(CyanAccent, BlueAccent))),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("\uD83D\uDCA7", fontSize = 18.sp)
                            }
                            Spacer(Modifier.width(10.dp))
                            Column {
                                Text("Vizag Aqua", color = TextPrimary, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                Text("Madhurawada & Nearby", color = TextMuted, fontSize = 11.sp)
                            }
                        }

                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(Color(0x14FFFFFF))
                                .padding(3.dp)
                        ) {
                            ModePill("Customer", appMode == "customer") { appMode = "customer" }
                            ModePill("Vendor", appMode == "vendor") { appMode = "vendor" }
                        }
                    }
                }
            }

            if (appMode == "customer") {
                item {
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = GlassCard,
                        border = BorderStroke(1.dp, GlassBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Text("1. CHOOSE WATER SUPPLY", color = TextMuted, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)

                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                PRODUCTS.chunked(2).forEach { row ->
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        row.forEach { p ->
                                            val active = p.id == selectedProduct.id
                                            Surface(
                                                shape = RoundedCornerShape(16.dp),
                                                color = if (active) Color(0x2822D3EE) else Color(0x0AFFFFFF),
                                                border = BorderStroke(1.dp, if (active) CyanAccent else GlassBorder),
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clickable { selectedProduct = p }
                                            ) {
                                                Column(modifier = Modifier.padding(12.dp)) {
                                                    Text(p.emoji, fontSize = 20.sp)
                                                    Spacer(Modifier.height(4.dp))
                                                    Text(p.name, color = TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                                    Text(p.meta, color = TextMuted, fontSize = 10.sp)
                                                    Spacer(Modifier.height(4.dp))
                                                    Text(
                                                        if (p.id == "can20") "₹15 – ₹30" else "₹${p.basePrice}",
                                                        color = CyanAccent,
                                                        fontWeight = FontWeight.Bold,
                                                        fontSize = 14.sp
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }

                            if (selectedProduct.supportsPickup) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(50))
                                        .background(Color(0x12FFFFFF))
                                        .padding(3.dp)
                                ) {
                                    ModePill(
                                        "Go There • ₹15",
                                        effectiveMode == "pickup",
                                        Modifier.weight(1f)
                                    ) { fulfillMode = "pickup" }
                                    ModePill(
                                        "Home • ₹20–₹30",
                                        effectiveMode == "delivery",
                                        Modifier.weight(1f)
                                    ) { fulfillMode = "delivery" }
                                }
                            }

                            // Area chips
                            Text("Area in Vizag", color = TextMuted, fontSize = 11.sp)
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                                AREAS.take(3).forEach { a ->
                                    SmallChip(a.name, selectedArea.name == a.name, Modifier.weight(1f)) { selectedArea = a }
                                }
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                                AREAS.drop(3).forEach { a ->
                                    SmallChip(a.name, selectedArea.name == a.name, Modifier.weight(1f)) { selectedArea = a }
                                }
                            }

                            if (effectiveMode == "delivery") {
                                OutlinedTextField(
                                    value = address,
                                    onValueChange = { address = it },
                                    label = { Text("Flat / Apartment / Landmark", color = TextMuted) },
                                    singleLine = true,
                                    modifier = Modifier.fillMaxWidth(),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedTextColor = TextPrimary,
                                        unfocusedTextColor = TextPrimary,
                                        focusedBorderColor = CyanAccent,
                                        unfocusedBorderColor = GlassBorder
                                    )
                                )
                            }

                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("Slot", color = TextMuted, fontSize = 11.sp)
                                    Spacer(Modifier.height(4.dp))
                                    SmallChip(slot.first, true, Modifier.fillMaxWidth()) {
                                        selectedSlotIndex = (selectedSlotIndex + 1) % SLOTS.size
                                    }
                                }
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text("Qty", color = TextMuted, fontSize = 11.sp)
                                    Spacer(Modifier.height(4.dp))
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        QtyBtn("−") { qty = max(1, qty - 1) }
                                        Text("$qty", color = TextPrimary, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp))
                                        QtyBtn("+") { qty = min(20, qty + 1) }
                                    }
                                }
                            }

                            if (selectedProduct.id == "can20" && effectiveMode == "delivery") {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Checkbox(
                                        checked = returnEmptyCan,
                                        onCheckedChange = { returnEmptyCan = it },
                                        colors = CheckboxDefaults.colors(checkedColor = GreenAccent)
                                    )
                                    Text("Return empty can (−₹1)", color = TextMuted, fontSize = 12.sp)
                                }
                            }

                            Button(
                                onClick = {
                                    val time = SimpleDateFormat("hh:mm a", Locale.getDefault()).format(Date())
                                    val newOrder = Order(
                                        id = "VA-${Random.nextInt(1000, 9999)}",
                                        productName = selectedProduct.name,
                                        mode = effectiveMode,
                                        qty = qty,
                                        totalPrice = totalPrice,
                                        area = selectedArea.name,
                                        address = if (effectiveMode == "pickup") "RO Hub Counter" else address.ifBlank { "Main Road, Gate 1" },
                                        slot = slot.first,
                                        status = 0,
                                        time = time
                                    )
                                    orders = listOf(newOrder) + orders
                                    saveOrders(ctx, orders)
                                    address = ""
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(50.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = CyanAccent, contentColor = Color(0xFF001018))
                            ) {
                                Text("Book Now • ₹$totalPrice", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            }
                        }
                    }
                }

                item {
                    Text("LIVE ORDERS", color = TextMuted, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp))
                }

                if (orders.isEmpty()) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = GlassCard,
                            border = BorderStroke(1.dp, GlassBorder),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                "No active bookings yet. Book above and track live here.",
                                color = TextMuted,
                                fontSize = 13.sp,
                                modifier = Modifier.padding(18.dp)
                            )
                        }
                    }
                } else {
                    items(orders, key = { it.id }) { o ->
                        OrderCardCustomer(o)
                    }
                }
            } else {
                item {
                    val completed = orders.filter { it.status == 3 }
                    Surface(
                        shape = RoundedCornerShape(22.dp),
                        color = GlassCard,
                        border = BorderStroke(1.dp, GlassBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text("DRIVER / SUPPLIER HUB", color = TextMuted, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                                    Text("Sri Sai Water Supply", color = TextPrimary, fontSize = 17.sp, fontWeight = FontWeight.Bold)
                                }
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = Color(0x14FFFFFF),
                                    border = BorderStroke(1.dp, GlassBorder),
                                    modifier = Modifier.clickable { vendorOnline = !vendorOnline }
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(8.dp)
                                                .clip(CircleShape)
                                                .background(if (vendorOnline) GreenAccent else RedAccent)
                                        )
                                        Spacer(Modifier.width(6.dp))
                                        Text(if (vendorOnline) "Online" else "Offline", color = TextPrimary, fontSize = 12.sp)
                                    }
                                }
                            }

                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                StatBox("Deliveries", "${completed.size}", TextPrimary, Modifier.weight(1f))
                                StatBox("Earnings", "₹${completed.sumOf { it.totalPrice }}", CyanAccent, Modifier.weight(1f))
                            }
                        }
                    }
                }

                items(orders, key = { "v-${it.id}" }) { o ->
                    OrderCardVendor(
                        order = o,
                        onUpdate = { nextStatus ->
                            orders = orders.map { if (it.id == o.id) it.copy(status = nextStatus) else it }
                            saveOrders(ctx, orders)
                        },
                        onReject = {
                            orders = orders.filterNot { it.id == o.id }
                            saveOrders(ctx, orders)
                        },
                        onOpenMap = {
                            val url = "https://www.openstreetmap.org/search?query=${Uri.encode("${o.address} ${o.area} Visakhapatnam")}"
                            ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                        }
                    )
                }
            }

            item {
                Text(
                    "Stored locally on device (SharedPreferences cache • no server needed)",
                    color = TextMuted,
                    fontSize = 11.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp)
                )
            }
        }
    }
}

@Composable
private fun ModePill(text: String, active: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(if (active) Color(0x4522D3EE) else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 7.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (active) Color.White else TextMuted,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1
        )
    }
}

@Composable
private fun SmallChip(text: String, active: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = if (active) Color(0x2822D3EE) else Color(0x0DFFFFFF),
        border = BorderStroke(1.dp, if (active) CyanAccent else GlassBorder),
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Box(modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp), contentAlignment = Alignment.Center) {
            Text(text, color = if (active) TextPrimary else TextMuted, fontSize = 11.sp, maxLines = 1)
        }
    }
}

@Composable
private fun QtyBtn(label: String, onClick: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = Color(0x1CFFFFFF),
        border = BorderStroke(1.dp, GlassBorder),
        modifier = Modifier
            .size(34.dp)
            .clickable(onClick = onClick)
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(label, color = TextPrimary, fontSize = 18.sp)
        }
    }
}

@Composable
private fun StatBox(label: String, value: String, valueColor: Color, modifier: Modifier = Modifier) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color(0x0AFFFFFF),
        border = BorderStroke(1.dp, GlassBorder),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(label, color = TextMuted, fontSize = 11.sp)
            Text(value, color = valueColor, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun OrderCardCustomer(o: Order) {
    val steps = if (o.mode == "pickup") PICKUP_STEPS else DELIVERY_STEPS
    val statusColor = when (o.status) {
        0 -> AmberAccent
        1 -> CyanAccent
        2 -> BlueAccent
        else -> GreenAccent
    }
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = GlassCard,
        border = BorderStroke(1.dp, GlassBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("${o.qty}× ${o.productName}", color = TextPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("${o.area} • ${o.slot}", color = TextMuted, fontSize = 11.sp)
                    Text("${o.id} • ${o.time} • ₹${o.totalPrice}", color = TextMuted, fontSize = 11.sp)
                }
                Text(steps[o.status], color = statusColor, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                steps.forEachIndexed { idx, label ->
                    Column(modifier = Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(4.dp)
                                .clip(RoundedCornerShape(50))
                                .background(if (idx <= o.status) CyanAccent else Color(0x22FFFFFF))
                        )
                        Spacer(Modifier.height(3.dp))
                        Text(label, fontSize = 9.sp, color = if (idx <= o.status) TextPrimary else TextMuted, maxLines = 1)
                    }
                }
            }
        }
    }
}

@Composable
private fun OrderCardVendor(
    order: Order,
    onUpdate: (Int) -> Unit,
    onReject: () -> Unit,
    onOpenMap: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = GlassCard,
        border = BorderStroke(1.dp, GlassBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("${order.qty}× ${order.productName} • ₹${order.totalPrice}", color = TextPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text("${order.address}, ${order.area}", color = TextMuted, fontSize = 12.sp)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                when (order.status) {
                    0 -> {
                        Button(onClick = { onUpdate(1) }, colors = ButtonDefaults.buttonColors(containerColor = GreenAccent, contentColor = Color.Black)) {
                            Text("Accept", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(onClick = onReject) {
                            Text("Reject", color = RedAccent, fontSize = 12.sp)
                        }
                    }
                    1 -> Button(onClick = { onUpdate(2) }, colors = ButtonDefaults.buttonColors(containerColor = CyanAccent, contentColor = Color.Black)) {
                        Text(if (order.mode == "pickup") "Ready" else "Start Delivery", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                    2 -> Button(onClick = { onUpdate(3) }, colors = ButtonDefaults.buttonColors(containerColor = GreenAccent, contentColor = Color.Black)) {
                        Text("Delivered", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
                OutlinedButton(onClick = onOpenMap) {
                    Text("Map", color = TextPrimary, fontSize = 12.sp)
                }
            }
        }
    }
}
