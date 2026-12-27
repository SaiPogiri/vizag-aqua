package `in`.vizagaqua.app.data

import android.content.Context
import kotlinx.coroutines.flow.first
import org.json.JSONArray
import org.json.JSONObject

object SeedLoader {
    private const val SEED_ASSET_PATH = "data/vizag_seed_v2.json"

    suspend fun ensureSeeded(context: Context, dao: VizagAquaDao, prefsStore: PreferencesStore) {
        if (dao.countLocalities() == 0) {
            seedFromAssets(context, dao)
        }
        val prefs = prefsStore.prefsFlow.first()
        if (!prefs.v1Migrated) {
            migrateV1SharedPrefs(context, dao)
            prefsStore.markV1Migrated()
        }
    }

    suspend fun resetDemoData(context: Context, dao: VizagAquaDao) {
        dao.clearLocalities()
        dao.clearCommunities()
        dao.clearPosts()
        dao.clearReports()
        dao.clearSuppliers()
        dao.clearProducts()
        dao.clearBookings()
        dao.clearQualityReports()
        dao.clearNotifications()
        dao.clearContent()
        seedFromAssets(context, dao)
    }

    private suspend fun seedFromAssets(context: Context, dao: VizagAquaDao) {
        val raw = context.assets.open(SEED_ASSET_PATH).bufferedReader().use { it.readText() }
        val root = JSONObject(raw)

        val localities = root.optJSONArray("localities").toList { o ->
            LocalityEntity(
                id = o.optString("id"),
                nameEn = o.optString("nameEn"),
                nameTe = o.optString("nameTe", o.optString("nameEn")),
                zone = o.optString("zone"),
                wardNumber = o.optInt("wardNumber", 1),
                lat = o.optDouble("lat", 17.738),
                lng = o.optDouble("lng", 83.318),
                waterStatus = o.optString("waterStatus", "unknown"),
                demandLevel = o.optString("demandLevel", "normal"),
                dailySupplyHours = o.optDouble("dailySupplyHours", 0.0),
                notes = o.optString("notes"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertLocalities(localities)

        val communities = root.optJSONArray("communities").toList { o ->
            CommunityEntity(
                id = o.optString("id"),
                nameEn = o.optString("nameEn"),
                nameTe = o.optString("nameTe", o.optString("nameEn")),
                type = o.optString("type", "colony"),
                localityId = o.optString("localityId"),
                lat = o.optDouble("lat", 17.738),
                lng = o.optDouble("lng", 83.318),
                memberCount = o.optInt("memberCount", 0),
                sharedTankerGoalLiters = o.optInt("sharedTankerGoalLiters", 5000),
                description = o.optString("description"),
                isJoined = false,
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertCommunities(communities)

        val posts = root.optJSONArray("communityPosts").toList { o ->
            val rx = o.optJSONObject("reactions")
            CommunityPostEntity(
                id = o.optString("id"),
                communityId = o.optString("communityId"),
                authorName = o.optString("authorName"),
                postType = o.optString("postType", "update"),
                title = o.optString("title"),
                body = o.optString("body"),
                targetLiters = o.optInt("targetLiters", 0),
                householdCount = o.optInt("householdCount", 0),
                confirms = rx?.optInt("confirm", 0) ?: 0,
                helpfuls = rx?.optInt("helpful", 0) ?: 0,
                urgents = rx?.optInt("urgent", 0) ?: 0,
                flagged = o.optBoolean("flagged", false),
                moderationStatus = o.optString("moderationStatus", "visible"),
                createdAt = o.optString("createdAt"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertPosts(posts)

        val reports = root.optJSONArray("waterReports").toList { o ->
            WaterReportEntity(
                id = o.optString("id"),
                localityId = o.optString("localityId"),
                category = o.optString("category", "shortage"),
                severity = o.optString("severity", "medium"),
                landmark = o.optString("landmark"),
                description = o.optString("description"),
                estimatedLitersPerDay = o.optInt("estimatedLitersPerDay", 0),
                lat = o.optDouble("lat", 17.738),
                lng = o.optDouble("lng", 83.318),
                status = o.optString("status", "open"),
                confirmations = o.optInt("confirmations", 1),
                reporterName = o.optString("reporterName", "Sample Reporter"),
                createdAt = o.optString("createdAt"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertReports(reports)

        val suppliers = root.optJSONArray("waterSuppliers").toList { o ->
            SupplierEntity(
                id = o.optString("id"),
                businessName = o.optString("businessName"),
                ownerName = o.optString("ownerName"),
                phoneDisplay = o.optString("phoneDisplay"),
                serviceLocalityIdsCsv = o.optJSONArray("serviceLocalityIds").toCsv(),
                waterTypesCsv = o.optJSONArray("waterTypes").toCsv(),
                lat = o.optDouble("lat", 17.738),
                lng = o.optDouble("lng", 83.318),
                address = o.optString("address"),
                isOnline = o.optBoolean("isOnline", true),
                isVerifiedSample = o.optBoolean("isVerifiedSample", false),
                ratingAvg = o.optDouble("ratingAvg", 4.5),
                reviewCount = o.optInt("reviewCount", 0),
                operatingHours = o.optString("operatingHours"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertSuppliers(suppliers)

        val products = root.optJSONArray("waterProducts").toList { o ->
            ProductEntity(
                id = o.optString("id"),
                supplierId = o.optString("supplierId"),
                productType = o.optString("productType"),
                nameEn = o.optString("nameEn"),
                nameTe = o.optString("nameTe", o.optString("nameEn")),
                volumeLiters = o.optInt("volumeLiters", 20),
                pickupPrice = if (o.isNull("pickupPrice")) 0 else o.optInt("pickupPrice", 15),
                baseDeliveryPrice = o.optInt("baseDeliveryPrice", 20),
                maxDeliveryPrice = o.optInt("maxDeliveryPrice", 30),
                supportsPickup = o.optBoolean("supportsPickup", false),
                active = o.optBoolean("active", true),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertProducts(products)

        val itemByBooking = mutableMapOf<String, Pair<String, Int>>()
        root.optJSONArray("bookingItems")?.let { arr ->
            for (i in 0 until arr.length()) {
                val it = arr.getJSONObject(i)
                itemByBooking[it.optString("bookingId")] =
                    it.optString("productName", "Water Order") to it.optInt("qty", 1)
            }
        }

        val bookings = root.optJSONArray("bookings").toList { o ->
            val id = o.optString("id")
            val (prodName, qty) = itemByBooking[id] ?: ("20L RO Drinking Can" to 1)
            BookingEntity(
                id = id,
                supplierId = o.optString("supplierId"),
                localityId = o.optString("localityId"),
                productName = prodName,
                qty = qty,
                fulfillmentMode = o.optString("fulfillmentMode", "pickup"),
                slotLabel = o.optString("slotLabel"),
                address = o.optString("address"),
                returnedEmptyCan = o.optBoolean("returnedEmptyCan", true),
                totalAmount = o.optInt("totalAmount", 0),
                status = o.optString("status", "pending"),
                isDemoTransaction = o.optBoolean("isDemoTransaction", true),
                createdAt = o.optString("createdAt"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertBookings(bookings)

        val quality = root.optJSONArray("waterQualityReports").toList { o ->
            WaterQualityEntity(
                id = o.optString("id"),
                localityId = o.optString("localityId"),
                tdsPpm = o.optInt("tdsPpm", 100),
                ph = o.optDouble("ph", 7.2),
                chlorineMgL = o.optDouble("chlorineMgL", 0.2),
                turbidityNtu = o.optDouble("turbidityNtu", 0.4),
                sourceLabel = o.optString("sourceLabel"),
                notes = o.optString("notes"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertQualityReports(quality)

        val notifications = root.optJSONArray("notifications").toList { o ->
            NotificationEntity(
                id = o.optString("id"),
                category = o.optString("category", "system"),
                titleEn = o.optString("titleEn"),
                titleTe = o.optString("titleTe", o.optString("titleEn")),
                bodyEn = o.optString("bodyEn"),
                bodyTe = o.optString("bodyTe", o.optString("bodyEn")),
                isRead = o.optBoolean("isRead", false),
                createdAt = o.optString("createdAt"),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertNotifications(notifications)

        val content = root.optJSONArray("adminContent").toList { o ->
            ContentEntity(
                id = o.optString("id"),
                contentType = o.optString("contentType"),
                titleEn = o.optString("titleEn"),
                titleTe = o.optString("titleTe", o.optString("titleEn")),
                bodyEn = o.optString("bodyEn"),
                bodyTe = o.optString("bodyTe", o.optString("bodyEn")),
                category = o.optString("category"),
                published = o.optBoolean("published", true),
                recordSource = o.optString("recordSource", "sample")
            )
        }
        dao.insertContent(content)
    }

    private suspend fun migrateV1SharedPrefs(context: Context, dao: VizagAquaDao) {
        val sp = context.getSharedPreferences("vizag_aqua_cache", Context.MODE_PRIVATE)
        val rawOrders = sp.getString("orders", null) ?: return
        runCatching {
            val arr = JSONArray(rawOrders)
            val migrated = mutableListOf<BookingEntity>()
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                val id = o.optString("id", "BKG-MIG-$i")
                migrated.add(
                    BookingEntity(
                        id = id,
                        supplierId = "SUP-01",
                        localityId = "LOC-MDW",
                        productName = o.optString("item", "20L RO Drinking Can"),
                        qty = o.optInt("qty", 1),
                        fulfillmentMode = o.optString("mode", "pickup"),
                        slotLabel = o.optString("slot", "Migrated v1"),
                        address = o.optString("address", "Migrated from v1 cache"),
                        returnedEmptyCan = true,
                        totalAmount = o.optInt("total", 15),
                        status = "pending",
                        isDemoTransaction = true,
                        createdAt = "2026-12-26T00:00:00.000Z",
                        recordSource = "user"
                    )
                )
            }
            if (migrated.isNotEmpty()) {
                dao.insertBookings(migrated)
            }
        }
    }

    private fun <T> JSONArray?.toList(mapper: (JSONObject) -> T): List<T> {
        if (this == null) return emptyList()
        return buildList {
            for (i in 0 until length()) {
                add(mapper(getJSONObject(i)))
            }
        }
    }

    private fun JSONArray?.toCsv(): String {
        if (this == null) return ""
        return buildString {
            for (i in 0 until length()) {
                if (i > 0) append(',')
                append(optString(i))
            }
        }
    }
}
