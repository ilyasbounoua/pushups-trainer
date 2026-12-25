package expo.modules.notifier

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.AlarmManagerCompat
import androidx.core.app.NotificationCompat
import androidx.core.content.edit
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.ProcessLifecycleOwner

internal const val COLOR = 0xFF1565C0.toInt()

private const val REMINDER = "reminder"
private const val REST = "rest"
private const val TITLE = "title"
private const val BODY = "body"
private const val AT = "at"
private val VIBRATION = longArrayOf(0, 300, 150, 300)

internal class Alerts(private val context: Context) {
  private val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
  private val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
  private val saved = context.getSharedPreferences("notifier", Context.MODE_PRIVATE)

  fun createChannel(id: String, name: String) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    manager.createNotificationChannel(
      NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH).apply {
        enableVibration(true)
        vibrationPattern = VIBRATION
      }
    )
  }

  fun schedule(id: String, at: Long, title: String, body: String) {
    if (id == REMINDER) {
      saved.edit {
        putLong(AT, at)
        putString(TITLE, title)
        putString(BODY, body)
      }
    }
    val alert = alertIntent(id, title, body)
    val exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()
    when {
      !exact -> AlarmManagerCompat.setAndAllowWhileIdle(alarms, AlarmManager.RTC_WAKEUP, at, alert)
      id == REST -> alarms.setAlarmClock(AlarmManager.AlarmClockInfo(at, openApp(context)), alert)
      else -> AlarmManagerCompat.setExactAndAllowWhileIdle(alarms, AlarmManager.RTC_WAKEUP, at, alert)
    }
  }

  fun cancel(id: String) {
    alarms.cancel(alertIntent(id, "", ""))
    if (id == REMINDER) saved.edit { clear() }
  }

  fun dismiss(id: String) = manager.cancel(id, 0)

  fun restore() {
    val at = saved.getLong(AT, 0)
    if (at <= System.currentTimeMillis()) return
    schedule(REMINDER, at, saved.getString(TITLE, "").orEmpty(), saved.getString(BODY, "").orEmpty())
  }

  fun notify(id: String, title: String, body: String) {
    val inForeground =
      ProcessLifecycleOwner.get().lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)
    if (id == REST && inForeground) return

    val notification = NotificationCompat.Builder(context, id)
      .setSmallIcon(R.drawable.notification_icon)
      .setColor(COLOR)
      .setContentTitle(title)
      .setContentText(body)
      .setContentIntent(openApp(context))
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setDefaults(NotificationCompat.DEFAULT_SOUND)
      .setVibrate(VIBRATION)
      .setAutoCancel(true)
      .build()

    manager.notify(id, 0, notification)
  }

  private fun alertIntent(id: String, title: String, body: String): PendingIntent =
    PendingIntent.getBroadcast(
      context,
      0,
      Intent(context, AlertReceiver::class.java)
        .setAction(id)
        .putExtra(TITLE, title)
        .putExtra(BODY, body),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
    )
}

class AlertReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val alerts = Alerts(context)
    when (val action = intent.action.orEmpty()) {
      REMINDER, REST -> alerts.notify(
        action,
        intent.getStringExtra(TITLE).orEmpty(),
        intent.getStringExtra(BODY).orEmpty()
      )
      else -> alerts.restore()
    }
  }
}

internal fun openApp(context: Context): PendingIntent? {
  val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
  return PendingIntent.getActivity(
    context,
    0,
    intent,
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
  )
}
