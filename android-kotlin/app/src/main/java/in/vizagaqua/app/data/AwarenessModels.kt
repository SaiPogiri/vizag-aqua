package `in`.vizagaqua.app.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.awarenessDataStore by preferencesDataStore(name = "vizag_aqua_awareness_v1")

data class AwarenessSourceItem(val name: String, val url: String)

data class DailyTipItem(
    val id: String,
    val titleEn: String,
    val titleTe: String,
    val bodyEn: String,
    val bodyTe: String,
    val category: String
)

data class HomeGuideItem(
    val id: String,
    val category: String,
    val titleEn: String,
    val titleTe: String,
    val problemEn: String,
    val problemTe: String,
    val whyItMattersEn: String,
    val whyItMattersTe: String,
    val whatToDoEn: String,
    val whatToDoTe: String,
    val stepsEn: List<String>,
    val stepsTe: List<String>,
    val expectedBenefitEn: String,
    val expectedBenefitTe: String,
    val safetyEn: String,
    val safetyTe: String,
    val sources: List<AwarenessSourceItem>
)

data class RwhTopicItem(
    val id: String,
    val titleEn: String,
    val titleTe: String,
    val summaryEn: String,
    val summaryTe: String,
    val keyPointsEn: List<String>,
    val keyPointsTe: List<String>
)

data class LearningTopicItem(
    val id: String,
    val level: String,
    val titleEn: String,
    val titleTe: String,
    val summaryEn: String,
    val summaryTe: String,
    val contentEn: List<String>,
    val contentTe: List<String>,
    val scientificNoteEn: String,
    val scientificNoteTe: String
)

data class QuizItem(
    val id: String,
    val level: String,
    val questionEn: String,
    val questionTe: String,
    val optionsEn: List<String>,
    val optionsTe: List<String>,
    val correctIndex: Int,
    val explanationEn: String,
    val explanationTe: String
)

data class MythFactItem(
    val id: String,
    val mythEn: String,
    val mythTe: String,
    val factEn: String,
    val factTe: String,
    val isTrueStatement: Boolean
)

data class ChallengeItem(
    val id: String,
    val titleEn: String,
    val titleTe: String,
    val descriptionEn: String,
    val descriptionTe: String,
    val badgeTitleEn: String,
    val badgeTitleTe: String,
    val activitiesEn: List<String>,
    val activitiesTe: List<String>,
    val safetyEn: String,
    val safetyTe: String
)

data class VizagArticleItem(
    val id: String,
    val titleEn: String,
    val titleTe: String,
    val classification: String,
    val summaryEn: String,
    val summaryTe: String,
    val bodyEn: List<String>,
    val bodyTe: List<String>,
    val sources: List<AwarenessSourceItem>
)

data class AwarenessDataset(
    val dailyTips: List<DailyTipItem>,
    val homeGuides: List<HomeGuideItem>,
    val rwhTopics: List<RwhTopicItem>,
    val learningTopics: List<LearningTopicItem>,
    val quizzes: List<QuizItem>,
    val myths: List<MythFactItem>,
    val challenges: List<ChallengeItem>,
    val vizagKnowledge: List<VizagArticleItem>
)

data class AwarenessProgress(
    val completedGuideIds: Set<String> = emptySet(),
    val completedTopicIds: Set<String> = emptySet(),
    val reviewedMythIds: Set<String> = emptySet(),
    val quizBestScore: Int = -1,
    val quizTotal: Int = 0,
    val joinedChallengeIds: Set<String> = emptySet(),
    val completedActivityKeys: Set<String> = emptySet(),
    val earnedBadgeIds: Set<String> = emptySet()
)

