package com.rihla.alhayat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** الجسر بين واجهة التطبيق (JavaScript) والويدجت */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void setTasks(PluginCall call) {
        String json = call.getString("json");
        if (json == null) { call.reject("json مفقود"); return; }
        WidgetStore.setJson(getContext(), json);
        WidgetStore.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void getTasks(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("json", WidgetStore.load(getContext()).toString());
        call.resolve(ret);
    }
}
