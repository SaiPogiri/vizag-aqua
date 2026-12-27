package `in`.vizagaqua.app.work

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import `in`.vizagaqua.app.data.NotificationEntity
import `in`.vizagaqua.app.data.VizagAquaDatabase
import java.util.concurrent.TimeUnit

/**
 * Fully offline WorkManager maintenance worker.
 * Performs no network requests or backend sync.
 */
class LocalMaintenanceWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val db = VizagAquaDatabase.getInstance(applicationContext)
        val dao = db.dao()
        if (dao.countLocalities() > 0) {
            dao.upsertNotification(
                NotificationEntity(
                    id = "NTF-LOCAL-CHECK",
                    category = "conservation",
                    titleEn = "Local Water Reminder",
                    titleTe = "లోకల్ నీటి సంరక్షణ రిమైండర్",
                    bodyEn = "Offline check complete. Remember to reuse 20L RO cans and inspect terrace overflow valves.",
                    bodyTe = "ఆఫ్‌లైన్ తనిఖీ పూర్తయింది. 20L RO క్యాన్‌లను తిరిగి వాడండి మరియు ట్యాంక్ ఓవర్‌ఫ్లోను చెక్ చేయండి.",
                    isRead = false,
                    createdAt = java.text.SimpleDateFormat(
                        "yyyy-MM-dd'T'HH:mm:ss'Z'",
                        java.util.Locale.US
                    ).apply { timeZone = java.util.TimeZone.getTimeZone("UTC") }
                        .format(java.util.Date()),
                    recordSource = "user"
                )
            )
        }
        return Result.success()
    }

    companion object {
        private const val WORK_NAME = "vizag_aqua_local_maintenance"

        fun schedule(context: Context) {
            val request = PeriodicWorkRequestBuilder<LocalMaintenanceWorker>(12, TimeUnit.HOURS)
                .build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request
            )
        }
    }
}
