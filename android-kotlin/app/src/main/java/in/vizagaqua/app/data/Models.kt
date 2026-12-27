package `in`.vizagaqua.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "localities")
data class LocalityEntity(
    @PrimaryKey val id: String,
    val nameEn: String,
    val nameTe: String,
    val zone: String,
    val wardNumber: Int,
    val lat: Double,
    val lng: Double,
    val waterStatus: String,
    val demandLevel: String,
    val dailySupplyHours: Double,
    val notes: String,
    val recordSource: String
)

@Entity(tableName = "communities")
data class CommunityEntity(
    @PrimaryKey val id: String,
    val nameEn: String,
    val nameTe: String,
    val type: String,
    val localityId: String,
    val lat: Double,
    val lng: Double,
    val memberCount: Int,
    val sharedTankerGoalLiters: Int,
    val description: String,
    val isJoined: Boolean,
    val recordSource: String
)

@Entity(tableName = "community_posts")
data class CommunityPostEntity(
    @PrimaryKey val id: String,
    val communityId: String,
    val authorName: String,
    val postType: String,
    val title: String,
    val body: String,
    val targetLiters: Int,
    val householdCount: Int,
    val confirms: Int,
    val helpfuls: Int,
    val urgents: Int,
    val flagged: Boolean,
    val moderationStatus: String,
    val createdAt: String,
    val recordSource: String
)

@Entity(tableName = "water_reports")
data class WaterReportEntity(
    @PrimaryKey val id: String,
    val localityId: String,
    val category: String,
    val severity: String,
    val landmark: String,
    val description: String,
    val estimatedLitersPerDay: Int,
    val lat: Double,
    val lng: Double,
    val status: String,
    val confirmations: Int,
    val reporterName: String,
    val createdAt: String,
    val recordSource: String
)

@Entity(tableName = "water_suppliers")
data class SupplierEntity(
    @PrimaryKey val id: String,
    val businessName: String,
    val ownerName: String,
    val phoneDisplay: String,
    val serviceLocalityIdsCsv: String,
    val waterTypesCsv: String,
    val lat: Double,
    val lng: Double,
    val address: String,
    val isOnline: Boolean,
    val isVerifiedSample: Boolean,
    val ratingAvg: Double,
    val reviewCount: Int,
    val operatingHours: String,
    val recordSource: String
)

@Entity(tableName = "water_products")
data class ProductEntity(
    @PrimaryKey val id: String,
    val supplierId: String,
    val productType: String,
    val nameEn: String,
    val nameTe: String,
    val volumeLiters: Int,
    val pickupPrice: Int,
    val baseDeliveryPrice: Int,
    val maxDeliveryPrice: Int,
    val supportsPickup: Boolean,
    val active: Boolean,
    val recordSource: String
)

@Entity(tableName = "bookings")
data class BookingEntity(
    @PrimaryKey val id: String,
    val supplierId: String,
    val localityId: String,
    val productName: String,
    val qty: Int,
    val fulfillmentMode: String,
    val slotLabel: String,
    val address: String,
    val returnedEmptyCan: Boolean,
    val totalAmount: Int,
    val status: String,
    val isDemoTransaction: Boolean,
    val createdAt: String,
    val recordSource: String
)

@Entity(tableName = "water_quality_reports")
data class WaterQualityEntity(
    @PrimaryKey val id: String,
    val localityId: String,
    val tdsPpm: Int,
    val ph: Double,
    val chlorineMgL: Double,
    val turbidityNtu: Double,
    val sourceLabel: String,
    val notes: String,
    val recordSource: String
)

@Entity(tableName = "notifications")
data class NotificationEntity(
    @PrimaryKey val id: String,
    val category: String,
    val titleEn: String,
    val titleTe: String,
    val bodyEn: String,
    val bodyTe: String,
    val isRead: Boolean,
    val createdAt: String,
    val recordSource: String
)

