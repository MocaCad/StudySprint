package com.mocacad.studysprint;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Receives streak/XP state from the web app and refreshes the home-screen widget, and gives the
 * Settings page what it needs to make notifications work on phones that hide or delay them
 * (Huawei, Honor, Xiaomi…): a status check, a test notification posted straight away, and
 * shortcuts to the right system settings screens.
 */
@CapacitorPlugin(name = "StudyWidget")
public class StudyWidgetPlugin extends Plugin {

    static final String PREFS = "study_widget";
    static final String CHANNEL = "reminders";

    @PluginMethod
    public void update(PluginCall call) {
        Context context = getContext();
        SharedPreferences.Editor editor = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit();
        editor.putInt("streak", call.getInt("streak", 0));
        editor.putInt("xpToday", call.getInt("xpToday", 0));
        editor.putInt("xpGoal", call.getInt("xpGoal", 30));
        editor.putInt("freezes", call.getInt("freezes", 0));
        editor.putString("studiedDay", call.getString("studiedDay", ""));
        editor.putString("next", call.getString("next", ""));
        editor.putString("nextUrl", call.getString("nextUrl", "/learn"));
        editor.apply();
        StreakWidgetProvider.updateAll(context);
        call.resolve();
    }

    /** The reminders channel, created with high importance so reminders can pop up, not just sit in the shade. */
    static void ensureChannel(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null || manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, "Study reminders", NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("Daily lesson and streak reminders");
        channel.enableVibration(true);
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        manager.createNotificationChannel(channel);
    }

    @PluginMethod
    public void notificationStatus(PluginCall call) {
        Context context = getContext();
        ensureChannel(context);
        JSObject result = new JSObject();
        result.put("enabled", NotificationManagerCompat.from(context).areNotificationsEnabled());
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        NotificationChannel channel = manager != null ? manager.getNotificationChannel(CHANNEL) : null;
        result.put("channelImportance", channel != null ? channel.getImportance() : -1);
        PowerManager power = context.getSystemService(PowerManager.class);
        result.put("batteryUnrestricted", power != null && power.isIgnoringBatteryOptimizations(context.getPackageName()));
        result.put("manufacturer", Build.MANUFACTURER);
        result.put("model", Build.MODEL);
        result.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(result);
    }

    /** Post a notification right now (no alarm involved). Tapping it opens the app at `url`. */
    @PluginMethod
    public void testNotification(PluginCall call) {
        Context context = getContext();
        ensureChannel(context);
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) {
            call.reject("Notifications are turned off for Study Sprint", "DISABLED");
            return;
        }
        String url = call.getString("url", "/learn");
        Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse("studysprint://app" + url), context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pending = PendingIntent.getActivity(context, 4242, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setColor(0xFF1D8A7E)
            .setContentTitle(call.getString("title", "Study Sprint"))
            .setContentText(call.getString("body", "Notifications work."))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(call.getString("body", "Notifications work.")))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pending);
        try {
            NotificationManagerCompat.from(context).notify(call.getInt("id", 990), builder.build());
            call.resolve();
        } catch (SecurityException e) {
            call.reject("Notification permission not granted", "DENIED");
        }
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        Context context = getContext();
        Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
        launch(call, intent);
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        launch(call, new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())));
    }

    /** Ask Android to stop putting the app to sleep (so reminders scheduled for later still arrive). */
    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName()));
        launch(call, intent);
    }

    private void launch(PluginCall call, Intent intent) {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
        } catch (Exception e) {
            Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try { getContext().startActivity(fallback); } catch (Exception ignored) { /* nothing more we can do */ }
        }
        call.resolve();
    }
}
