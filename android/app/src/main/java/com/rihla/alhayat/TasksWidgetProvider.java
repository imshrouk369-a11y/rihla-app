package com.rihla.alhayat;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** ويدجت "مهام اليوم" بأسلوب Google Tasks */
public class TasksWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_TOGGLE = "com.rihla.alhayat.TOGGLE_TASK";
    public static final String EXTRA_ID = "task_id";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) updateWidget(ctx, m, id);
        m.notifyAppWidgetViewDataChanged(ids, R.id.w_list);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        if (ACTION_TOGGLE.equals(intent.getAction())) {
            String id = intent.getStringExtra(EXTRA_ID);
            if (id != null) {
                WidgetStore.toggle(ctx, id);
                WidgetStore.refreshAll(ctx);
            }
        }
    }

    static void updateWidget(Context ctx, AppWidgetManager m, int widgetId) {
        // اللغة والنصوص تأتي من التطبيق (عربي/إنجليزي)
        String lang = "ar";
        JSONObject labels = null;
        int total = 0, done = 0;
        try {
            JSONObject o = WidgetStore.load(ctx);
            lang = o.optString("lang", "ar");
            labels = o.optJSONObject("labels");
            JSONArray items = o.optJSONArray("items");
            if (items != null) {
                total = items.length();
                for (int i = 0; i < total; i++) if (items.getJSONObject(i).optBoolean("done")) done++;
            }
        } catch (Exception ignored) {}
        boolean en = "en".equals(lang);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), en ? R.layout.widget_tasks_ltr : R.layout.widget_tasks);
        if (labels != null) {
            if (labels.has("title")) v.setTextViewText(R.id.w_title, labels.optString("title"));
            if (labels.has("empty")) v.setTextViewText(R.id.w_empty, labels.optString("empty"));
            if (labels.has("open")) v.setTextViewText(R.id.w_footer, labels.optString("open"));
        }

        String date = new SimpleDateFormat("EEEE d MMMM", en ? Locale.ENGLISH : new Locale("ar", "EG", "")).format(new Date());
        date = toLatinDigits(date);
        v.setTextViewText(R.id.w_date, date);
        v.setTextViewText(R.id.w_count, done + "/" + total);
        v.setViewVisibility(R.id.w_count, total > 0 ? View.VISIBLE : View.GONE);

        // القائمة
        Intent svc = new Intent(ctx, TasksWidgetService.class);
        svc.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId);
        svc.setData(Uri.parse(svc.toUri(Intent.URI_INTENT_SCHEME)));
        v.setRemoteAdapter(R.id.w_list, svc);
        v.setEmptyView(R.id.w_list, R.id.w_empty);

        // الضغط على مهمة = تبديل حالة الإنجاز
        Intent toggle = new Intent(ctx, TasksWidgetProvider.class);
        toggle.setAction(ACTION_TOGGLE);
        int mut = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0;
        PendingIntent tpl = PendingIntent.getBroadcast(ctx, 1, toggle, PendingIntent.FLAG_UPDATE_CURRENT | mut);
        v.setPendingIntentTemplate(R.id.w_list, tpl);

        // الضغط على العنوان أو التذييل يفتح التطبيق
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(ctx, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_header, openPi);
        v.setOnClickPendingIntent(R.id.w_footer, openPi);
        v.setOnClickPendingIntent(R.id.w_empty, openPi);

        m.updateAppWidget(widgetId, v);
    }

    static String toLatinDigits(String s) {
        StringBuilder b = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (ch >= '٠' && ch <= '٩') b.append((char) ('0' + (ch - '٠')));
            else b.append(ch);
        }
        return b.toString();
    }
}
