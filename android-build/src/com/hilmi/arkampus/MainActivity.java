package com.hilmi.arkampus;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * AR Kampus — pembungkus Android (WebView).
 * File web disajikan dari assets/www/ pada origin https://arkampus.local
 * agar kamera, geolocation, dan service worker berfungsi seolah di HTTPS.
 *
 * Kompas diambil dari sensor accelerometer + magnetometer (SensorManager)
 * lalu dikirim ke JavaScript, karena deviceorientation WebView tidak
 * tersedia di semua perangkat.
 */
public class MainActivity extends Activity implements SensorEventListener {
    private static final String HOST = "arkampus.local";
    private WebView web;

    private SensorManager sensorManager;
    private Sensor accelerometer;
    private Sensor magnetometer;
    private float[] accData;
    private float[] magData;
    private long lastHeadingPush = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!HOST.equals(uri.getHost())) {
                    return super.shouldInterceptRequest(view, request);
                }
                String path = uri.getPath();
                if (path == null || path.isEmpty() || path.equals("/")) path = "/index.html";
                String asset = "www" + path;
                try {
                    InputStream in = getAssets().open(asset);
                    return new WebResourceResponse(mimeOf(asset), "UTF-8", in);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", null);
                }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                request.grant(request.getResources());
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin,
                                                           GeolocationPermissions.Callback callback) {
                callback.invoke(origin, true, false);
            }
        });

        sensorManager = (SensorManager) getSystemService(SENSOR_SERVICE);
        if (sensorManager != null) {
            accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            magnetometer = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        }

        requestPermissions();
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (sensorManager != null) {
            if (accelerometer != null) {
                sensorManager.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_UI);
            }
            if (magnetometer != null) {
                sensorManager.registerListener(this, magnetometer, SensorManager.SENSOR_DELAY_UI);
            }
        }
    }

    @Override
    protected void onPause() {
        if (sensorManager != null) sensorManager.unregisterListener(this);
        super.onPause();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor == accelerometer) {
            accData = event.values.clone();
        } else if (event.sensor == magnetometer) {
            magData = event.values.clone();
        }
        if (accData == null || magData == null) return;

        long now = System.currentTimeMillis();
        if (now - lastHeadingPush < 80) return;

        float[] r = new float[9];
        float[] i = new float[9];
        if (!SensorManager.getRotationMatrix(r, i, accData, magData)) return;

        float[] orientation = new float[3];
        SensorManager.getOrientation(r, orientation);
        double azimuth = Math.toDegrees(orientation[0]);
        if (azimuth < 0) azimuth += 360;
        final String heading = String.format(Locale.US, "%.1f", azimuth);
        lastHeadingPush = now;

        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                web.evaluateJavascript(
                    "javascript:if(window.onNativeHeading)window.onNativeHeading(" + heading + ");", null);
            }
        });
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) { }

    private String mimeOf(String path) {
        int i = path.lastIndexOf('.');
        String ext = i < 0 ? "" : path.substring(i + 1).toLowerCase();
        switch (ext) {
            case "html": return "text/html";
            case "js": return "application/javascript";
            case "css": return "text/css";
            case "woff2": return "font/woff2";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "json": return "application/json";
            case "png": return "image/png";
            default: return "application/octet-stream";
        }
    }

    private void requestPermissions() {
        if (Build.VERSION.SDK_INT < 23) return;
        String[] needed = { Manifest.permission.CAMERA, Manifest.permission.ACCESS_FINE_LOCATION };
        List<String> ask = new ArrayList<String>();
        for (String p : needed) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) ask.add(p);
        }
        if (!ask.isEmpty()) requestPermissions(ask.toArray(new String[0]), 1001);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
