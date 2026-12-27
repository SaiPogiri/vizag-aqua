package `in`.vizagaqua.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "vizag_aqua_prefs_v2")

data class AppPrefs(
    val language: String = "en",
    val themeMode: String = "system",
    val darkMode: Boolean = false,
    val largeText: Boolean = false,
    val activeLocalityId: String = "LOC-MDW",
    val activeRole: String = "resident",
    val v1Migrated: Boolean = false
)

class PreferencesStore(private val context: Context) {
    private object Keys {
        val LANGUAGE = stringPreferencesKey("language")
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val DARK_MODE = booleanPreferencesKey("dark_mode")
        val LARGE_TEXT = booleanPreferencesKey("large_text")
        val LOCALITY_ID = stringPreferencesKey("active_locality_id")
        val ACTIVE_ROLE = stringPreferencesKey("active_role")
        val V1_MIGRATED = booleanPreferencesKey("v1_migrated")
    }

    val prefsFlow: Flow<AppPrefs> = context.dataStore.data.map { p ->
        val legacyDark = p[Keys.DARK_MODE] ?: false
        val mode = p[Keys.THEME_MODE] ?: if (p.contains(Keys.DARK_MODE)) {
            if (legacyDark) "dark" else "light"
        } else {
            "system"
        }
        AppPrefs(
            language = p[Keys.LANGUAGE] ?: "en",
            themeMode = mode,
            darkMode = mode == "dark",
            largeText = p[Keys.LARGE_TEXT] ?: false,
            activeLocalityId = p[Keys.LOCALITY_ID] ?: "LOC-MDW",
            activeRole = p[Keys.ACTIVE_ROLE] ?: "resident",
            v1Migrated = p[Keys.V1_MIGRATED] ?: false
        )
    }

    suspend fun setLanguage(lang: String) {
        context.dataStore.edit { it[Keys.LANGUAGE] = lang }
    }

    suspend fun setThemeMode(mode: String) {
        val safeMode = when (mode) {
            "light", "dark", "system" -> mode
            else -> "system"
        }
        context.dataStore.edit {
            it[Keys.THEME_MODE] = safeMode
            it[Keys.DARK_MODE] = safeMode == "dark"
        }
    }

    suspend fun setDarkMode(dark: Boolean) {
        setThemeMode(if (dark) "dark" else "light")
    }

    suspend fun setLargeText(enabled: Boolean) {
        context.dataStore.edit { it[Keys.LARGE_TEXT] = enabled }
    }

    suspend fun setLocality(id: String) {
        context.dataStore.edit { it[Keys.LOCALITY_ID] = id }
    }

    suspend fun setRole(role: String) {
        context.dataStore.edit { it[Keys.ACTIVE_ROLE] = role }
    }

    suspend fun markV1Migrated() {
        context.dataStore.edit { it[Keys.V1_MIGRATED] = true }
    }
}
