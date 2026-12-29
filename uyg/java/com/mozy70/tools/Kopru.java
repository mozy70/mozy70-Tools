// mozy70 qpAdm and Academic Tools - sayfalar ile hesap hizmeti arasindaki kopru (arayuz sureci). Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.MutableContextWrapper;
import android.content.ServiceConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Parcel;
import android.os.ParcelFileDescriptor;
import android.os.PowerManager;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.LinkedBlockingQueue;
import org.json.JSONArray;
import org.json.JSONObject;
/** Surec boyunca tek nesne: WebView, hizmet baglantisi ve sayfaya gidecek iletiler burada durur; ekran yeniden kurulsa da sayfa korunur. */
final class Kopru implements ServiceConnection {
  private static Kopru tek = null;
  final Context c; final Handler el = new Handler(Looper.getMainLooper());
  final MutableContextWrapper cevre; WebView web = null; AnaEkran ekran = null;
  private final LinkedBlockingQueue<byte[]> giden = new LinkedBlockingQueue<byte[]>();
  private final Object kl = new Object();
  private ByteArrayOutputStream gelen = new ByteArrayOutputStream();
  private volatile int tur = 0;
  private volatile boolean izinSoruldu = false;
  static Kopru al(Context c) { if (tek == null) tek = new Kopru(c.getApplicationContext()); return tek; }
  private Kopru(Context c) { this.c = c; cevre = new MutableContextWrapper(c); File g = new File(c.getCacheDir(), "kaydet"); File[] L = g.listFiles(); if (L != null) for (File f : L) f.delete(); eskiPaylasim(0); bagla(); }

  // ---------------------------------------------------------------- hizmet baglantisi
  private void bagla() { try { if (!c.bindService(new Intent(c, HesapServisi.class), this, Context.BIND_AUTO_CREATE | Context.BIND_IMPORTANT)) Kayit.yaz("hizmete baglanilamadi"); } catch (Throwable t) { Kayit.yaz("bagla", t); } }
  @Override public void onServiceConnected(ComponentName a, IBinder b) {
    final int t = ++tur; if (t > 1) giden.clear();
    try {
      ParcelFileDescriptor[] p = ParcelFileDescriptor.createSocketPair(); Parcel g = Parcel.obtain(), y = Parcel.obtain(); try { g.writeFileDescriptor(p[1].getFileDescriptor()); b.transact(HesapServisi.BAGLAN, g, y, 0); y.readException(); } finally { g.recycle(); y.recycle(); p[1].close(); }
      final ParcelFileDescriptor s = p[0]; final OutputStream o = new FileOutputStream(s.getFileDescriptor());
      Thread w = new Thread(new Runnable() { public void run() { try { while (tur == t) { byte[] m = giden.take(); if (tur != t) { giden.put(m); return; } o.write(m); o.write('\n'); } } catch (Exception e) { } } }, "giden-" + t); w.setDaemon(true); w.start();
      Thread r = new Thread(new Runnable() { public void run() { byte[] q = new byte[65536]; ByteArrayOutputStream kalan = new ByteArrayOutputStream(); int n; InputStream i = new FileInputStream(s.getFileDescriptor()); try { while ((n = i.read(q)) > 0) { int k = n - 1; while (k >= 0 && q[k] != '\n') k--; if (k < 0) { kalan.write(q, 0, n); continue; } kalan.write(q, 0, k + 1); byte[] m = kalan.toByteArray(); kalan.reset(); kalan.write(q, k + 1, n - k - 1); ekle(m, 0, m.length); } } catch (IOException e) { } try { s.close(); } catch (IOException e) { } } }, "gelen-" + t); r.setDaemon(true); r.start();
    } catch (Throwable x) { Kayit.yaz("soket", x); }
  }
  @Override public void onServiceDisconnected(ComponentName a) { Kayit.yaz("hesap sureci kapandi"); tur++; }
  public void onBindingDied(ComponentName a) { Kayit.yaz("hesap baglantisi koptu"); try { c.unbindService(this); } catch (Throwable t) { } bagla(); }
  // satir sonuyla biten iletiler sayfaya
  private void ekle(byte[] b, int a, int n) { boolean bos; synchronized (kl) { bos = gelen.size() == 0; gelen.write(b, a, n); } if (bos) haber(); }
  void haber() { el.post(new Runnable() { public void run() { if (web != null) web.evaluateJavascript("self.MZ&&MZ['var']()", null); } }); }
  /** Uygulama ekrana geldi: suren is varsa hizmet yeniden on plana gecer (arka plandaki 6 saatlik sure dolmus olabilir). */
  void onde() { giden.add("{\"h\":\"on\"}".getBytes(StandardCharsets.UTF_8)); }
  byte[] bekleyen() { synchronized (kl) { if (gelen.size() == 0) return new byte[0]; byte[] b = gelen.toByteArray(); gelen = new ByteArrayOutputStream(); return b; } }
  void yanit(int n, Object r) { String s = r == null ? "null" : (r instanceof String ? JSONObject.quote((String) r) : r.toString()); byte[] b = ("{\"n\":" + n + ",\"ok\":true,\"r\":" + s + "}\n").getBytes(StandardCharsets.UTF_8); ekle(b, 0, b.length); }
  void hata(int n, String m) { byte[] b = ("{\"n\":" + n + ",\"ok\":false,\"err\":" + JSONObject.quote(m == null ? "?" : m) + "}\n").getBytes(StandardCharsets.UTF_8); ekle(b, 0, b.length); }

