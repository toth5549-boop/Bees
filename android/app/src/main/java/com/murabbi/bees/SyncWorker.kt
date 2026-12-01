package com.murabbi.bees

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL

class SyncWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val queue = SyncQueue(applicationContext)
        val auth = queue.auth() ?: return Result.success()
        val pending = queue.pending(20)
        if (pending.length() == 0) return Result.success()

        return try {
            val url = URL(BuildConfig.PWA_URL.trimEnd('/') + "/api/murabbi-sync")
            val connection = url.openConnection() as HttpURLConnection
            connection.requestMethod = "POST"
            connection.doOutput = true
            connection.connectTimeout = 30000
            connection.readTimeout = 30000
            connection.setRequestProperty("Content-Type", "application/json")
            connection.setRequestProperty("Accept", "application/json")

            val body = JSONObject().apply {
                put("proof", JSONObject().apply {
                    put("login", auth.optString("login"))
                    put("hash", auth.optString("hash"))
                })
                put("ops", pending)
                put("ack", true)
            }

            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            if (status !in 200..299) {
                connection.disconnect()
                return Result.retry()
            }

            val text = BufferedReader(connection.inputStream.reader()).use { it.readText() }
            connection.disconnect()
            val result = JSONObject(text)
            if (!result.optBoolean("ok", false)) {
                val rejectedId = result.optString("rejectedId")
                if (rejectedId.isNotEmpty()) {
                    queue.reject(rejectedId, result.optString("error", "rejected"))
                }
                return Result.success()
            }

            queue.ack(pending.length())
            if (queue.count() > 0) return Result.retry()
            Result.success()
        } catch (_: Exception) {
            Result.retry()
        }
    }
}
