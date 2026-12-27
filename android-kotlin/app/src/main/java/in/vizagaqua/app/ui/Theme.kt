package `in`.vizagaqua.app.ui

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Vizag Aqua Obsidian Liquid-Glass Design Tokens (iOS 26 / Spatial inspired)
val ObsidianCanvas = Color(0xFF050507)
val ObsidianElevated = Color(0xFF0F0F14)
val ObsidianSurface = Color(0x0DFFFFFF) // rgba(255,255,255,0.05)
val ObsidianSurfaceStrong = Color(0xC2121218) // rgba(18,18,24,0.76)
val ObsidianBorder = Color(0x1FFFFFFF) // rgba(255,255,255,0.12)
val ObsidianHighlight = Color(0x2EFFFFFF) // rgba(255,255,255,0.18)
val ObsidianHairline = Color(0x1AFFFFFF) // rgba(255,255,255,0.10)

// Aurora Ambient Orb Accents (subtle refraction behind glass)
val AuroraCyan = Color(0xFF00F0FF)
val AuroraEmerald = Color(0xFF10B981)
val AuroraIndigo = Color(0xFF6366F1)

// Status Dot Accents (explicit paired labels always shown alongside color)
val StatusEmerald = Color(0xFF10B981)
val StatusAmber = Color(0xFFF59E0B)
val StatusCoral = Color(0xFFFB7185)

// Brand & Light Mode Neutral Tokens
val DeepOceanNavy = Color(0xFF071B35)
val OceanBlue = Color(0xFF087CA7)
val AquaCyan = Color(0xFF00F0FF)
val LightAqua = Color(0xFFE7F8FA)
val SoftBackground = Color(0xFFF4F7FA)
val SurfaceWhite = Color(0xFFFFFFFF)
val DarkText = Color(0xFF101828)
val SecondaryText = Color(0xFF667085)

val DarkInk = Color(0xFFF4F4F7)
val DarkSecondary = Color(0xFF9A9AA6)

// Semantic Tokens
val SemanticSuccess = Color(0xFF10B981)
val SemanticWarning = Color(0xFFF59E0B)
val SemanticError = Color(0xFFFB7185)

private val VizagLightColors = lightColorScheme(
    primary = OceanBlue,
    onPrimary = SurfaceWhite,
    primaryContainer = Color(0xFFE8F6FA),
    onPrimaryContainer = DarkText,
    secondary = Color(0xFF10B981),
    onSecondary = SurfaceWhite,
    secondaryContainer = Color(0xFFE6F7F2),
    onSecondaryContainer = DarkText,
    background = SoftBackground,
    onBackground = DarkText,
    surface = SurfaceWhite,
    onSurface = DarkText,
    surfaceVariant = Color(0xFFEBF0F5),
    onSurfaceVariant = SecondaryText,
    outline = Color(0xFFD5DCE4),
    outlineVariant = Color(0xFFE6ECF2)
)

private val VizagDarkColors = darkColorScheme(
    primary = AuroraCyan,
    onPrimary = ObsidianCanvas,
    primaryContainer = Color(0x1A00F0FF),
    onPrimaryContainer = DarkInk,
    secondary = AuroraEmerald,
    onSecondary = ObsidianCanvas,
    secondaryContainer = Color(0x1A10B981),
    onSecondaryContainer = DarkInk,
    tertiary = AuroraIndigo,
    background = ObsidianCanvas,
    onBackground = DarkInk,
    surface = ObsidianElevated,
    onSurface = DarkInk,
    surfaceVariant = Color(0xFF181820),
    onSurfaceVariant = DarkSecondary,
    outline = ObsidianBorder,
    outlineVariant = ObsidianHairline
)

private val VizagShapes = Shapes(
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

private fun scaledTypography(largeText: Boolean): Typography {
    val factor = if (largeText) 1.16f else 1.0f
    return Typography(
        headlineMedium = TextStyle(
            fontSize = (24 * factor).sp,
            lineHeight = (30 * factor).sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-0.5).sp
        ),
        titleLarge = TextStyle(
            fontSize = (20 * factor).sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = (-0.25).sp
        ),
        titleMedium = TextStyle(fontSize = (16 * factor).sp, fontWeight = FontWeight.Bold),
        bodyLarge = TextStyle(fontSize = (15 * factor).sp, lineHeight = (22 * factor).sp),
        bodyMedium = TextStyle(fontSize = (14 * factor).sp, lineHeight = (20 * factor).sp),
        bodySmall = TextStyle(fontSize = (12 * factor).sp, lineHeight = (18 * factor).sp),
        labelMedium = TextStyle(fontSize = (12 * factor).sp, fontWeight = FontWeight.SemiBold),
        labelSmall = TextStyle(fontSize = (11 * factor).sp, fontWeight = FontWeight.Medium)
    )
}

@Composable
fun VizagAquaTheme(
    darkMode: Boolean,
    largeText: Boolean,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkMode) VizagDarkColors else VizagLightColors
    MaterialTheme(
        colorScheme = colorScheme,
        shapes = VizagShapes,
        typography = scaledTypography(largeText)
    ) {
        CompositionLocalProvider(LocalContentColor provides colorScheme.onBackground) {
            content()
        }
    }
}
