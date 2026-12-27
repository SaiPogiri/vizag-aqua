package `in`.vizagaqua.app.ui

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Vizag Aqua 2026 Liquid-Glass Design Tokens
val DeepOceanNavy = Color(0xFF071B35)
val OceanBlue = Color(0xFF087CA7)
val AquaCyan = Color(0xFF19C7D8)
val LightAqua = Color(0xFFE7F8FA)
val SoftBackground = Color(0xFFF4FAFC)
val SurfaceWhite = Color(0xFFFFFFFF)
val DarkText = Color(0xFF142D40)
val SecondaryText = Color(0xFF637989)

// Dark Theme Companion Tokens
val DarkCanvas = Color(0xFF071B35)
val DarkSurface = Color(0xFF0D2545)
val DarkSurfaceVariant = Color(0xFF133158)
val DarkInk = Color(0xFFEEF7FB)
val DarkSecondary = Color(0xFF8FB0C4)

// Semantic Tokens
val SemanticSuccess = Color(0xFF0F766E)
val SemanticWarning = Color(0xFFB45309)
val SemanticError = Color(0xFFB91C1C)

private val VizagLightColors = lightColorScheme(
    primary = OceanBlue,
    onPrimary = SurfaceWhite,
    primaryContainer = LightAqua,
    onPrimaryContainer = DeepOceanNavy,
    secondary = AquaCyan,
    onSecondary = DeepOceanNavy,
    secondaryContainer = Color(0xFFD5F3F7),
    onSecondaryContainer = DeepOceanNavy,
    background = SoftBackground,
    onBackground = DarkText,
    surface = SurfaceWhite,
    onSurface = DarkText,
    surfaceVariant = LightAqua,
    onSurfaceVariant = SecondaryText,
    outline = Color(0xFFCDE2EA),
    outlineVariant = Color(0xFFE1EFF4)
)

private val VizagDarkColors = darkColorScheme(
    primary = AquaCyan,
    onPrimary = DeepOceanNavy,
    primaryContainer = Color(0xFF0B3F5E),
    onPrimaryContainer = DarkInk,
    secondary = Color(0xFF7DE6F0),
    onSecondary = DeepOceanNavy,
    secondaryContainer = Color(0xFF103857),
    onSecondaryContainer = DarkInk,
    background = DarkCanvas,
    onBackground = DarkInk,
    surface = DarkSurface,
    onSurface = DarkInk,
    surfaceVariant = DarkSurfaceVariant,
    onSurfaceVariant = DarkSecondary,
    outline = Color(0xFF214266),
    outlineVariant = Color(0xFF173352)
)

private val VizagShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

private fun scaledTypography(largeText: Boolean): Typography {
    val factor = if (largeText) 1.18f else 1.0f
    return Typography(
        headlineMedium = TextStyle(fontSize = (24 * factor).sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp),
        titleLarge = TextStyle(fontSize = (20 * factor).sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.2).sp),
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
    MaterialTheme(
        colorScheme = if (darkMode) VizagDarkColors else VizagLightColors,
        shapes = VizagShapes,
        typography = scaledTypography(largeText),
        content = content
    )
}
