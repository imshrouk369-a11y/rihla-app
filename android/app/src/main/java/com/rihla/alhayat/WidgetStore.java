package com.rihla.alhayat;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;

/** تخزين مهام اليوم المشتركة بين التطبيق والويدجت */
public final class WidgetStore {
    private static final String PREFS = "rihla_widget";
    private static final String KEY = "tasks";

    private WidgetStore() {}

    /** نفس صيغة dk() في التطبيق: سنة-شهر-يوم بدون أصفار */
    public static String today() {
        Calendar c = Calendar.getInstance();
        return c.get(Calendar.YEAR) + "-" + (c.get(Calendar.MONTH) + 1) + "-" + c.get(Calendar.DAY_OF_MONTH);
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static String getJson(Context ctx) {
        return prefs(ctx).getString(KEY, "{\"date\":\"\",\"items\":[]}");
    }

    public static void setJson(Context ctx, String json) {
        prefs(ctx).edit().putString(KEY, json).apply();
    }

    /** يرجع بيانات اليوم؛ لو التاريخ قديم تُصفَّر علامات الإنجاز */
    public static JSONObject load(Context ctx) {
        try {
            JSONObject o = new JSONObject(getJson(ctx));
            String td = today();
            if (!td.equals(o.optString("date"))) {
                JSONArray items = o.optJSONArray("items");
                if (items == null) items = new JSONArray();
                for (int i = 0; i < items.length(); i++) items.getJSONObject(i).put("done", false);
                o.put("items", items);
                o.put("date", td);
                setJson(ctx, o.toString());
            }
            return o;
        } catch (Exception e) {
            try {
                JSONObject o = new JSONObject();
                o.put("date", today());
                o.put("items", new JSONArray());
                return o;
            } catch (Exception ignored) { return new JSONObject(); }
        }
    }

    public static void toggle(Context ctx, String id) {
        try {
            JSONObject o = load(ctx);
            JSONArray items = o.optJSONArray("items");
            if (items == null) return;
            for (int i = 0; i < items.length(); i++) {
                JSONObject it = items.getJSONObject(i);
                if (id.equals(it.optString("id"))) {
                    it.put("done", !it.optBoolean("done"));
                    break;
                }
            }
            setJson(ctx, o.toString());
        } catch (Exception ignored) {}
    }

    public static void refreshAll(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        int[] ids = m.getAppWidgetIds(new ComponentName(ctx, TasksWidgetProvider.class));
        if (ids == null || ids.length == 0) return;
        for (int id : ids) TasksWidgetProvider.updateWidget(ctx, m, id);
        m.notifyAppWidgetViewDataChanged(ids, R.id.w_list);
    }
}