object AwarenessLoader {
    fun loadFromAssets(context: Context): AwarenessDataset {
        val raw = context.assets.open("data/aqua_awareness_v1.json").bufferedReader().use { it.readText() }
        val root = JSONObject(raw)

        return AwarenessDataset(
            dailyTips = root.optJSONArray("dailyTips").mapObjects { o ->
                DailyTipItem(
                    id = o.optString("id"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    bodyEn = o.optString("bodyEn"),
                    bodyTe = o.optString("bodyTe"),
                    category = o.optString("category")
                )
            },
            homeGuides = root.optJSONArray("homeGuides").mapObjects { o ->
                HomeGuideItem(
                    id = o.optString("id"),
                    category = o.optString("category"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    problemEn = o.optString("problemEn"),
                    problemTe = o.optString("problemTe"),
                    whyItMattersEn = o.optString("whyItMattersEn"),
                    whyItMattersTe = o.optString("whyItMattersTe"),
                    whatToDoEn = o.optString("whatToDoEn"),
                    whatToDoTe = o.optString("whatToDoTe"),
                    stepsEn = o.optJSONArray("stepsEn").toStringList(),
                    stepsTe = o.optJSONArray("stepsTe").toStringList(),
                    expectedBenefitEn = o.optString("expectedBenefitEn"),
                    expectedBenefitTe = o.optString("expectedBenefitTe"),
                    safetyEn = o.optString("safetyPrecautionsEn"),
                    safetyTe = o.optString("safetyPrecautionsTe"),
                    sources = o.optJSONArray("sources").mapObjects { s ->
                        AwarenessSourceItem(s.optString("name"), s.optString("url"))
                    }
                )
            },
            rwhTopics = root.optJSONArray("rwhTopics").mapObjects { o ->
                RwhTopicItem(
                    id = o.optString("id"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    summaryEn = o.optString("summaryEn"),
                    summaryTe = o.optString("summaryTe"),
                    keyPointsEn = o.optJSONArray("keyPointsEn").toStringList(),
                    keyPointsTe = o.optJSONArray("keyPointsTe").toStringList()
                )
            },
            learningTopics = root.optJSONArray("learningTopics").mapObjects { o ->
                LearningTopicItem(
                    id = o.optString("id"),
                    level = o.optString("level"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    summaryEn = o.optString("summaryEn"),
                    summaryTe = o.optString("summaryTe"),
                    contentEn = o.optJSONArray("contentEn").toStringList(),
                    contentTe = o.optJSONArray("contentTe").toStringList(),
                    scientificNoteEn = o.optString("scientificNoteEn"),
                    scientificNoteTe = o.optString("scientificNoteTe")
                )
            },
            quizzes = root.optJSONArray("quizQuestions").mapObjects { o ->
                QuizItem(
                    id = o.optString("id"),
                    level = o.optString("level"),
                    questionEn = o.optString("questionEn"),
                    questionTe = o.optString("questionTe"),
                    optionsEn = o.optJSONArray("optionsEn").toStringList(),
                    optionsTe = o.optJSONArray("optionsTe").toStringList(),
                    correctIndex = o.optInt("correctIndex", 0),
                    explanationEn = o.optString("explanationEn"),
                    explanationTe = o.optString("explanationTe")
                )
            },
            myths = root.optJSONArray("mythFacts").mapObjects { o ->
                MythFactItem(
                    id = o.optString("id"),
                    mythEn = o.optString("mythEn"),
                    mythTe = o.optString("mythTe"),
                    factEn = o.optString("factEn"),
                    factTe = o.optString("factTe"),
                    isTrueStatement = o.optBoolean("isTrueStatement", false)
                )
            },
            challenges = root.optJSONArray("challenges").mapObjects { o ->
                ChallengeItem(
                    id = o.optString("id"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    descriptionEn = o.optString("descriptionEn"),
                    descriptionTe = o.optString("descriptionTe"),
                    badgeTitleEn = o.optString("badgeTitleEn"),
                    badgeTitleTe = o.optString("badgeTitleTe"),
                    activitiesEn = o.optJSONArray("activitiesEn").toStringList(),
                    activitiesTe = o.optJSONArray("activitiesTe").toStringList(),
                    safetyEn = o.optString("safetyNoteEn"),
                    safetyTe = o.optString("safetyNoteTe")
                )
            },
            vizagKnowledge = root.optJSONArray("vizagKnowledge").mapObjects { o ->
                VizagArticleItem(
                    id = o.optString("id"),
                    titleEn = o.optString("titleEn"),
                    titleTe = o.optString("titleTe"),
                    classification = o.optString("classification"),
                    summaryEn = o.optString("summaryEn"),
                    summaryTe = o.optString("summaryTe"),
                    bodyEn = o.optJSONArray("bodyEn").toStringList(),
                    bodyTe = o.optJSONArray("bodyTe").toStringList(),
                    sources = o.optJSONArray("sources").mapObjects { s ->
                        AwarenessSourceItem(s.optString("name"), s.optString("url"))
                    }
                )
            }
        )
    }

    private fun <T> JSONArray?.mapObjects(mapper: (JSONObject) -> T): List<T> {
        if (this == null) return emptyList()
        return buildList {
            for (i in 0 until length()) add(mapper(getJSONObject(i)))
        }
    }

    private fun JSONArray?.toStringList(): List<String> {
        if (this == null) return emptyList()
        return buildList {
            for (i in 0 until length()) add(optString(i))
        }
    }
}

class AwarenessProgressStore(private val context: Context) {
    private val key = stringPreferencesKey("progress_json")

    val progressFlow: Flow<AwarenessProgress> = context.awarenessDataStore.data.map { prefs ->
        val raw = prefs[key] ?: return@map AwarenessProgress()
        runCatching {
            val o = JSONObject(raw)
            AwarenessProgress(
                completedGuideIds = o.optJSONArray("guides").toSet(),
                completedTopicIds = o.optJSONArray("topics").toSet(),
                reviewedMythIds = o.optJSONArray("myths").toSet(),
                quizBestScore = o.optInt("quizBest", -1),
                quizTotal = o.optInt("quizTotal", 0),
                joinedChallengeIds = o.optJSONArray("joined").toSet(),
                completedActivityKeys = o.optJSONArray("activities").toSet(),
                earnedBadgeIds = o.optJSONArray("badges").toSet()
            )
        }.getOrDefault(AwarenessProgress())
    }

    suspend fun save(progress: AwarenessProgress) {
        val o = JSONObject().apply {
            put("guides", JSONArray(progress.completedGuideIds.toList()))
            put("topics", JSONArray(progress.completedTopicIds.toList()))
            put("myths", JSONArray(progress.reviewedMythIds.toList()))
            put("quizBest", progress.quizBestScore)
            put("quizTotal", progress.quizTotal)
            put("joined", JSONArray(progress.joinedChallengeIds.toList()))
            put("activities", JSONArray(progress.completedActivityKeys.toList()))
            put("badges", JSONArray(progress.earnedBadgeIds.toList()))
        }
        context.awarenessDataStore.edit { it[key] = o.toString() }
    }

    private fun JSONArray?.toSet(): Set<String> {
        if (this == null) return emptySet()
        return buildSet {
            for (i in 0 until length()) add(optString(i))
        }
    }
}
