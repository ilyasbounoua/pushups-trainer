package expo.modules.notifier

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL = "rest-timer"
private const val NOTIFICATION_ID = 7201

class NotifierModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val manager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  override fun definition() = ModuleDefinition {
    Name("Notifier")

    Function("show") { endsAt: Double, title: String, body: String ->
      show(endsAt.toLong(), title, body)
    }

    Function("hide") {
      manager.cancel(NOTIFICATION_ID)
    }

    Function("createChannel") { id: String, name: String ->
      Alerts(context).createChannel(id, name)
    }

    Function("schedule") { id: String, at: Double, title: String, body: String ->
      Alerts(context).schedule(id, at.toLong(), title, body)
    }

    Function("cancel") { id: String ->
      Alerts(context).cancel(id)
    }

    Function("dismiss") { id: String ->
      Alerts(context).dismiss(id)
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
      .setSmallIcon(R.drawable.notification_icon)
      .setColor(COLOR)
      .setContentTitle(title)
      .setContentText(body)
      .setContentIntent(openApp(context))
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
}
