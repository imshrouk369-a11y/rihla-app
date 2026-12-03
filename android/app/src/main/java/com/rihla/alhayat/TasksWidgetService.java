package com.rihla.alhayat;

import android.content.Context;
import android.content.Intent;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StrikethroughSpan;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;

/** يبني عناصر قائمة المهام داخل الويدجت */
public class TasksWidgetService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new Factory(getApplicationContext());
    }

    static class Item { String id, text, sub; boolean done; }

    static class Factory implements RemoteViewsFactory {
        private final Context ctx;
        private final List<Item> items = new ArrayList<>();
        private boolean ltr = false;

        Factory(Context ctx) { this.ctx = ctx; }

        @Override public void onCreate() {}
        @Override public void onDestroy() { items.clear(); }

        @Override
        public void onDataSetChanged() {
            items.clear();
            List<Item> open = new ArrayList<>(), closed = new ArrayList<>();
            try {
                JSONObject o = WidgetStore.load(ctx);
                ltr = "en".equals(o.optString("lang", "ar"));
                JSONArray arr = o.optJSONArray("items");
                if (arr != null) for (int i = 0; i < arr.length(); i++) {
                    JSONObject j = arr.getJSONObject(i);
                    Item it = new Item();
                    it.id = j.optString("id");
                    it.text = j.optString("text");
                    String g = j.optString("goal"), s = j.optString("stage");
                    it.sub = g.isEmpty() ? s : (s.isEmpty() ? g : g + " · " + s);
                    it.done = j.optBoolean("done");
                    (it.done ? closed : open).add(it);
                }
            } catch (Exception ignored) {}
            // غير المنجزة أولًا ثم المنجزة (مثل Google Tasks)
            items.addAll(open);
            items.addAll(closed);
        }

        @Override public int getCount() { return items.size(); }

        @Override
        public RemoteViews getViewAt(int pos) {
            RemoteViews v = new RemoteViews(ctx.getPackageName(), ltr ? R.layout.widget_task_item_ltr : R.layout.widget_task_item);
            if (pos < 0 || pos >= items.size()) return v;
            Item it = items.get(pos);
            if (it.done) {
                SpannableString sp = new SpannableString(it.text);
                sp.setSpan(new StrikethroughSpan(), 0, sp.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                v.setTextViewText(R.id.wi_text, sp);
            } else {
                v.setTextViewText(R.id.wi_text, it.text);
            }
            v.setTextViewText(R.id.wi_sub, it.sub);
            v.setImageViewResource(R.id.wi_check, it.done ? R.drawable.ic_w_checked : R.drawable.ic_w_circle);
            v.setTextColor(R.id.wi_text, it.done ? 0xFF9AA39A : 0xFF1F2A22);

            Intent fill = new Intent();
            fill.putExtra(TasksWidgetProvider.EXTRA_ID, it.id);
            v.setOnClickFillInIntent(R.id.wi_root, fill);
            return v;
        }

        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int pos) { return pos; }
        @Override public boolean hasStableIds() { return false; }
    }
}
