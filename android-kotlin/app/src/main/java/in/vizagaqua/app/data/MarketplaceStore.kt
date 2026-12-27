package `in`.vizagaqua.app.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs

data class QualityProfile(
    val sourceType: String, // ro_purified | mineral | municipal_godavari | borewell_non_potable
    val tdsPpm: Int,
    val lastTestedDate: String,
    val verifiedLab: Boolean
)

data class SubscriptionPlanModel(
    val id: String,
    val supplierId: String,
    val supplierName: String,
    val title: String,
    val buyerTypesCsv: String, // "home,business"
    val waterType: String, // cans | cases | tankers
    val unitLabel: String,
    val pricePerUnit: Int,
    val minVolume: Int,
    val deliveryDays: String,
    val timeSlot: String,
    val zones: String,
    val sourceType: String,
    val tdsPpm: Int,
    val verifiedLab: Boolean,
    val gstAvailable: Boolean
)

data class CustomerSubscriptionModel(
    val id: String,
    val planId: String,
    val supplierName: String,
    val planTitle: String,
    val buyerType: String,
    val orgName: String,
    val waterType: String,
    val unitLabel: String,
    val pricePerUnit: Int,
    val qtyPerDrop: Int,
    val scheduleType: String, // daily | alternate | custom | monthly_contract
    val customDays: String,
    val gstEnabled: Boolean,
    val paused: Boolean,
    val skippedDates: String,
    val issuedContainers: Int,
    val returnedContainers: Int,
    val depositPerContainer: Int
)

data class DeliveryProofModel(
    val bookingId: String,
    val otpCode: String,
    val verified: Boolean,
    val note: String
)

data class SumpStateModel(
    val levelPct: Int = 22,
    val capacityLiters: Int = 20000,
    val dailyUsageLiters: Int = 4200
)

data class TankerLedgerModel(
    val id: String,
    val date: String,
    val vendorName: String,
    val capacityLiters: Int,
    val amount: Int,
    val billed: Boolean,
    val otpVerified: Boolean,
    val splitNeighbors: Int = 0
)

data class WardPulseModel(
    val id: String,
    val localityKey: String,
    val localityName: String,
    val status: String, // water_came | low_pressure | dry_tap
    val createdAtMs: Long
)

data class AndroidMarketplaceState(
    val plans: List<SubscriptionPlanModel>,
    val subscriptions: List<CustomerSubscriptionModel>,
    val proofs: Map<String, DeliveryProofModel>,
    val sump: SumpStateModel,
    val ledger: List<TankerLedgerModel>,
    val wardReports: List<WardPulseModel>
)

val VIZAG_WARD_LIST = listOf(
    Triple("madhurawada", "Madhurawada", "మధురవాడ"),
    Triple("pm_palem", "PM Palem", "పిఎం పాలెం"),
    Triple("rushikonda", "Rushikonda", "రుషికొండ"),
    Triple("yendada", "Yendada", "యెండడ"),
    Triple("mvp_colony", "MVP Colony", "ఎంవీపీ కాలనీ"),
    Triple("gajuwaka", "Gajuwaka", "గాజువాక"),
    Triple("kommadi", "Kommadi", "కొమ్మాది"),
    Triple("seethammadhara", "Seethammadhara", "సీతమ్మధార")
)

fun supplierQualityFor(supplierId: String, waterTypesCsv: String = ""): QualityProfile = when (supplierId) {
    "SUP-01" -> QualityProfile("ro_purified", 68, "2026-12-22", true)
    "SUP-02" -> QualityProfile("municipal_godavari", 142, "2026-12-20", true)
    "SUP-03" -> QualityProfile("mineral", 95, "2026-12-24", true)
    "SUP-04" -> QualityProfile("borewell_non_potable", 680, "2026-12-18", false)
    else -> {
        val bore = waterTypesCsv.contains("borewell") && !waterTypesCsv.contains("ro_drinking")
        QualityProfile(if (bore) "borewell_non_potable" else "ro_purified", if (bore) 610 else 78, "2026-12-21", false)
    }
}

