package com.coreesports.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

@CapacitorPlugin(name = "PosterSave")
public class PosterSavePlugin extends Plugin {
    private static final int MAX_BASE64_LENGTH = 28_000_000;

    @PluginMethod
    public void save(PluginCall call) {
        String name = call.getString("fileName");
        String data = call.getString("base64");
        if (name == null || !name.matches("[a-zA-Z0-9-]{1,150}\\.png") ||
            data == null || !data.startsWith("iVBOR") || data.length() > MAX_BASE64_LENGTH) {
            call.reject("Invalid poster file");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(call, intent, "saveResult");
        } catch (Exception e) {
            call.reject("No file saver is available", e);
        }
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent intent = result.getData();
        Uri uri = intent == null ? null : intent.getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            JSObject response = new JSObject();
            response.put("saved", false);
            call.resolve(response);
            return;
        }
        // Save only to the URI the user selected, not to arbitrary storage.
        try (OutputStream output = getContext().getContentResolver().openOutputStream(uri, "w")) {
            if (output == null) throw new IllegalStateException("Unable to open document");
            output.write(Base64.decode(call.getString("base64"), Base64.DEFAULT));
            output.flush();
            JSObject response = new JSObject();
            response.put("saved", true);
            response.put("fileName", call.getString("fileName"));
            call.resolve(response);
        } catch (Exception e) {
            call.reject("Could not save the PNG", e);
        }
    }
}
