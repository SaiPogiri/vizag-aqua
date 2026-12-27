package `in`.vizagaqua.app.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.fadeIn
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import `in`.vizagaqua.app.R
import kotlinx.coroutines.delay

/**
 * Staged kinetic brand reveal on Obsidian Liquid-Glass canvas:
 * Phase 1: "Aqua" glides in
 * Phase 2: "V" springs in beside Aqua ("AquaV")
 * Phase 3: "izag" expands smoothly from "V" ("AquaVizag")
 * Phase 4: Soft fade out into the app
 */
@Composable
fun AnimatedSplashScreen(
    te: Boolean,
    onFinished: () -> Unit
) {
    var phase by remember { mutableIntStateOf(0) }

    val logoScale by animateFloatAsState(
        targetValue = if (phase >= 1) 1f else 0.58f,
        animationSpec = spring(dampingRatio = 0.62f, stiffness = 220f),
        label = "logoScale"
    )
    val screenAlpha by animateFloatAsState(
        targetValue = if (phase >= 4) 0f else 1f,
        animationSpec = tween(durationMillis = 440),
        label = "screenAlpha"
    )
    val aquaAlpha by animateFloatAsState(
        targetValue = if (phase >= 1) 1f else 0f,
        animationSpec = tween(durationMillis = 420),
        label = "aquaAlpha"
    )
    val taglineAlpha by animateFloatAsState(
        targetValue = if (phase >= 3) 1f else 0f,
        animationSpec = tween(durationMillis = 460, delayMillis = 120),
        label = "taglineAlpha"
    )

    val inf = rememberInfiniteTransition(label = "splashPulse")
    val ripple1 by inf.animateFloat(
        initialValue = 0.85f,
        targetValue = 2.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "ripple1"
    )
    val ripple1Alpha by inf.animateFloat(
        initialValue = 0.52f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            animation = tween(1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "ripple1Alpha"
    )
    val floatY by inf.animateFloat(
        initialValue = -5f,
        targetValue = 5f,
        animationSpec = infiniteRepeatable(
            animation = tween(1400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "floatY"
    )

    LaunchedEffect(Unit) {
        delay(90)
        phase = 1 // Aqua
        delay(480)
        phase = 2 // Aqua + V (AquaV)
        delay(540)
        phase = 3 // Aqua + V + izag (AquaVizag)
        delay(1080)
        if (phase < 4) phase = 4 // Fade out
    }

    LaunchedEffect(phase) {
        if (phase == 4) {
            delay(460)
            onFinished()
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .alpha(screenAlpha)
            .background(ObsidianCanvas)
            .clickable { phase = 4 },
        contentAlignment = Alignment.Center
    ) {
        // Subtle ambient aurora glow orbs
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(AuroraCyan.copy(alpha = 0.16f), Color.Transparent),
                    center = Offset(size.width * 0.2f, size.height * 0.2f),
                    radius = size.width * 0.72f
                ),
                radius = size.width * 0.72f,
                center = Offset(size.width * 0.2f, size.height * 0.2f)
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(AuroraIndigo.copy(alpha = 0.16f), Color.Transparent),
                    center = Offset(size.width * 0.85f, size.height * 0.78f),
                    radius = size.width * 0.75f
                ),
                radius = size.width * 0.75f,
                center = Offset(size.width * 0.85f, size.height * 0.78f)
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(AuroraEmerald.copy(alpha = 0.11f), Color.Transparent),
                    center = Offset(size.width * 0.5f, size.height * 0.5f),
                    radius = size.width * 0.5f
                ),
                radius = size.width * 0.5f,
                center = Offset(size.width * 0.5f, size.height * 0.5f)
            )
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier.size(164.dp),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(106.dp)
                        .scale(ripple1)
                        .alpha(ripple1Alpha)
                        .border(1.8.dp, AuroraCyan, CircleShape)
                )
                Box(
                    modifier = Modifier
                        .size(108.dp)
                        .scale(logoScale)
                        .clip(RoundedCornerShape(30.dp))
                        .background(Color.White.copy(alpha = 0.07f))
                        .border(1.2.dp, Color.White.copy(alpha = 0.18f), RoundedCornerShape(30.dp))
                        .padding(8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.aqua_buddy_mascot),
                        contentDescription = "AquaV Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(RoundedCornerShape(22.dp))
                            .scale(1f + floatY * 0.004f)
                    )
                }
            }

            Spacer(Modifier.height(18.dp))

            // Staged Wordmark: Aqua -> V (AquaV) -> izag (AquaVizag)
            Row(
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.Center
            ) {
                Text(
                    text = if (te) "ఆక్వా" else "Aqua",
                    fontSize = 40.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-1.0).sp,
                    color = Color.White,
                    modifier = Modifier.alpha(aquaAlpha)
                )
                AnimatedVisibility(
                    visible = phase >= 2,
                    enter = fadeIn(animationSpec = tween(260)) +
                        scaleIn(
                            initialScale = 0.4f,
                            animationSpec = spring(dampingRatio = 0.58f, stiffness = 320f)
                        )
                ) {
                    Text(
                        text = if (te) "వి" else "V",
                        fontSize = 40.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-0.8).sp,
                        color = AuroraCyan
                    )
                }
                AnimatedVisibility(
                    visible = phase >= 3,
                    enter = expandHorizontally(
                        expandFrom = Alignment.Start,
                        animationSpec = tween(durationMillis = 520, easing = FastOutSlowInEasing)
                    ) + fadeIn(animationSpec = tween(durationMillis = 480))
                ) {
                    Text(
                        text = if (te) "శాఖ" else "izag",
                        fontSize = 40.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = (-1.0).sp,
                        color = Color(0xFFD6F7FF)
                    )
                }
            }

            Spacer(Modifier.height(8.dp))

            Text(
                text = if (te) "విశాఖపట్నం · నీటి వేదిక" else "VISAKHAPATNAM · CIVIC WATER HUB",
                style = MaterialTheme.typography.labelSmall,
                letterSpacing = 1.6.sp,
                color = Color.White.copy(alpha = 0.62f),
                modifier = Modifier.alpha(taglineAlpha)
            )

            Spacer(Modifier.height(18.dp))

            // 3 progress pills reflecting Aqua -> V -> Vizag
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                    modifier = Modifier
                        .height(4.dp)
                        .width(if (phase >= 1) 20.dp else 6.dp)
                        .clip(RoundedCornerShape(50))
                        .background(if (phase >= 1) Color.White.copy(alpha = 0.85f) else Color.White.copy(alpha = 0.2f))
                )
                Box(
                    modifier = Modifier
                        .height(4.dp)
                        .width(if (phase >= 2) 20.dp else 6.dp)
                        .clip(RoundedCornerShape(50))
                        .background(if (phase >= 2) AuroraCyan else Color.White.copy(alpha = 0.2f))
                )
                Box(
                    modifier = Modifier
                        .height(4.dp)
                        .width(if (phase >= 3) 26.dp else 6.dp)
                        .clip(RoundedCornerShape(50))
                        .background(if (phase >= 3) AuroraEmerald else Color.White.copy(alpha = 0.2f))
                )
            }
        }

        Text(
            text = if (te) "కొనసాగడానికి నొక్కండి" else "Tap anywhere to skip",
            style = MaterialTheme.typography.labelSmall,
            color = Color.White.copy(alpha = 0.48f),
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = 36.dp)
        )
    }
}