fun qualityLabel(sourceType: String, te: Boolean): String = when (sourceType) {
    "ro_purified" -> if (te) "RO శుద్ధీకరణ" else "RO Purified"
    "mineral" -> if (te) "మినరల్ వాటర్" else "Mineral"
    "municipal_godavari" -> if (te) "మునిసిపల్ / గోదావరి" else "Municipal / Godavari"
    else -> if (te) "బోరువెల్ (తాగరాదు)" else "Borewell (Non-Potable)"
}

fun deterministicOtpForBooking(bookingId: String): String {
    var hash = 0
    for (ch in bookingId) {
        hash = (hash * 31 + ch.code) % 9000
    }
    return (1000 + abs(hash)).toString()
}

fun dropsPerMonthFor(scheduleType: String, customDays: String): Int = when (scheduleType) {
    "daily" -> 30
    "alternate" -> 15
    "monthly_contract" -> 26
    else -> (customDays.split(",").count { it.isNotBlank() }.coerceAtLeast(1) * 4)
}

object MarketplaceStore {
    private const val PREF_NAME = "aquav_marketplace_v1"
    private const val KEY_STATE = "state_json"

    fun defaultState(): AndroidMarketplaceState {
        val now = System.currentTimeMillis()
        return AndroidMarketplaceState(
            plans = listOf(
                SubscriptionPlanModel("PLAN-RO-HOME", "SUP-01", "Bay Breeze RO Plant", "20L RO Drinking Can Pass", "home,business", "cans", "20L Can", 15, 1, "Daily", "7–10 AM", "Madhurawada, Rushikonda, MVP", "ro_purified", 68, true, true),
                SubscriptionPlanModel("PLAN-CORP-CANS", "SUP-03", "Rushikonda Pure Springs", "IT Park & Office 20L Mineral Cans", "business", "cans", "20L Can", 28, 15, "Mon/Tue/Wed/Thu/Fri", "8:30–11:30 AM", "Madhurawada, Rushikonda, Yendada", "mineral", 95, true, true),
                SubscriptionPlanModel("PLAN-CASES-1L", "SUP-03", "Rushikonda Pure Springs", "1L Bottled Cases (12×1L)", "business", "cases", "Case (12×1L)", 155, 10, "Mon/Wed/Fri", "10 AM–1 PM", "MVP, Rushikonda, Beach Rd", "mineral", 92, true, true),
                SubscriptionPlanModel("PLAN-CASES-500", "SUP-01", "Bay Breeze RO Plant", "500ml Event Cases (24×500ml)", "home,business", "cases", "Case (24×500ml)", 145, 5, "Mon–Sat", "11 AM–4 PM", "All Vizag Zones", "ro_purified", 72, true, true),
                SubscriptionPlanModel("PLAN-TANKER-5K", "SUP-02", "Kailasa Tanker Fleet", "5,000L Godavari Tanker", "home,business", "tankers", "5,000L Tanker", 1050, 1, "Daily", "6–9 AM", "Madhurawada, Gajuwaka, MVP", "municipal_godavari", 142, true, true),
                SubscriptionPlanModel("PLAN-TANKER-20K", "SUP-04", "Steel City Bulk Tankers", "20,000L Utility Tanker", "business", "tankers", "20,000L Tanker", 3200, 1, "Mon/Wed/Fri/Sun", "5:30–8:30 AM", "Madhurawada, Gajuwaka, Yendada", "borewell_non_potable", 680, false, true)
            ),
            subscriptions = listOf(
                CustomerSubscriptionModel(
                    id = "SUB-1001",
                    planId = "PLAN-CORP-CANS",
                    supplierName = "Rushikonda Pure Springs",
                    planTitle = "IT Park & Office 20L Mineral Cans",
                    buyerType = "business",
                    orgName = "Coastal Bay Tech Suites",
                    waterType = "cans",
                    unitLabel = "20L Can",
                    pricePerUnit = 28,
                    qtyPerDrop = 20,
                    scheduleType = "custom",
                    customDays = "Mon,Wed,Fri",
                    gstEnabled = true,
                    paused = false,
                    skippedDates = "",
                    issuedContainers = 24,
                    returnedContainers = 20,
                    depositPerContainer = 150
                )
            ),
            proofs = emptyMap(),
            sump = SumpStateModel(levelPct = 22, capacityLiters = 20000, dailyUsageLiters = 4200),
            ledger = listOf(
                TankerLedgerModel("LED-201", "2026-12-06", "Kailasa Tanker Fleet", 10000, 1950, true, true, 0),
                TankerLedgerModel("LED-202", "2026-12-14", "Kailasa Tanker Fleet", 5000, 1050, true, true, 3),
                TankerLedgerModel("LED-203", "2026-12-23", "Steel City Bulk Tankers", 10000, 1750, false, false, 0)
            ),
            wardReports = listOf(
                WardPulseModel("WP-1", "madhurawada", "Madhurawada", "low_pressure", now - 24 * 60000L),
                WardPulseModel("WP-2", "mvp_colony", "MVP Colony", "water_came", now - 42 * 60000L),
                WardPulseModel("WP-3", "gajuwaka", "Gajuwaka", "dry_tap", now - 68 * 60000L),
                WardPulseModel("WP-4", "rushikonda", "Rushikonda", "water_came", now - 95 * 60000L)
            )
        )
    }

