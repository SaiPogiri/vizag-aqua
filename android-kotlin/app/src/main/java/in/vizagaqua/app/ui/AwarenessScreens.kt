package `in`.vizagaqua.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import `in`.vizagaqua.app.data.AwarenessDataset
import `in`.vizagaqua.app.data.AwarenessProgress
import `in`.vizagaqua.app.data.ChallengeItem
import kotlin.math.roundToInt

@Composable
fun AwarenessScreen(
    te: Boolean,
    dataset: AwarenessDataset,
    progress: AwarenessProgress,
    onSaveProgress: (AwarenessProgress) -> Unit
) {
    var subTab by remember { mutableIntStateOf(0) }
    val tabLabels = if (te) {
        listOf("అవలోకనం", "ఇంట్లో పొదుపు", "RWH", "క్విజ్", "ఛాలెంజ్‌లు", "వైజాగ్")
    } else {
        listOf("Overview", "Save Home", "RWH Lab", "Learn & Quiz", "Challenges", "Vizag")
    }

    Column(modifier = Modifier.fillMaxSize()) {
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(tabLabels.size) { idx ->
                FilterChip(
                    selected = subTab == idx,
                    onClick = { subTab = idx },
                    label = { Text(tabLabels[idx]) }
                )
            }
        }

        when (subTab) {
            0 -> AwarenessOverview(te, dataset, progress) { subTab = it }
            1 -> HomeGuidesSection(te, dataset, progress, onSaveProgress)
            2 -> RwhSection(te, dataset)
            3 -> LearningQuizSection(te, dataset, progress, onSaveProgress)
            4 -> ChallengesSection(te, dataset, progress, onSaveProgress)
            else -> VizagKnowledgeSection(te, dataset)
        }
    }
}

