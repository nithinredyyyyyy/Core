package com.coreesports.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PosterSavePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
