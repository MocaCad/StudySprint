package com.mocacad.studysprint;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Streak widget. Works out from the last study day whether today's streak is safe, at risk, or
 * already lost, so it stays right after midnight even if the app hasn't been opened.
 */
public class StreakWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, StreakWidgetProvider.class));
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    private static String day(int offset) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, offset);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
    }

    private static int daysBetween(String from, String to) {
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            Date a = f.parse(from);
            Date b = f.parse(to);
            if (a == null || b == null) return Integer.MAX_VALUE;
            return (int) Math.round((b.getTime() - a.getTime()) / 86400000.0);
        } catch (Exception e) {
            return Integer.MAX_VALUE;
        }
    }

    private static PendingIntent open(Context context, String path, int request) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("studysprint://app" + path), context, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, request, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews build(Context context) {
        SharedPreferences p = context.getSharedPreferences(StudyWidgetPlugin.PREFS, Context.MODE_PRIVATE);
        int streak = p.getInt("streak", 0);
        int xpToday = p.getInt("xpToday", 0);
        int goal = Math.max(1, p.getInt("xpGoal", 30));
        int freezes = p.getInt("freezes", 0);
        String studied = p.getString("studiedDay", "");
        String next = p.getString("next", "");
        String nextUrl = p.getString("nextUrl", "/learn");
        String today = day(0);

        boolean doneToday = today.equals(studied);
        if (!doneToday) xpToday = 0;
        String status;
        boolean risk = false;
        if (doneToday) {
            status = xpToday >= goal ? "Goal done. Streak safe ✓" : "Streak safe today ✓";
        } else if (studied == null || studied.isEmpty() || streak == 0) {
            status = "One lesson today starts a streak";
            streak = 0;
        } else {
            int missed = daysBetween(studied, today) - 1; // whole days missed before today
            if (missed <= 0) {
                status = "Study today to keep it!";
                risk = true;
            } else if (missed <= freezes) {
                status = "Freeze used. Study today!";
                risk = true;
            } else {
                status = "Streak lost. Start again today";
                streak = 0;
            }
        }

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_streak);
        v.setTextViewText(R.id.widget_streak, String.valueOf(streak));
        v.setTextViewText(R.id.widget_status, status);
        v.setTextViewText(R.id.widget_flame, doneToday ? "🔥" : (risk ? "⏳" : "🌱"));
        v.setInt(R.id.widget_root, "setBackgroundResource", risk ? R.drawable.widget_bg_risk : R.drawable.widget_bg);
        v.setProgressBar(R.id.widget_progress, 100, Math.min(100, xpToday * 100 / goal), false);
        v.setTextViewText(R.id.widget_xp, xpToday + "/" + goal + " XP");
        v.setTextViewText(R.id.widget_next, next.isEmpty() ? "Pick a lesson on your path" : "Next: " + next);
        v.setTextViewText(R.id.widget_button, doneToday && xpToday >= goal ? "One more lesson" : "Start a lesson");
        v.setOnClickPendingIntent(R.id.widget_root, open(context, "/", 1));
        v.setOnClickPendingIntent(R.id.widget_button, open(context, nextUrl.isEmpty() ? "/learn" : nextUrl, 2));
        return v;
    }
}