    fun load(context: Context): AndroidMarketplaceState {
        val raw = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString(KEY_STATE, null)
            ?: return defaultState()
        return runCatching {
            val root = JSONObject(raw)
            val def = defaultState()
            val plansArr = root.optJSONArray("plans")
            val plans = if (plansArr != null && plansArr.length() > 0) {
                (0 until plansArr.length()).map { i ->
                    val o = plansArr.getJSONObject(i)
                    SubscriptionPlanModel(
                        o.getString("id"), o.getString("supplierId"), o.getString("supplierName"),
                        o.getString("title"), o.getString("buyerTypesCsv"), o.getString("waterType"),
                        o.getString("unitLabel"), o.getInt("pricePerUnit"), o.getInt("minVolume"),
                        o.getString("deliveryDays"), o.getString("timeSlot"), o.getString("zones"),
                        o.getString("sourceType"), o.getInt("tdsPpm"), o.getBoolean("verifiedLab"),
                        o.getBoolean("gstAvailable")
                    )
                }
            } else def.plans

            val subsArr = root.optJSONArray("subscriptions")
            val subs = if (subsArr != null) {
                (0 until subsArr.length()).map { i ->
                    val o = subsArr.getJSONObject(i)
                    CustomerSubscriptionModel(
                        o.getString("id"), o.getString("planId"), o.getString("supplierName"),
                        o.getString("planTitle"), o.getString("buyerType"), o.getString("orgName"),
                        o.getString("waterType"), o.getString("unitLabel"), o.getInt("pricePerUnit"),
                        o.getInt("qtyPerDrop"), o.getString("scheduleType"), o.getString("customDays"),
                        o.getBoolean("gstEnabled"), o.getBoolean("paused"), o.optString("skippedDates", ""),
                        o.getInt("issuedContainers"), o.getInt("returnedContainers"), o.getInt("depositPerContainer")
                    )
                }
            } else def.subscriptions

            val proofsObj = root.optJSONObject("proofs")
            val proofs = mutableMapOf<String, DeliveryProofModel>()
            if (proofsObj != null) {
                proofsObj.keys().forEach { k ->
                    val o = proofsObj.getJSONObject(k)
                    proofs[k] = DeliveryProofModel(k, o.getString("otpCode"), o.getBoolean("verified"), o.optString("note", ""))
                }
            }

            val sumpObj = root.optJSONObject("sump")
            val sump = if (sumpObj != null) {
                SumpStateModel(sumpObj.getInt("levelPct"), sumpObj.getInt("capacityLiters"), sumpObj.getInt("dailyUsageLiters"))
            } else def.sump

            val ledArr = root.optJSONArray("ledger")
            val ledger = if (ledArr != null) {
                (0 until ledArr.length()).map { i ->
                    val o = ledArr.getJSONObject(i)
                    TankerLedgerModel(
                        o.getString("id"), o.getString("date"), o.getString("vendorName"),
                        o.getInt("capacityLiters"), o.getInt("amount"), o.getBoolean("billed"),
                        o.getBoolean("otpVerified"), o.optInt("splitNeighbors", 0)
                    )
                }
            } else def.ledger

            val wardArr = root.optJSONArray("wardReports")
            val wards = if (wardArr != null && wardArr.length() > 0) {
                (0 until wardArr.length()).map { i ->
                    val o = wardArr.getJSONObject(i)
                    WardPulseModel(o.getString("id"), o.getString("localityKey"), o.getString("localityName"), o.getString("status"), o.getLong("createdAtMs"))
                }
            } else def.wardReports

            AndroidMarketplaceState(plans, subs, proofs, sump, ledger, wards)
        }.getOrElse { defaultState() }
    }

