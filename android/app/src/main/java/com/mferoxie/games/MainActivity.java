
package com.mferoxie.games;

import android.app.Activity;
import android.app.DownloadManager;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.DownloadListener;
import android.webkit.URLUtil;
import android.net.Uri;
import android.content.Context;
import android.widget.Toast;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.graphics.Color;
import android.graphics.Typeface;

public class MainActivity extends Activity {

    private WebView webView;
    private FrameLayout rootLayout;
    private FrameLayout splashLayout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        );

        rootLayout = new FrameLayout(this);

        webView = new WebView(this);
        rootLayout.addView(webView);

        showSplashScreen();

        setContentView(rootLayout);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                hideSplashScreen();
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(
                String url,
                String userAgent,
                String contentDisposition,
                String mimeType,
                long contentLength
            ) {
                try {
                    DownloadManager.Request request =
                        new DownloadManager.Request(Uri.parse(url));

                    String fileName = URLUtil.guessFileName(
                        url, contentDisposition, mimeType
                    );

                    request.setTitle(fileName);
                    request.setDescription("Downloading from Mferoxie Games");
                    request.setNotificationVisibility(
                        DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                    );

                    request.setDestinationInExternalPublicDir(
                        Environment.DIRECTORY_DOWNLOADS,
                        fileName
                    );

                    DownloadManager manager =
                        (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);

                    manager.enqueue(request);

                    Toast.makeText(
                        MainActivity.this,
                        "Download started. Check your Downloads folder.",
                        Toast.LENGTH_LONG
                    ).show();

                } catch (Exception e) {
                    Toast.makeText(
                        MainActivity.this,
                        "Download failed. Please try again.",
                        Toast.LENGTH_LONG
                    ).show();
                }
            }
        });

        webView.loadUrl(
            "https://shanieshanti-jpg.github.io/nexora-play/"
        );
    }

    private void showSplashScreen() {

        splashLayout = new FrameLayout(this);
        splashLayout.setBackgroundColor(Color.rgb(8, 11, 25));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.mferoxie_splash);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);

        FrameLayout.LayoutParams logoParams =
            new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            );

        logoParams.setMargins(30, 100, 30, 100);
        logoParams.gravity = Gravity.CENTER;

        splashLayout.addView(logo, logoParams);

        TextView brandText = new TextView(this);
        brandText.setText("MFEROXIE GAMES");
        brandText.setTextColor(Color.WHITE);
        brandText.setTextSize(20);
        brandText.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        brandText.setGravity(Gravity.CENTER);

        FrameLayout.LayoutParams textParams =
            new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.WRAP_CONTENT
            );

        textParams.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        textParams.bottomMargin = 110;

        splashLayout.addView(brandText, textParams);

        ProgressBar progressBar = new ProgressBar(this);
        progressBar.setIndeterminate(true);

        FrameLayout.LayoutParams progressParams =
            new FrameLayout.LayoutParams(60, 60);

        progressParams.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        progressParams.bottomMargin = 40;

        splashLayout.addView(progressBar, progressParams);

        rootLayout.addView(splashLayout);

        logo.setAlpha(0f);
        logo.setScaleX(0.85f);
        logo.setScaleY(0.85f);

        logo.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(1200)
            .start();

        brandText.setAlpha(0f);
        brandText.animate()
            .alpha(1f)
            .setDuration(1500)
            .start();
    }

    private void hideSplashScreen() {
        if (splashLayout != null) {
            splashLayout.animate()
                .alpha(0f)
                .setDuration(500)
                .withEndAction(new Runnable() {
                    @Override
                    public void run() {
                        rootLayout.removeView(splashLayout);
                        splashLayout = null;
                    }
                })
                .start();
        }
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
