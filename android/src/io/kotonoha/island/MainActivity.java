package io.kotonoha.island;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsOk = false;
    private long lastBack = 0;

    /** Bridge used by the game page: speech and saved data. */
    public class Bridge {
        @JavascriptInterface public boolean ttsReady() { return ttsOk; }
        @JavascriptInterface public void speak(String text, float rate) {
            if (!ttsOk || text == null) return;
            tts.setSpeechRate(rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "w");
        }
        @JavascriptInterface public String load() { return prefs().getString("save", null); }
        @JavascriptInterface public void save(String json) { prefs().edit().putString("save", json).commit(); }
        /** Copies of earlier records, kept when another one is read in. */
        @JavascriptInterface public String kept() { return prefs().getString("kept", null); }
        @JavascriptInterface public void keep(String json) { prefs().edit().putString("kept", json).commit(); }
        @JavascriptInterface public void saveFile(final String name, String text) {
            prefs().edit().putString("export", text).commit(); // survives if the app is closed while the picker is open
            runOnUiThread(new Runnable() { @Override public void run() {
                pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), REQ_SAVE);
            } });
        }
        @JavascriptInterface public void openFile() {
            runOnUiThread(new Runnable() { @Override public void run() {
                pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), REQ_OPEN);
            } });
        }
    }

    private static final int REQ_SAVE = 1, REQ_OPEN = 2, MAX_FILE = 8000000;

    private void pick(Intent i, int req) {
        try { startActivityForResult(i, req); } catch (ActivityNotFoundException e) { answer("err", null); }
    }

    private void answer(String result, String text) {
        web.evaluateJavascript("window.onFile?onFile(" + JSONObject.quote(result) + "," + (text == null ? "null" : JSONObject.quote(text)) + "):false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) Toast.makeText(MainActivity.this, "もう一度お試しください", Toast.LENGTH_LONG).show(); }
        });
    }

    @Override protected void onActivityResult(final int req, int code, final Intent data) {
        super.onActivityResult(req, code, data);
        if (req != REQ_SAVE && req != REQ_OPEN) return;
        final Uri uri = code == RESULT_OK && data != null ? data.getData() : null;
        if (uri == null) { answer("no", null); return; }
        new Thread(new Runnable() { @Override public void run() { // cloud folders may be slow
            String r = "err", text = null;
            try {
                if (req == REQ_SAVE) {
                    OutputStream o = getContentResolver().openOutputStream(uri, "w");
                    try { o.write(prefs().getString("export", "").getBytes("UTF-8")); } finally { o.close(); }
                    prefs().edit().remove("export").commit();
                } else {
                    InputStream in = getContentResolver().openInputStream(uri);
                    try {
                        ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[16384];
                        for (int n; (n = in.read(buf)) > 0 && b.size() < MAX_FILE; ) b.write(buf, 0, n);
                        text = b.toString("UTF-8");
                    } finally { in.close(); }
                }
                r = "ok";
            } catch (Exception e) { text = null; }
            final String fr = r, ft = text;
            runOnUiThread(new Runnable() { @Override public void run() { if (!isDestroyed()) answer(fr, ft); } });
        } }).start();
    }

    private SharedPreferences prefs() { return getSharedPreferences("kotonoha", Context.MODE_PRIVATE); }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            try { // draw under the camera cutout (field is newer than the SDK stub used to compile)
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(lp, 1);
                getWindow().setAttributes(lp);
            } catch (Exception ignored) { }
        }
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(29, 138, 128));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);
        immersive();
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                if (status != TextToSpeech.SUCCESS || tts == null) return;
                int r = tts.setLanguage(Locale.US);
                ttsOk = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });
        web.loadUrl("file:///android_asset/index.html");
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }

    @Override protected void onPause() {
        web.evaluateJavascript("window.onPauseGame&&onPauseGame()", null);
        if (tts != null) tts.stop();
        web.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.onResumeGame&&onResumeGame()", null);
        immersive();
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.onBack?onBack():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if ("true".equals(v)) return;
                long now = System.currentTimeMillis();
                if (now - lastBack < 2000) finish();
                else { lastBack = now; Toast.makeText(MainActivity.this, "もう一度押すと終了します", Toast.LENGTH_SHORT).show(); }
            }
        });
    }

    @Override protected void onDestroy() {
        if (tts != null) { tts.shutdown(); tts = null; ttsOk = false; }
        web.destroy();
        super.onDestroy();
    }
}
