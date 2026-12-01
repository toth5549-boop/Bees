package com.murabbi.bees

import android.content.Context
import android.webkit.JavascriptInterface
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

class WebAppBridge(private val context: Context) {
    private val queue = SyncQueue(context)

    @JavascriptInterface
    fun saveAuth(login: String, hash: String, actorId: String) {
        queue.saveAuth(login, hash, actorId)
        syncNow()
        registerPeriodic()
    }

    @JavascriptInterface
    fun enqueueOperation(json: String) {
        queue.enqueue(json)
        registerPeriodic()
        syncNow()
    }

    @JavascriptInterface
    fun syncNow() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()
        val request = OneTimeWorkRequestBuilder<SyncWorker>()
            .setConstraints(constraints)
            .build()
        WorkManager.getInstance(context).enqueueUniqueWork(
            "murabbi-immediate-sync",
            ExistingWorkPolicy.KEEP,
            request,
        )
    }

    @JavascriptInterface
    fun registerPeriodic() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()
        val request = PeriodicWorkRequestBuilder<SyncWorker>(15, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            "murabbi-periodic-sync",
            ExistingPeriodicWorkPolicy.UPDATE,
            request,
        )
    }

    @JavascriptInterface
    fun pendingCount(): Int = queue.count()

    @JavascriptInterface
    fun rejectReport(): String = queue.rejectReport()
}
