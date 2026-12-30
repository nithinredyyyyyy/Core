package com.coreesports.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Arrays;

@CapacitorPlugin(name = "PosterSave")
public class PosterSavePlugin extends Plugin {
    private static final long MAX_PNG_BYTES = 21_000_000;
    private static final byte[] PNG_SIGNATURE = {(byte) 137, 80, 78, 71, 13, 10, 26, 10};

    private File validatedCacheFile(PluginCall call) throws IOException {
        String path = call.getString("cachePath");
        if (path == null || !path.matches("poster-exports/[a-zA-Z0-9-]{1,170}\\.png")) {
            throw new IOException("Invalid poster path");
        }
        File directory = new File(getContext().getCacheDir(), "poster-exports").getCanonicalFile();
        File file = new File(getContext().getCacheDir(), path).getCanonicalFile();
        if (!directory.equals(file.getParentFile()) || !file.isFile() ||
            file.length() < PNG_SIGNATURE.length || file.length() > MAX_PNG_BYTES) {
            throw new IOException("Invalid poster cache file");
        }
        try (FileInputStream input = new FileInputStream(file)) {
            byte[] signature = new byte[PNG_SIGNATURE.length];
            if (input.read(signature) != signature.length || !Arrays.equals(signature, PNG_SIGNATURE)) {
                throw new IOException("Invalid PNG signature");
            }
        }
        return file;
    }

    @PluginMethod
    public void save(PluginCall call) {
        String name = call.getString("fileName");
        if (name == null || !name.matches("[a-zA-Z0-9-]{1,150}\\.png")) {
            call.reject("Invalid poster file");
            return;
        }
        File file;
        try {
            file = validatedCacheFile(call);
        } catch (IOException e) {
            call.reject("Invalid poster file", e);
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(call, intent, "saveResult");
        } catch (Exception e) {
            file.delete();
            call.reject("No file saver is available", e);
        }
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        File file = null;
        try {
            file = validatedCacheFile(call);
            Intent intent = result.getData();
            Uri uri = intent == null ? null : intent.getData();
            JSObject response = new JSObject();
            if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
                response.put("saved", false);
                call.resolve(response);
                return;
            }
            // Stream the staged PNG to the single document selected by the user.
            try (FileInputStream input = new FileInputStream(file);
                 OutputStream output = getContext().getContentResolver().openOutputStream(uri, "w")) {
                if (output == null) throw new IOException("Unable to open document");
                byte[] buffer = new byte[65536];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
                output.flush();
            }
            response.put("saved", true);
            response.put("fileName", call.getString("fileName"));
            call.resolve(response);
        } catch (Exception e) {
            call.reject("Could not save the PNG", e);
        } finally {
            if (file != null) file.delete();
        }
    }
}
