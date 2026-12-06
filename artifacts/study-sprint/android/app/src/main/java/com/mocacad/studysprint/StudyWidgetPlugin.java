package com.mocacad.studysprint;

import android.content.Context;
import android.content.SharedPreferences;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Receives streak/XP state from the web app and refreshes the home-screen widget. */
@CapacitorPlugin(name = "StudyWidget")
public class StudyWidgetPlugin extends Plugin {

    static final String PREFS = "study_widget";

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
}
