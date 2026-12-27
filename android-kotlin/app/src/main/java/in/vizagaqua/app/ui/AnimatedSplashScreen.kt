package `in`.vizagaqua.app.ui

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import `in`.vizagaqua.app.R
import kotlinx.coroutines.delay

@Composable
fun AnimatedSplashScreen(
    te: Boolean,
    onFinished: () -> Unit
) {
    var started by remember { mutableStateOf(false) }
    var exiting by remember { mutableStateOf(false) }

    val logoScale by animateFloatAsState(
        targetValue = if (started) 1f else 0.55f,
        animationSpec = spring(dampingRatio = 0.62f, stiffness = 220f),
        label = "logoScale"
    )
    val textAlpha by animateFloatAsState(
        targetValue = if (started && !exiting) 1f else 0f,
        animationSpec = tween(durationMillis = 650, delayMillis = 220),
        label = "textAlpha"
    )
    val screenAlpha by animateFloatAsState(
        targetValue = if (exiting) 0f else 1f,
        animationSpec = tween(durationMillis = 420),
        label = "screenAlpha"
    )

    val inf = rememberInfiniteTransition(label = "splashPulse")
    val ripple1 by inf.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.95f,
        animationSpec = infiniteRepeatable(
            animation = tween(1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "ripple1"
    )
    val ripple1Alpha by inf.animateFloat(
        initialValue = 0.55f,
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
        started = true
        delay(1750)
        exiting = true
        delay(420)
        onFinished()
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .alpha(screenAlpha)
            .background(
                Brush.linearGradient(
                    colors = listOf(DeepOceanNavy, Color(0xFF084C72), OceanBlue)
                )
            )
            .clickable {
                exiting = true
            },
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier.size(180.dp),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(116.dp)
                        .scale(ripple1)
                        .alpha(ripple1Alpha)
                        .border(2.dp, AquaCyan, CircleShape)
                )
                Box(
                    modifier = Modifier
                        .size(118.dp)
                        .scale(logoScale)
                        .clip(RoundedCornerShape(32.dp))
                        .background(Color.White.copy(alpha = 0.14f))
                        .border(1.5.dp, Color.White.copy(alpha = 0.32f), RoundedCornerShape(32.dp))
                        .padding(8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.aqua_buddy_mascot),
                        contentDescription = "Vizag Aqua Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(RoundedCornerShape(24.dp))
                            .scale(1f + floatY * 0.004f)
                    )
                }
            }

            Spacer(Modifier.height(14.dp))

            Text(
                text = if (te) "వైజాగ్ ఆక్వా" else "Vizag Aqua",
                fontSize = 36.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.6).sp,
                color = Color.White,
                modifier = Modifier.alpha(textAlpha)
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = if (te) "విశాఖపట్నం · నీటి సేవలు & వాతావరణం" else "Visakhapatnam · Water, Weather & Care",
                style = MaterialTheme.typography.bodyMedium,
                color = LightAqua.copy(alpha = 0.9f),
                modifier = Modifier.alpha(textAlpha)
            )
        }

        Text(
            text = if (te) "కొనసాగడానికి నొక్కండి" else "Tap anywhere to skip",
            style = MaterialTheme.typography.labelSmall,
            color = Color.White.copy(alpha = 0.55f),
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = 36.dp)
        )
    }
}