  // ---------------------------------------------------------------- sayfadan gelen istekler
  @JavascriptInterface public void gonder(final String s) {
    if (!s.startsWith("{\"h\":\"ui\"")) { if (!izinSoruldu && s.startsWith("{\"h\":\"m\"") && s.indexOf("\"agir\":true") > 0) { izinSoruldu = true; el.post(new Runnable() { public void run() { if (ekran != null) ekran.bildirimIzni(); } }); } giden.add(s.getBytes(StandardCharsets.UTF_8)); return; }
    int n = 0; try { final JSONObject o = new JSONObject(s); n = o.getInt("n"); final int m = n; final String op = o.getString("op");
      if (op.equals("kaydetParca")) { yanit(n, parca(o)); return; }
      if (op.equals("kaydet")) { yanit(n, kaydet(o.getString("ad"), o.getString("y"))); return; }
      if (op.equals("pano") || op.equals("paylas")) { final File f = paylasim(o.getString("ad"), o.getString("y")); el.post(new Runnable() { public void run() { try { if (ekran == null) { hata(m, "no screen"); return; } if (op.equals("pano")) ekran.pano(f); else ekran.paylas(f); yanit(m, Boolean.TRUE); } catch (Throwable t) { Kayit.yaz(op, t); hata(m, String.valueOf(t.getMessage())); } } }); return; }
      el.post(new Runnable() { public void run() { try { ekranIsi(m, op, o); } catch (Throwable t) { Kayit.yaz(op, t); hata(m, String.valueOf(t.getMessage())); } } });
    } catch (Throwable t) { Kayit.yaz("istek", t); hata(n, String.valueOf(t.getMessage())); }
  }
  private void ekranIsi(int n, String op, JSONObject o) throws Exception {
    if (op.equals("pil")) { yanit(n, Boolean.valueOf(pil())); return; }
    if (op.equals("dil")) { FileOutputStream f = new FileOutputStream(new File(c.getFilesDir(), "dil")); f.write(o.getString("d").getBytes(StandardCharsets.UTF_8)); f.close(); yanit(n, Boolean.TRUE); return; }
    if (op.equals("tema")) { c.getSharedPreferences("ayar", 0).edit().putString("tema", o.getString("t")).apply(); if (ekran != null) ekran.tema(o.getString("t")); yanit(n, Boolean.TRUE); return; }
    if (ekran == null) { hata(n, "no screen"); return; }
    if (op.equals("dosyaSec")) ekran.dosyaSec(n, o.optBoolean("cok")); else if (op.equals("klasorSec")) ekran.klasorSec(n); else if (op.equals("pilIste")) ekran.pilIste(n); else if (op.equals("kayit")) { ekran.kayitPaylas(); yanit(n, Boolean.TRUE); } else if (op.equals("panoMetin")) { ekran.panoMetin(o.getString("m")); yanit(n, Boolean.TRUE); } else if (op.equals("panoOku")) yanit(n, ekran.panoOku()); else hata(n, "unknown operation: " + op);
  }
  boolean pil() { return ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName()); }

  // ---------------------------------------------------------------- Indirilenler / mozy70 Tools
  private String parca(JSONObject o) throws Exception { String y = o.isNull("y") ? "" : o.optString("y"); File d = new File(c.getCacheDir(), "kaydet"); d.mkdirs(); if (y.length() == 0) y = "k" + System.nanoTime(); if (!y.matches("k[0-9]+")) throw new IOException("path"); FileOutputStream f = new FileOutputStream(new File(d, y), true); try { f.write(Base64.decode(o.getString("b"), Base64.DEFAULT)); } finally { f.close(); } return y; }
  private static String temizAd(String a) { return a.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_"); }
  // panodaki ya da paylasilan dosya baska uygulamaca sonradan okunabilir: son 8 dosya saklanir, eskileri silinir
  private void eskiPaylasim(int kalan) { File[] L = Saglayici.kok(c).listFiles(); if (L == null) return; java.util.Arrays.sort(L); long t = System.currentTimeMillis(); for (int i = 0; i < L.length; i++) if ((kalan > 0 && i < L.length - kalan) || t - L[i].lastModified() > 86400000L) { File[] G = L[i].listFiles(); if (G != null) for (File f : G) f.delete(); L[i].delete(); } }
  private synchronized File paylasim(String ad, String y) throws Exception { if (!y.matches("k[0-9]+")) throw new IOException("path"); File k = new File(new File(c.getCacheDir(), "kaydet"), y), d = new File(Saglayici.kok(c), String.valueOf(System.currentTimeMillis())), h = new File(d, temizAd(ad)); if (!d.mkdirs() && !d.isDirectory()) throw new IOException("mkdir"); if (!k.renameTo(h)) throw new IOException("rename"); eskiPaylasim(8); return h; }
  private JSONObject kaydet(String ad, String y) throws Exception {
    if (!y.matches("k[0-9]+")) throw new IOException("path"); File k = new File(new File(c.getCacheDir(), "kaydet"), y); ad = temizAd(ad); int i = ad.lastIndexOf('.'); String uz = i < 0 ? "" : ad.substring(i + 1).toLowerCase(Locale.ROOT), mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(uz); if (mime == null) mime = "application/octet-stream";
    try {
      if (Build.VERSION.SDK_INT >= 29) {
        ContentResolver r = c.getContentResolver(); ContentValues v = new ContentValues(); v.put("_display_name", ad); v.put("mime_type", mime); v.put("relative_path", "Download/mozy70 Tools"); v.put("is_pending", 1); Uri u = r.insert(Uri.parse("content://media/external/downloads"), v); if (u == null) throw new IOException("MediaStore");
        try { OutputStream o = r.openOutputStream(u); if (o == null) throw new IOException("MediaStore"); try { kopya(k, o); } finally { o.close(); } v.clear(); v.put("is_pending", 0); r.update(u, v, null, null); } catch (Exception e) { r.delete(u, null, null); throw e; }
        String g = HesapServisi.belgeBilgi(c, u).optString("ad", ad); return new JSONObject().put("ad", g);
      }
      File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "mozy70 Tools"); d.mkdirs(); File h = new File(d, ad); for (int q = 2; h.exists(); q++) h = new File(d, (i < 0 ? ad : ad.substring(0, i)) + " (" + q + ")" + (i < 0 ? "" : ad.substring(i))); OutputStream o = new FileOutputStream(h); try { kopya(k, o); } finally { o.close(); } return new JSONObject().put("ad", h.getName());
    } finally { k.delete(); }
  }
  private static void kopya(File k, OutputStream o) throws IOException { InputStream i = new FileInputStream(k); try { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); } finally { i.close(); } }
  JSONArray belgeler(Uri[] L) throws Exception { JSONArray a = new JSONArray(); for (Uri u : L) a.put(HesapServisi.belgeBilgi(c, u)); return a; }
}
