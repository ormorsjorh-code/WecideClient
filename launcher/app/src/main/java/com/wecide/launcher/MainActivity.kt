package com.wecide.launcher

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { WecideLauncher() }
    }
}

private val Violet = Color(0xFF9B5CFF)
private val Deep = Color(0xFF100B1D)
private val Panel = Color(0xFF211632)

@Composable
private fun WecideLauncher() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("wecide-launcher", 0) }
    var pro by remember { mutableStateOf(prefs.getBoolean("pro", false)) }
    var russian by remember { mutableStateOf(prefs.getBoolean("ru", true)) }
    var message by remember { mutableStateOf(if (russian) "Готов к запуску" else "Ready to launch") }

    val importPack = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            val view = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/octet-stream")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            try {
                context.startActivity(view)
                message = if (russian) "Передано Minecraft для импорта пакета" else "Sent to Minecraft for pack import"
            } catch (_: ActivityNotFoundException) {
                message = if (russian) "Minecraft не найден. Установи Minecraft Bedrock." else "Minecraft was not found. Install Minecraft Bedrock."
            }
        }
    }

    MaterialTheme {
        Surface(modifier = Modifier.fillMaxSize(), color = Deep) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Brush.verticalGradient(listOf(Color(0xFF24113E), Deep, Color(0xFF09070E))))
                    .padding(horizontal = 22.dp, vertical = 28.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("WECIDE", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Black)
                    OutlinedButton(onClick = {
                        russian = !russian
                        prefs.edit().putBoolean("ru", russian).apply()
                        message = if (russian) "Готов к запуску" else "Ready to launch"
                    }) { Text(if (russian) "RU / EN" else "EN / RU", color = Violet) }
                }
                Text(if (russian) "BEDROCK CLIENT LAUNCHER" else "BEDROCK CLIENT LAUNCHER", color = Violet, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(18.dp))
                Surface(color = Panel, shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(if (russian) "Выбери редакцию" else "Choose edition", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Button(
                                onClick = { pro = false; prefs.edit().putBoolean("pro", false).apply() },
                                colors = ButtonDefaults.buttonColors(containerColor = if (!pro) Violet else Color(0xFF3B2A50)),
                                modifier = Modifier.weight(1f)
                            ) { Text("WECIDE") }
                            Spacer(Modifier.width(10.dp))
                            Button(
                                onClick = { pro = true; prefs.edit().putBoolean("pro", true).apply() },
                                colors = ButtonDefaults.buttonColors(containerColor = if (pro) Violet else Color(0xFF3B2A50)),
                                modifier = Modifier.weight(1f)
                            ) { Text("WECIDE PRO") }
                        }
                        Text(
                            if (russian) "Выбрано: " + if (pro) "WECIDE PRO" else "WECIDE" else "Selected: " + if (pro) "WECIDE PRO" else "WECIDE",
                            color = Color(0xFFCDB8E8)
                        )
                    }
                }
                Spacer(Modifier.height(4.dp))
                Button(
                    onClick = {
                        val launch = context.packageManager.getLaunchIntentForPackage("com.mojang.minecraftpe")
                        if (launch != null) {
                            context.startActivity(launch)
                            message = if (russian) "Minecraft запущен" else "Minecraft launched"
                        } else {
                            message = if (russian) "Minecraft Bedrock не установлен" else "Minecraft Bedrock is not installed"
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(58.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Violet),
                    shape = RoundedCornerShape(18.dp)
                ) { Text("PLAY", fontSize = 20.sp, fontWeight = FontWeight.Black) }
                OutlinedButton(
                    onClick = { importPack.launch(arrayOf("*/*")) },
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(16.dp)
                ) { Text(if (russian) "Импортировать .mcpack / .mcaddon" else "Import .mcpack / .mcaddon", color = Color.White) }
                Text(message, color = Color(0xFFCDB8E8), fontSize = 13.sp)
                Spacer(Modifier.weight(1f))
                Text(
                    if (russian) "Лаунчер запускает Minecraft и передаёт выбранный пакет на импорт. Он не внедряет код в игру и не обходит защиту серверов." else "The launcher starts Minecraft and hands packs to it for import. It does not inject code into the game or bypass server protections.",
                    color = Color(0xFF9A8AAE), fontSize = 11.sp, lineHeight = 16.sp
                )
            }
        }
    }
}