@Entity(tableName = "admin_content")
data class ContentEntity(
    @PrimaryKey val id: String,
    val contentType: String,
    val titleEn: String,
    val titleTe: String,
    val bodyEn: String,
    val bodyTe: String,
    val category: String,
    val published: Boolean,
    val recordSource: String
)

@Dao
interface VizagAquaDao {
    @Query("SELECT * FROM localities ORDER BY nameEn ASC")
    fun observeLocalities(): Flow<List<LocalityEntity>>

    @Query("SELECT COUNT(*) FROM localities")
    suspend fun countLocalities(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLocalities(items: List<LocalityEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLocality(item: LocalityEntity)

    @Query("SELECT * FROM communities ORDER BY nameEn ASC")
    fun observeCommunities(): Flow<List<CommunityEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCommunities(items: List<CommunityEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertCommunity(item: CommunityEntity)

    @Query("SELECT * FROM community_posts ORDER BY createdAt DESC")
    fun observePosts(): Flow<List<CommunityPostEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPosts(items: List<CommunityPostEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertPost(item: CommunityPostEntity)

    @Query("SELECT * FROM water_reports ORDER BY createdAt DESC")
    fun observeReports(): Flow<List<WaterReportEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertReports(items: List<WaterReportEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertReport(item: WaterReportEntity)

    @Query("SELECT * FROM water_suppliers ORDER BY businessName ASC")
    fun observeSuppliers(): Flow<List<SupplierEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSuppliers(items: List<SupplierEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertSupplier(item: SupplierEntity)

    @Query("SELECT * FROM water_products ORDER BY volumeLiters ASC")
    fun observeProducts(): Flow<List<ProductEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProducts(items: List<ProductEntity>)

    @Query("SELECT * FROM bookings ORDER BY createdAt DESC")
    fun observeBookings(): Flow<List<BookingEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBookings(items: List<BookingEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertBooking(item: BookingEntity)

    @Query("SELECT * FROM water_quality_reports ORDER BY id DESC")
    fun observeQualityReports(): Flow<List<WaterQualityEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQualityReports(items: List<WaterQualityEntity>)

    @Query("SELECT * FROM notifications ORDER BY createdAt DESC")
    fun observeNotifications(): Flow<List<NotificationEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertNotifications(items: List<NotificationEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNotification(item: NotificationEntity)

    @Query("UPDATE notifications SET isRead = 1")
    suspend fun markAllNotificationsRead()

    @Query("SELECT * FROM admin_content ORDER BY id ASC")
    fun observeContent(): Flow<List<ContentEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertContent(items: List<ContentEntity>)

    @Query("DELETE FROM localities")
    suspend fun clearLocalities()

    @Query("DELETE FROM communities")
    suspend fun clearCommunities()

    @Query("DELETE FROM community_posts")
    suspend fun clearPosts()

    @Query("DELETE FROM water_reports")
    suspend fun clearReports()

    @Query("DELETE FROM water_suppliers")
    suspend fun clearSuppliers()

    @Query("DELETE FROM water_products")
    suspend fun clearProducts()

    @Query("DELETE FROM bookings")
    suspend fun clearBookings()

    @Query("DELETE FROM water_quality_reports")
    suspend fun clearQualityReports()

    @Query("DELETE FROM notifications")
    suspend fun clearNotifications()

    @Query("DELETE FROM admin_content")
    suspend fun clearContent()
}

@Database(
    entities = [
        LocalityEntity::class,
        CommunityEntity::class,
        CommunityPostEntity::class,
        WaterReportEntity::class,
        SupplierEntity::class,
        ProductEntity::class,
        BookingEntity::class,
        WaterQualityEntity::class,
        NotificationEntity::class,
        ContentEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class VizagAquaDatabase : RoomDatabase() {
    abstract fun dao(): VizagAquaDao

    companion object {
        @Volatile
        private var INSTANCE: VizagAquaDatabase? = null

        fun getInstance(context: Context): VizagAquaDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    VizagAquaDatabase::class.java,
                    "vizag_aqua_v2.db"
                ).fallbackToDestructiveMigration().build().also { INSTANCE = it }
            }
        }
    }
}