    fun save(context: Context, state: AndroidMarketplaceState) {
        val root = JSONObject()
        val plansArr = JSONArray()
        state.plans.forEach { p ->
            plansArr.put(JSONObject().apply {
                put("id", p.id); put("supplierId", p.supplierId); put("supplierName", p.supplierName)
                put("title", p.title); put("buyerTypesCsv", p.buyerTypesCsv); put("waterType", p.waterType)
                put("unitLabel", p.unitLabel); put("pricePerUnit", p.pricePerUnit); put("minVolume", p.minVolume)
                put("deliveryDays", p.deliveryDays); put("timeSlot", p.timeSlot); put("zones", p.zones)
                put("sourceType", p.sourceType); put("tdsPpm", p.tdsPpm); put("verifiedLab", p.verifiedLab)
                put("gstAvailable", p.gstAvailable)
            })
        }
        root.put("plans", plansArr)

        val subsArr = JSONArray()
        state.subscriptions.forEach { s ->
            subsArr.put(JSONObject().apply {
                put("id", s.id); put("planId", s.planId); put("supplierName", s.supplierName)
                put("planTitle", s.planTitle); put("buyerType", s.buyerType); put("orgName", s.orgName)
                put("waterType", s.waterType); put("unitLabel", s.unitLabel); put("pricePerUnit", s.pricePerUnit)
                put("qtyPerDrop", s.qtyPerDrop); put("scheduleType", s.scheduleType); put("customDays", s.customDays)
                put("gstEnabled", s.gstEnabled); put("paused", s.paused); put("skippedDates", s.skippedDates)
                put("issuedContainers", s.issuedContainers); put("returnedContainers", s.returnedContainers)
                put("depositPerContainer", s.depositPerContainer)
            })
        }
        root.put("subscriptions", subsArr)

        val proofsObj = JSONObject()
        state.proofs.forEach { (k, v) ->
            proofsObj.put(k, JSONObject().apply {
                put("otpCode", v.otpCode); put("verified", v.verified); put("note", v.note)
            })
        }
        root.put("proofs", proofsObj)

        root.put("sump", JSONObject().apply {
            put("levelPct", state.sump.levelPct)
            put("capacityLiters", state.sump.capacityLiters)
            put("dailyUsageLiters", state.sump.dailyUsageLiters)
        })

        val ledArr = JSONArray()
        state.ledger.forEach { l ->
            ledArr.put(JSONObject().apply {
                put("id", l.id); put("date", l.date); put("vendorName", l.vendorName)
                put("capacityLiters", l.capacityLiters); put("amount", l.amount); put("billed", l.billed)
                put("otpVerified", l.otpVerified); put("splitNeighbors", l.splitNeighbors)
            })
        }
        root.put("ledger", ledArr)

        val wardArr = JSONArray()
        state.wardReports.take(24).forEach { w ->
            wardArr.put(JSONObject().apply {
                put("id", w.id); put("localityKey", w.localityKey); put("localityName", w.localityName)
                put("status", w.status); put("createdAtMs", w.createdAtMs)
            })
        }
        root.put("wardReports", wardArr)

        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString(KEY_STATE, root.toString()).apply()
    }
}
