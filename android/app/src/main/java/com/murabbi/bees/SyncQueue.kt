package com.murabbi.bees

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

class SyncQueue(private val context: Context) {
    private val prefs = context.getSharedPreferences("murabbi_native_sync", Context.MODE_PRIVATE)

    fun saveAuth(login: String, hash: String, actorId: String) {
        prefs.edit()
            .putString("login", login)
            .putString("hash", hash)
            .putString("actorId", actorId)
            .commit()
    }

    fun auth(): JSONObject? {
        val login = prefs.getString("login", null) ?: return null
        val hash = prefs.getString("hash", null) ?: return null
        val actorId = prefs.getString("actorId", "") ?: ""
        return JSONObject().apply {
            put("login", login)
            put("hash", hash)
            put("actorId", actorId)
        }
    }

    @Synchronized
    fun enqueue(json: String) {
        val list = readArray()
        val incoming = JSONObject(json)
        val id = incoming.optString("id")
        if (id.isEmpty()) return
        for (i in 0 until list.length()) {
            val row = list.optJSONObject(i) ?: continue
            if (row.optString("id") == id) return
        }
        list.put(incoming)
        if (list.length() > 2000) {
            val trim = JSONArray()
            for (i in list.length() - 2000 until list.length()) trim.put(list.opt(i))
            prefs.edit().putString("queue", trim.toString()).commit()
        } else {
            prefs.edit().putString("queue", list.toString()).commit()
        }
    }

    @Synchronized
    fun pending(limit: Int = 20): JSONArray {
        val all = readArray()
        val out = JSONArray()
        val max = minOf(limit, all.length())
        for (i in 0 until max) out.put(all.opt(i))
        return out
    }

    @Synchronized
    fun ack(count: Int) {
        val all = readArray()
        val remaining = JSONArray()
        for (i in count until all.length()) remaining.put(all.opt(i))
        prefs.edit().putString("queue", remaining.toString()).commit()
    }

    @Synchronized
    fun reject(opId: String, reason: String) {
        val all = readArray()
        val remaining = JSONArray()
        for (i in 0 until all.length()) {
            val row = all.optJSONObject(i) ?: continue
            if (row.optString("id") == opId) {
                row.put("status", "rejected")
                row.put("rejectError", reason)
                row.put("rejectedAt", System.currentTimeMillis())
                continue
            }
            remaining.put(row)
        }
        prefs.edit().putString("queue", remaining.toString()).commit()
        prefs.edit().putString("lastReject", JSONObject().apply {
            put("opId", opId)
            put("reason", reason)
            put("at", System.currentTimeMillis())
        }.toString()).commit()
    }

    fun rejectReport(): String = prefs.getString("lastReject", "") ?: ""

    @Synchronized
    fun count(): Int = readArray().length()

    private fun readArray(): JSONArray {
        val raw = prefs.getString("queue", "[]") ?: "[]"
        return try { JSONArray(raw) } catch (_: Exception) { JSONArray() }
    }
}
