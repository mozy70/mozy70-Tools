// mozy70 qpAdm and Academic Tools - tek ekran. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import org.json.JSONObject;
public class AnaEkran extends Activity {
  private static final String KOK = "https://mozy70.app/";
  private static final int I_DOSYA = 1, I_KLASOR = 2, I_SAYFA = 3, I_PIL = 4, I_BILDIRIM = 5;
  private Kopru k; private int bekN = 0; private FrameLayout kok = null; private Object geriDinle = null; private ValueCallback<Uri[]> sayfaDosya = null;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); Kayit.ac(this, "arayuz"); k = Kopru.al(this); k.ekran = this; k.cevre.setBaseContext(this); tema(getSharedPreferences("ayar", 0).getString("tema", "dark"));
    try { if (k.web == null) k.web = web(); } catch (Throwable t) { Kayit.yaz("WebView", t); android.widget.TextView y = new android.widget.TextView(this); y.setText("WebView: " + t); setContentView(y); return; }
    yerlestir();
  }
  private void yerlestir() { if (k.web.getParent() != null) ((ViewGroup) k.web.getParent()).removeView(k.web); FrameLayout f = new FrameLayout(this); f.addView(k.web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)); kenar(f); setContentView(f); kok = f; tema(getSharedPreferences("ayar", 0).getString("tema", "dark")); geriKur(); }
  // API 35 ve sonrasini hedefleyen uygulama ekranin tamamina cizilir: durum cubugu, gezinme cubugu, centik ve klavye icin yer burada ayrilir. Eski surumlerde sistem yeri kendisi ayirir ve buraya sifir gelir
  private static void kenar(FrameLayout f) { f.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { public WindowInsets onApplyWindowInsets(View v, WindowInsets i) { v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom()); return i.consumeSystemWindowInsets(); } }); }
  // API 36 hedeflenince Android 16 onBackPressed cagirmaz: geri hareketi buradan alinir. Android 15 ve oncesinde manifestte acilmadigi icin etkisizdir, onBackPressed calisir
  private void geriKur() {
    if (Build.VERSION.SDK_INT < 36 || geriDinle != null) return; try {
      Class<?> c = Class.forName("android.window.OnBackInvokedCallback"); final Object[] ben = new Object[1];
      ben[0] = java.lang.reflect.Proxy.newProxyInstance(c.getClassLoader(), new Class<?>[] {c}, new java.lang.reflect.InvocationHandler() { public Object invoke(Object p, java.lang.reflect.Method m, Object[] a) { String n = m.getName(); if (n.equals("onBackInvoked")) geri(); else if (n.equals("hashCode")) return Integer.valueOf(System.identityHashCode(p)); else if (n.equals("equals")) return Boolean.valueOf(a[0] == p); else if (n.equals("toString")) return "mozy70 geri"; return null; } });
      Object y = Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this); Class.forName("android.window.OnBackInvokedDispatcher").getMethod("registerOnBackInvokedCallback", int.class, c).invoke(y, Integer.valueOf(0), ben[0]); geriDinle = ben[0];
    } catch (Throwable t) { Kayit.yaz("geri hareketi", t); }
  }
  private WebView web() {
    final WebView w = new WebView(k.cevre); WebSettings a = w.getSettings(); a.setJavaScriptEnabled(true); a.setDomStorageEnabled(true); a.setDatabaseEnabled(true); a.setAllowFileAccess(false); a.setAllowContentAccess(false); a.setSupportZoom(false); a.setTextZoom(100); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.setBackgroundColor(Color.rgb(11, 18, 32));
    try { WebView.class.getMethod("setRendererPriorityPolicy", int.class, boolean.class).invoke(w, 2, Boolean.FALSE); } catch (Throwable t) { }
    w.addJavascriptInterface(k, "MzAndroid"); w.setWebViewClient(new Sayfa()); w.setWebChromeClient(new Cevre()); w.loadUrl(KOK + "index.html"); return w;
  }
  private static WebResourceResponse cevap(int kod, String tur, InputStream i) { HashMap<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-store"); return new WebResourceResponse(tur, "utf-8", kod, kod == 200 ? "OK" : "Not Found", h, i); }
  /** Sayfalar yalniz uygulamanin icinden sunulur; ag erisimi yoktur. */
  private final class Sayfa extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
      Uri u = r.getUrl(); String s = u.getScheme(); if ("blob".equals(s) || "data".equals(s)) return null; InputStream bos = new ByteArrayInputStream(new byte[0]); if (!"mozy70.app".equals(u.getHost())) return cevap(404, "text/plain", bos);
      String y = u.getPath(); if ("/_al".equals(y)) return cevap(200, "text/plain", new ByteArrayInputStream(k.bekleyen())); if (y == null || y.length() < 2) y = "/index.html"; String t = y.endsWith(".html") ? "text/html" : y.endsWith(".js") ? "text/javascript" : y.endsWith(".css") ? "text/css" : y.endsWith(".png") ? "image/png" : y.endsWith(".svg") ? "image/svg+xml" : "text/plain";
      try { return cevap(200, t, k.c.getAssets().open("web" + y)); } catch (IOException e) { return cevap(404, "text/plain", bos); } }
    public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { Uri u = r.getUrl(); if ("mozy70.app".equals(u.getHost())) return false; String s = u.getScheme(); if ("https".equals(s) || "http".equals(s) || "mailto".equals(s)) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { } return true; }
    @Override public void onPageFinished(WebView w, String u) { k.haber(); }
    // WebView isleyicisi kapandiysa (bellek baskisi) sayfa yeniden acilir; hizmet eski isleri keser
    public boolean onRenderProcessGone(WebView w, android.webkit.RenderProcessGoneDetail d) { Kayit.yaz("WebView isleyicisi kapandi"); if (w == k.web) { if (w.getParent() != null) ((ViewGroup) w.getParent()).removeView(w); w.destroy(); k.web = null; if (k.ekran != null) k.ekran.recreate(); } return true; }
  }
  private final class Cevre extends WebChromeClient {
    @Override public boolean onConsoleMessage(ConsoleMessage m) { if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Kayit.yaz("sayfa: " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")"); return true; }
    @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> c, FileChooserParams p) { AnaEkran e = k.ekran; if (e == null) return false; if (e.sayfaDosya != null) e.sayfaDosya.onReceiveValue(null); e.sayfaDosya = c; Intent i = secici(p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE); try { e.startActivityForResult(i, I_SAYFA); return true; } catch (Exception x) { e.sayfaDosya = null; return false; } }
  }

  // ---------------------------------------------------------------- seciciler ve izinler
  private static Intent secici(boolean cok) { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, cok); return i; }
  private void ac(int n, Intent i, int istek) { if (bekN != 0) k.yanit(bekN, null); bekN = n; try { startActivityForResult(i, istek); } catch (Exception e) { bekN = 0; k.hata(n, String.valueOf(e.getMessage())); } }
  void dosyaSec(int n, boolean cok) { Intent i = secici(cok); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION); ac(n, i, I_DOSYA); }
  void klasorSec(int n) { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE); i.putExtra(Intent.EXTRA_LOCAL_ONLY, true); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION); ac(n, i, I_KLASOR); }
  // izin penceresi istenmez (Google Play kisitli sayar): uygulamanin sistemdeki ayar sayfasi acilir, kullanici pil kisitlamasini oradan kaldirir
  void pilIste(int n) { ac(n, new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())), I_PIL); }
  void bildirimIzni() { if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, I_BILDIRIM); }
  void kayitPaylas() { String v = "?"; try { v = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { } String m = "mozy70 Tools " + v + " | " + Build.MANUFACTURER + " " + Build.MODEL + " | Android " + Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + ") | WebView " + (k.web == null ? "?" : k.web.getSettings().getUserAgentString()) + "\n" + Kayit.oku(this); Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, m); startActivity(Intent.createChooser(i, "mozy70 Tools")); }
  // ---------------------------------------------------------------- pano ve paylasim: resim dosya adresiyle verilir
  private ClipboardManager panosu() { return (ClipboardManager) getSystemService(CLIPBOARD_SERVICE); }
  // panoya konan adres geri okunur; ayni adres, resim turu ve ayni boyda okunan PNG yoksa kopyalandi denmez. Klavyeye okuma izni ayrica verilir (pano gecmisini klavye tutar)
  void pano(File f) throws Exception {
    Kayit.yaz("pano: istek geldi, " + f.getName()); Uri u = Saglayici.adres(f); String kl = Settings.Secure.getString(getContentResolver(), Settings.Secure.DEFAULT_INPUT_METHOD); int i = kl == null ? -1 : kl.indexOf('/'); if (i > 0) { kl = kl.substring(0, i); try { grantUriPermission(kl, u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception e) { Kayit.yaz("pano: klavye izni verilmedi: " + e); } }
    panosu().setPrimaryClip(new ClipData(f.getName(), new String[] {"image/png"}, new ClipData.Item(u))); Kayit.yaz("pano: adres panoya yazildi"); ClipData c = panosu().getPrimaryClip(); if (c == null) Kayit.yaz("pano: geri okunan pano bos (telefon panoyu okutmadi)"); boolean ayni = c != null && c.getItemCount() > 0 && u.equals(c.getItemAt(0).getUri()), tur = ayni && c.getDescription().hasMimeType("image/*"); long n = 0; boolean png = false;
    if (tur) { java.io.InputStream g = getContentResolver().openInputStream(u); try { byte[] b = new byte[65536]; int k; while ((k = g.read(b)) > 0) { if (n == 0) png = k > 8 && (b[0] & 255) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'; n += k; } } finally { g.close(); } }
    Kayit.yaz("pano: " + f.getName() + ", " + f.length() + " bayt, adres " + ayni + ", tur " + tur + ", okunan " + n + ", png " + png + ", klavye " + kl); if (!png || n != f.length()) throw new java.io.IOException("pano_dog");
  }
  void panoMetin(String m) { panosu().setPrimaryClip(ClipData.newPlainText("mozy70 Tools", m)); }
  String panoOku() { ClipData c = panosu().getPrimaryClip(); if (c == null || c.getItemCount() == 0) return ""; CharSequence s = c.getItemAt(0).coerceToText(this); return s == null ? "" : s.toString(); }
  void paylas(File f) { Uri u = Saglayici.adres(f); Intent i = new Intent(Intent.ACTION_SEND); i.setType(getContentResolver().getType(u)); i.putExtra(Intent.EXTRA_STREAM, u); i.setClipData(ClipData.newRawUri(f.getName(), u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); startActivity(Intent.createChooser(i, f.getName())); }
  private static Uri[] adresler(Intent v) { if (v == null) return new Uri[0]; ClipData c = v.getClipData(); if (c != null && c.getItemCount() > 0) { Uri[] u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); return u; } return v.getData() == null ? new Uri[0] : new Uri[] {v.getData()}; }
  private void kalici(Uri u, Intent v) { int f = v.getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); try { getContentResolver().takePersistableUriPermission(u, f); } catch (Exception e) { try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception x) { Kayit.yaz("kalici izin verilmedi: " + u.getAuthority()); } } }
  @Override protected void onActivityResult(int istek, int kod, final Intent v) {
    if (istek == I_SAYFA) { ValueCallback<Uri[]> c = sayfaDosya; sayfaDosya = null; if (c != null) c.onReceiveValue(kod == RESULT_OK ? adresler(v) : null); return; }
    final int n = bekN; bekN = 0; if (n == 0) return; if (istek == I_PIL) { k.yanit(n, Boolean.valueOf(k.pil())); return; }
    final Uri[] u = adresler(v); if (kod != RESULT_OK || u.length == 0) { k.yanit(n, null); return; } for (Uri x : u) kalici(x, v);
    new Thread(new Runnable() { public void run() { try { if (istek == I_DOSYA) k.yanit(n, k.belgeler(u)); else k.yanit(n, new JSONObject().put("u", u[0].toString()).put("ad", HesapServisi.klasorAdi(AnaEkran.this, u[0]))); } catch (Throwable t) { Kayit.yaz("secici", t); k.hata(n, String.valueOf(t.getMessage())); } } }).start();
  }

  // ---------------------------------------------------------------- gorunum, geri tusu
  void tema(String t) {
    boolean koyu = !"light".equals(t); int r = koyu ? Color.rgb(27, 39, 64) : Color.WHITE; Window w = getWindow(); w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS); w.setStatusBarColor(r); View d = w.getDecorView(); int f = d.getSystemUiVisibility() & ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10); if (Build.VERSION.SDK_INT >= 26) w.setNavigationBarColor(r); d.setSystemUiVisibility(koyu ? f : f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10); d.setBackgroundColor(koyu ? Color.rgb(11, 18, 32) : Color.rgb(241, 245, 249)); if (kok != null) kok.setBackgroundColor(r);
  }
  @Override public void onBackPressed() { geri(); }
  private void geri() { if (k.web == null) { moveTaskToBack(true); return; } k.web.evaluateJavascript("self.MZK?MZK.geri():'0'", new ValueCallback<String>() { public void onReceiveValue(String s) { if (s == null || s.indexOf('1') < 0) moveTaskToBack(true); } }); }
  @Override protected void onResume() { super.onResume(); if (k.web != null) { k.haber(); k.onde(); } }
  @Override protected void onDestroy() { if (sayfaDosya != null) { sayfaDosya.onReceiveValue(null); sayfaDosya = null; } if (bekN != 0) { k.yanit(bekN, null); bekN = 0; } if (k.ekran == this) { k.ekran = null; if (k.web != null && k.web.getParent() != null) ((ViewGroup) k.web.getParent()).removeView(k.web); k.cevre.setBaseContext(k.c); } super.onDestroy(); }
}