@Composable
private fun AwarenessOverview(
    te: Boolean,
    dataset: AwarenessDataset,
    progress: AwarenessProgress,
    onJump: (Int) -> Unit
) {
    val total = dataset.homeGuides.size + dataset.learningTopics.size
    val done = progress.completedGuideIds.size + progress.completedTopicIds.size
    val pct = if (total > 0) done.toFloat() / total.toFloat() else 0f
    val tip = dataset.dailyTips.firstOrNull()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = if (te) "ఆక్వా అవగాహన" else "Aqua Awareness",
                        style = MaterialTheme.typography.titleLarge
                    )
                    Text(
                        text = if (te) "గృహ పొదుపు, RWH, క్విజ్ మరియు లోకల్ ఛాలెంజ్‌లు — ఆఫ్‌లైన్!" else "Home guides, RWH lab, scientifically responsible quizzes & local challenges.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    LinearProgressIndicator(progress = { pct }, modifier = Modifier.fillMaxWidth())
                    Text(
                        text = "$done/$total completed · ${progress.earnedBadgeIds.size} badges (local device)",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
        }
        if (tip != null) {
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            if (te) "రోజువారీ సూచన" else "Daily Water-Saving Tip",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(if (te) tip.titleTe else tip.titleEn, fontWeight = FontWeight.Bold)
                        Text(if (te) tip.bodyTe else tip.bodyEn, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { onJump(1) }, modifier = Modifier.weight(1f)) {
                    Text(if (te) "ఇంట్లో పొదుపు" else "Save at Home")
                }
                OutlinedButton(onClick = { onJump(2) }, modifier = Modifier.weight(1f)) {
                    Text(if (te) "RWH ల్యాబ్" else "RWH Lab")
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { onJump(3) }, modifier = Modifier.weight(1f)) {
                    Text(if (te) "క్విజ్ & అపోహలు" else "Quiz & Myths")
                }
                OutlinedButton(onClick = { onJump(4) }, modifier = Modifier.weight(1f)) {
                    Text(if (te) "ఛాలెంజ్‌లు" else "Challenges")
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun HomeGuidesSection(
    te: Boolean,
    dataset: AwarenessDataset,
    progress: AwarenessProgress,
    onSaveProgress: (AwarenessProgress) -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(dataset.homeGuides, key = { it.id }) { g ->
            val completed = g.id in progress.completedGuideIds
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(g.category, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                    Text(if (te) g.titleTe else g.titleEn, fontWeight = FontWeight.Bold)
                    Text(if (te) g.problemTe else g.problemEn, style = MaterialTheme.typography.bodySmall)
                    Text(
                        text = (if (te) "చేయాల్సింది: " else "Action: ") + (if (te) g.whatToDoTe else g.whatToDoEn),
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Medium
                    )
                    (if (te) g.stepsTe else g.stepsEn).forEachIndexed { idx, step ->
                        Text("${idx + 1}. $step", style = MaterialTheme.typography.bodySmall)
                    }
                    val safety = if (te) g.safetyTe else g.safetyEn
                    if (safety.isNotBlank()) {
                        Text(
                            text = (if (te) "భద్రత: " else "Safety: ") + safety,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                    Button(onClick = {
                        val next = if (completed) progress.completedGuideIds - g.id else progress.completedGuideIds + g.id
                        onSaveProgress(progress.copy(completedGuideIds = next))
                    }) {
                        Text(if (completed) (if (te) "పూర్తయింది ✓" else "Completed ✓") else (if (te) "పూర్తిగా గుర్తించండి" else "Mark Completed"))
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun RwhSection(te: Boolean, dataset: AwarenessDataset) {
    var areaText by remember { mutableStateOf("100") }
    var rainText by remember { mutableStateOf("1050") }
    var eff by remember { mutableStateOf(0.8f) }

    val area = areaText.toFloatOrNull()?.coerceAtLeast(0f) ?: 0f
    val rain = rainText.toFloatOrNull()?.coerceAtLeast(0f) ?: 0f
    val litres = (area * rain * eff).roundToInt()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        if (te) "వర్షపు నీటి సేకరణ కాలిక్యులేటర్" else "RWH Calculator (Estimate Only)",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = areaText,
                            onValueChange = { areaText = it.filter { c -> c.isDigit() || c == '.' } },
                            label = { Text(if (te) "పైకప్పు (చ.మీ.)" else "Roof (m²)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )
                        OutlinedTextField(
                            value = rainText,
                            onValueChange = { rainText = it.filter { c -> c.isDigit() || c == '.' } },
                            label = { Text(if (te) "వర్షపాతం (మి.మీ.)" else "Rain (mm)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true
                        )
                    }
                    Text("Efficiency: ${(eff * 100).roundToInt()}%", style = MaterialTheme.typography.bodySmall)
                    Slider(value = eff, onValueChange = { eff = it }, valueRange = 0.5f..0.9f)
                    Text(
                        text = "$litres L / year (theoretical estimate — not guaranteed usable water)",
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
        }
        items(dataset.rwhTopics, key = { it.id }) { tp ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(if (te) tp.titleTe else tp.titleEn, fontWeight = FontWeight.Bold)
                    Text(if (te) tp.summaryTe else tp.summaryEn, style = MaterialTheme.typography.bodySmall)
                    (if (te) tp.keyPointsTe else tp.keyPointsEn).forEach { pt ->
                        Text("• $pt", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun LearningQuizSection(
    te: Boolean,
    dataset: AwarenessDataset,
    progress: AwarenessProgress,
    onSaveProgress: (AwarenessProgress) -> Unit
) {
    val picks = remember { mutableStateMapOf<String, Int>() }
    var submitted by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(
                if (te) "క్విజ్ (ఉత్తమ స్కోర్: ${if (progress.quizBestScore >= 0) "${progress.quizBestScore}/${progress.quizTotal}" else "—"})"
                else "Water Knowledge Quiz (Best: ${if (progress.quizBestScore >= 0) "${progress.quizBestScore}/${progress.quizTotal}" else "—"})",
                style = MaterialTheme.typography.titleMedium
            )
        }
        items(dataset.quizzes, key = { it.id }) { q ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(if (te) q.questionTe else q.questionEn, fontWeight = FontWeight.SemiBold)
                    val opts = if (te) q.optionsTe else q.optionsEn
                    opts.forEachIndexed { idx, opt ->
                        FilterChip(
                            selected = picks[q.id] == idx,
                            onClick = { if (!submitted) picks[q.id] = idx },
                            label = { Text(opt) }
                        )
                    }
                    if (submitted) {
                        Text(
                            text = if (te) q.explanationTe else q.explanationEn,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.secondary
                        )
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {
                    val score = dataset.quizzes.count { picks[it.id] == it.correctIndex }
                    submitted = true
                    if (score >= progress.quizBestScore) {
                        onSaveProgress(progress.copy(quizBestScore = score, quizTotal = dataset.quizzes.size))
                    }
                }) { Text(if (te) "సమాధానాలు తనిఖీ చేయండి" else "Check Answers") }
                if (submitted) {
                    OutlinedButton(onClick = { picks.clear(); submitted = false }) {
                        Text(if (te) "మళ్లీ" else "Retake")
                    }
                }
            }
        }
        item { Text(if (te) "అపోహ vs వాస్తవం" else "Myth vs Fact", style = MaterialTheme.typography.titleMedium) }
        items(dataset.myths, key = { it.id }) { m ->
            val revealed = m.id in progress.reviewedMythIds
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(if (te) m.mythTe else m.mythEn, fontWeight = FontWeight.SemiBold)
                    if (revealed) {
                        Text(
                            text = (if (m.isTrueStatement) "FACT: " else "MYTH: ") + (if (te) m.factTe else m.factEn),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    } else {
                        TextButton(onClick = {
                            onSaveProgress(progress.copy(reviewedMythIds = progress.reviewedMythIds + m.id))
                        }) { Text(if (te) "వాస్తవం చూడండి" else "Reveal Fact") }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun ChallengesSection(
    te: Boolean,
    dataset: AwarenessDataset,
    progress: AwarenessProgress,
    onSaveProgress: (AwarenessProgress) -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(
                text = if (te) "ఈ పురోగతి ఈ ఫోన్‌లోనే సేవ్ అవుతుంది (ధృవీకరించిన రియల్-వరల్డ్ ఇంపాక్ట్ కాదు)." else "Self-reported local progress on this device only (not verified real-world impact).",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        items(dataset.challenges, key = { it.id }) { ch: ChallengeItem ->
            val joined = ch.id in progress.joinedChallengeIds
            val acts = if (te) ch.activitiesTe else ch.activitiesEn
            val badgeEarned = ch.id in progress.earnedBadgeIds

            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        "${if (te) ch.titleTe else ch.titleEn}${if (badgeEarned) " ★" else ""}",
                        fontWeight = FontWeight.Bold
                    )
                    Text(if (te) ch.descriptionTe else ch.descriptionEn, style = MaterialTheme.typography.bodySmall)
                    if (!joined) {
                        Button(onClick = {
                            onSaveProgress(progress.copy(joinedChallengeIds = progress.joinedChallengeIds + ch.id))
                        }) { Text(if (te) "చేరండి" else "Join Challenge") }
                    } else {
                        acts.forEachIndexed { idx, act ->
                            val k = "${ch.id}:$idx"
                            val checked = k in progress.completedActivityKeys
                            FilterChip(
                                selected = checked,
                                onClick = {
                                    val nextActs = if (checked) progress.completedActivityKeys - k else progress.completedActivityKeys + k
                                    val allDone = acts.indices.all { "${ch.id}:$it" in nextActs }
                                    val nextBadges = if (allDone) progress.earnedBadgeIds + ch.id else progress.earnedBadgeIds
                                    onSaveProgress(progress.copy(completedActivityKeys = nextActs, earnedBadgeIds = nextBadges))
                                },
                                label = { Text(act) }
                            )
                        }
                        TextButton(onClick = {
                            val cleared = progress.completedActivityKeys.filterNot { it.startsWith("${ch.id}:") }.toSet()
                            onSaveProgress(progress.copy(completedActivityKeys = cleared))
                        }) { Text(if (te) "మళ్లీ ప్రారంభించండి" else "Restart") }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}

@Composable
private fun VizagKnowledgeSection(te: Boolean, dataset: AwarenessDataset) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(dataset.vizagKnowledge, key = { it.id }) { art ->
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        if (art.classification == "official_resource_guide") "Official Resource Guide" else "General Education",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(if (te) art.titleTe else art.titleEn, fontWeight = FontWeight.Bold)
                    (if (te) art.bodyTe else art.bodyEn).forEach { p ->
                        Text(p, style = MaterialTheme.typography.bodySmall)
                    }
                    art.sources.forEach { src ->
                        Text(
                            "${src.name}: ${src.url}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.secondary
                        )
                    }
                }
            }
        }
        item { Spacer(Modifier.height(112.dp)) }
    }
}
