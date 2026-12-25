package expo.modules.resttimer

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL = "rest-timer"
private const val NOTIFICATION_ID = 7201
private const val COLOR = 0xFF1565C0

class RestTimerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val manager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  override fun definition() = ModuleDefinition {
    Name("RestTimer")

    Function("show") { endsAt: Double, title: String, body: String ->
      show(endsAt.toLong(), title, body)
    }

    Function("hide") {
      manager.cancel(NOTIFICATION_ID)
    }
  }

  private fun show(endsAt: Long, title: String, body: String) {
    val left = endsAt - System.currentTimeMillis()
    if (left <= 0) return

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      manager.createNotificationChannel(
        NotificationChannel(CHANNEL, "Rest countdown", NotificationManager.IMPORTANCE_LOW)
      )
    }

    val notification = NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(smallIcon())
      .setColor(COLOR.toInt())
      .setContentTitle(title)
      .setContentText(body)
      .setContentIntent(openApp())
      .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setSilent(true)
      .setOngoing(true)
      .setShowWhen(true)
      .setWhen(endsAt)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setTimeoutAfter(left)
      .build()

    manager.notify(NOTIFICATION_ID, notification)
  }

  private fun smallIcon(): Int {
    val icon = context.resources.getIdentifier("notification_icon", "drawable", context.packageName)
    return if (icon != 0) icon else context.applicationInfo.icon
  }

  private fun openApp(): PendingIntent? {
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    return PendingIntent.getActivity(
      context,
      0,
      intent,
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
    )
  }
}
