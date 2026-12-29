// mozy70 qpAdm and Academic Tools - hesap hizmeti (ayri surec). Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Environment;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Parcel;
import android.os.ParcelFileDescriptor;
import android.os.PowerManager;
import android.os.StatFs;
import android.provider.DocumentsContract;
import android.util.Base64;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.Semaphore;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONArray;
import org.json.JSONObject;
/** Motorlari calistirir, dosyalari acar. Arayuzle satir satir JSON konusur (soket cifti); is surerken on plandadir. */
public class HesapServisi extends Service {
  static final int BAGLAN = IBinder.FIRST_CALL_TRANSACTION;
  private static final String KANAL = "hesap";
  private final long donem = System.currentTimeMillis();
  private final Handler el = new Handler(Looper.getMainLooper());
  private final LinkedBlockingQueue<Runnable>[] sira = yeniSira();
  private final LinkedBlockingQueue<Runnable> dosyaSira = new LinkedBlockingQueue<Runnable>();
  private final Semaphore agirKilit = new Semaphore(1, true);
  private final Object kl = new Object();
  private final long[] kosan = {-1, -1, -1, -1};
  private final HashSet<Long> iptalli = new HashSet<Long>();
  private final HashMap<Integer, Dosya> dosyalar = new HashMap<Integer, Dosya>();
  private volatile long nesil = 1;
  private int dosyaNo = 0, agirSay = 0, geciciNo = 0;
  private boolean onde = false, bagli = false;
  private PowerManager.WakeLock kilit;
  private volatile OutputStream cikis = null;
  private volatile String bildirimMetni = "";
  private long sonBildirim = 0;
  @SuppressWarnings({"unchecked", "rawtypes"}) private static LinkedBlockingQueue<Runnable>[] yeniSira() { LinkedBlockingQueue<Runnable>[] s = new LinkedBlockingQueue[4]; for (int i = 0; i < 4; i++) s[i] = new LinkedBlockingQueue<Runnable>(); return s; }
  private static final class Dosya { ParcelFileDescriptor p; int kalan; boolean birakildi; }

  // ---------------------------------------------------------------- yasam dongusu
  @Override public void onCreate() {
    super.onCreate(); Kayit.ac(this, "hesap"); kilit = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mozy70:hesap"); kilit.setReferenceCounted(false);
    sil(new File(getFilesDir(), "gecici"));
    if (Motor.hata != null) { Kayit.yaz("Yerel motorlar yuklenemedi: " + Motor.hata); }
    else {
      Motor.basla(Math.max(1, Runtime.getRuntime().availableProcessors()));
      for (int i = 0; i < 4; i++) kuyruk("motor-" + Motor.AD[i], sira[i]);
      Thread o = new Thread(new Runnable() { public void run() { while (true) { byte[] b = Motor.al(); if (b != null) ilet(b); } } }, "ileti"); o.setDaemon(true); o.start();
    }
    kuyruk("dosya", dosyaSira);
  }
  private static void kuyruk(String ad, final LinkedBlockingQueue<Runnable> q) { Thread t = new Thread(null, new Runnable() { public void run() { while (true) try { q.take().run(); } catch (Throwable e) { Kayit.yaz("kuyruk", e); } } }, ad, 8L << 20); t.setDaemon(true); t.start(); }
  private final Binder baglanti = new Binder() { @Override protected boolean onTransact(int kod, Parcel g, Parcel c, int f) throws android.os.RemoteException {
    if (kod != BAGLAN) return super.onTransact(kod, g, c, f); if (Binder.getCallingUid() != android.os.Process.myUid()) return false;
    ParcelFileDescriptor p = g.readFileDescriptor(); if (p != null) soket(p); if (c != null) c.writeNoException(); return true; } };
  @Override public IBinder onBind(Intent i) { return baglanti; }
  @Override public int onStartCommand(Intent i, int f, int id) { try { startForeground(1, bildirim()); onde = true; } catch (Throwable t) { Kayit.yaz("on plan", t); } boolean bos; synchronized (kl) { bos = agirSay == 0; } if (bos) gecikmeliBirak(); return START_NOT_STICKY; }

  // ---------------------------------------------------------------- arayuzle soket
  private void soket(final ParcelFileDescriptor p) {
    final OutputStream eski = cikis; if (eski != null) try { eski.close(); } catch (IOException e) { }
    final OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(p); cikis = o; ilet(("{\"ev\":\"donem\",\"d\":" + donem + "}").getBytes(StandardCharsets.UTF_8));
    Thread t = new Thread(new Runnable() { public void run() {
      byte[] b = new byte[65536]; ByteArrayOutputStream s = new ByteArrayOutputStream(); int n;
      try { FileInputStream g = new FileInputStream(p.getFileDescriptor()); while ((n = g.read(b)) > 0) { int a = 0; for (int i = 0; i < n; i++) if (b[i] == '\n') { s.write(b, a, i - a); a = i + 1; byte[] m = s.toByteArray(); s.reset(); try { geldi(m); } catch (Throwable e) { Kayit.yaz("istek", e); } } s.write(b, a, n - a); } } catch (IOException e) { }
      if (cikis == o) cikis = null; try { o.close(); } catch (IOException e) { } } }, "soket"); t.setDaemon(true); t.start();
  }
  // motor iletileri "g" (nesil) ile baslar; sayfa yeniden acildiysa eski nesil atilir
  private void ilet(byte[] b) {
    if (b.length > 6 && b[2] == 'g' && b[1] == '"') { long g = 0; int i = 5; while (i < b.length && b[i] >= '0' && b[i] <= '9') g = g * 10 + (b[i++] - '0'); if (g != nesil) return; ilerleme(b); }
    OutputStream o = cikis; if (o == null) return; synchronized (sira) { try { o.write(b); o.write('\n'); } catch (IOException e) { } }
  }
  private void yanit(int n, Object r) { String s = r == null ? "null" : (r instanceof String ? JSONObject.quote((String) r) : r.toString()); ilet(("{\"n\":" + n + ",\"ok\":true,\"r\":" + s + "}").getBytes(StandardCharsets.UTF_8)); }
  private void hata(int n, String m) { ilet(("{\"n\":" + n + ",\"ok\":false,\"err\":" + JSONObject.quote(m) + "}").getBytes(StandardCharsets.UTF_8)); }
  private static int ara(byte[] b, byte[] k, int son) { dis: for (int i = 0; i + k.length <= b.length && i < son; i++) { for (int j = 0; j < k.length; j++) if (b[i + j] != k[j]) continue dis; return i; } return -1; }
  private static final byte[] JK = ",\"j\":".getBytes(StandardCharsets.UTF_8), PK = "\"t\":\"prog\"".getBytes(StandardCharsets.UTF_8);
  private void geldi(byte[] m) throws Exception {
    int k = ara(m, JK, 300); boolean mot = k > 0 && m.length > 8 && m[6] == 'm' && m[5] == '"';
    if (mot) { JSONObject h = new JSONObject(new String(m, 0, k, StandardCharsets.UTF_8) + "}"); byte[] j = new byte[m.length - k - JK.length - 1]; System.arraycopy(m, k + JK.length, j, 0, j.length); motorIsi(h, j); return; }
    final JSONObject o = new JSONObject(new String(m, StandardCharsets.UTF_8)); String h = o.optString("h");
    if (h.equals("on")) { el.post(new Runnable() { public void run() { boolean v; synchronized (kl) { v = agirSay > 0; } ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(2); if (v) onaGec(); } }); return; }
    if (h.equals("iptal")) { iptal(Motor.no(o.getString("e")), o.getLong("w")); return; }
    final int n = o.optInt("n"); final String op = o.optString("op");
    if (op.equals("merhaba")) { yeniSayfa(); yanit(n, Boolean.TRUE); return; }
    if (op.equals("dosya") || op.equals("birak")) { try { yanit(n, op.equals("dosya") ? dosyaAc(o) : dosyaBirak(o.getInt("no"))); } catch (Throwable e) { hataVer(n, e); } return; }
    dosyaSira.put(new Runnable() { public void run() { try { yanit(n, islem(op, o)); } catch (Throwable e) { hataVer(n, e); } } });
  }
  private void hataVer(int n, Throwable e) { String m = e.getMessage(); if (!(e instanceof Bilinen)) Kayit.yaz("islem", e); hata(n, m == null || m.length() == 0 ? e.toString() : m); }
  private static final class Bilinen extends Exception { Bilinen(String m) { super(m); } }

  // ---------------------------------------------------------------- motor isleri
  private void yeniSayfa() { synchronized (kl) { nesil++; iptalli.clear(); for (int e = 0; e < 4; e++) if (kosan[e] >= 0 && Motor.hata == null) kes(e, kosan[e]); for (Integer no : new java.util.ArrayList<Integer>(dosyalar.keySet())) dosyaBirak(no); } sil(new File(getFilesDir(), "gecici")); }
  private void motorIsi(JSONObject h, final byte[] j) throws Exception {
    final int e = Motor.no(h.getString("e")); final long w = h.getLong("w"), g = nesil, d = h.optLong("d"); final boolean agir = h.optBoolean("agir");
    if (e < 0) return; if (Motor.hata != null || (d != 0 && d != donem)) { long id = new JSONObject(new String(j, StandardCharsets.UTF_8)).optLong("id"); ilet(("{\"e\":\"" + Motor.AD[e] + "\",\"w\":" + w + ",\"m\":{\"t\":\"err\",\"id\":" + id + ",\"msg\":" + JSONObject.quote(Motor.hata != null ? "native engine: " + Motor.hata : "the computation service was restarted") + "}}").getBytes(StandardCharsets.UTF_8)); return; }
    if (agir) agirBasla();
    sira[e].put(new Runnable() { public void run() {
      boolean al = false; try { if (vaz(g, w)) return; if (agir) { agirKilit.acquireUninterruptibly(); al = true; } synchronized (kl) { if (vaz(g, w)) return; kosan[e] = w; } Motor.komut(e, g, w, j); }
      finally { synchronized (kl) { kosan[e] = -1; } if (al) agirKilit.release(); if (agir) agirBitti(); } } });
  }
  private boolean vaz(long g, long w) { synchronized (kl) { return g != nesil || iptalli.contains(w); } }
  private void iptal(int e, long w) { if (e < 0 || Motor.hata != null) return; synchronized (kl) { iptalli.add(w); if (kosan[e] == w) kes(e, w); } }
  // iptal bayragi komut basinda sifirlandigindan, is durana kadar yinelenir
  private void kes(final int e, final long w) { Motor.iptal(e); el.postDelayed(new Runnable() { int k = 0; public void run() { synchronized (kl) { if (kosan[e] != w || ++k > 600) return; Motor.iptal(e); } el.postDelayed(this, 100); } }, 100); }

  // ---------------------------------------------------------------- dosyalar: numara dort motorda ortaktir
  private JSONObject dosyaAc(JSONObject o) throws Exception {
    String u = o.getString("u"), mod = o.optString("mod", "r"); ParcelFileDescriptor p; boolean yaz = mod.equals("rw");
    if (u.startsWith("yol:")) { File f = yol(u.substring(4)); if (yaz) { File d = f.getParentFile(); if (!d.isDirectory() && !d.mkdirs()) throw new IOException("mkdir"); } p = ParcelFileDescriptor.open(f, yaz ? ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_CREATE : ParcelFileDescriptor.MODE_READ_ONLY); }
    else try { p = getContentResolver().openFileDescriptor(Uri.parse(u), yaz ? "rw" : "r"); } catch (Exception e) { if (!yaz) throw e; Kayit.yaz("yazmaya acilamadi: " + Uri.parse(u).getAuthority() + " | " + e); throw new Bilinen("dosya_rw"); }
    if (p == null) throw new IOException("open"); final long boy = p.getStatSize(); if (boy < 0) { p.close(); throw new Bilinen("dosya_yerel"); }
    final int no; synchronized (kl) { no = dosyaNo++; Dosya d = new Dosya(); d.p = p; d.kalan = 4; dosyalar.put(no, d); final int fd = p.getFd(); String x = o.optString("ad"); if (x.length() == 0) x = u.startsWith("yol:") ? u.substring(u.lastIndexOf('/') + 1) : belgeBilgi(this, Uri.parse(u)).getString("ad"); final byte[] ad = x.getBytes(StandardCharsets.UTF_8); if (Motor.hata == null) for (int i = 0; i < 4; i++) { final int e = i; sira[i].add(new Runnable() { public void run() { Motor.ekle(e, fd, boy, ad); } }); } }
    return new JSONObject().put("no", no).put("boy", boy);
  }
  private Boolean dosyaBirak(final int no) { synchronized (kl) { final Dosya d = dosyalar.get(no); if (d == null || d.birakildi || Motor.hata != null) return Boolean.TRUE; d.birakildi = true; dosyalar.remove(no); for (int i = 0; i < 4; i++) { final int e = i; sira[i].add(new Runnable() { public void run() { Motor.birak(e, no); synchronized (d) { if (--d.kalan == 0) try { d.p.close(); } catch (IOException x) { } } } }); } } return Boolean.TRUE; }
  private File yol(String y) throws Exception { if (y.length() == 0 || y.startsWith("/") || y.contains("..")) throw new Bilinen("path"); return new File(getFilesDir(), y); }
  private static void sil(File f) { File[] L = f.listFiles(); if (L != null) for (File x : L) sil(x); f.delete(); }
  private static byte[] oku(File f) throws IOException { byte[] b = new byte[(int) f.length()]; FileInputStream i = new FileInputStream(f); try { int n = 0, k; while (n < b.length && (k = i.read(b, n, b.length - n)) > 0) n += k; } finally { i.close(); } return b; }
  // buyuk metinler parca parca yazilir ve okunur (tek is parcacigi: dosyaSira)
  private final java.util.HashMap<String, OutputStream> yazAcik = new java.util.HashMap<String, OutputStream>(); private final java.util.HashMap<String, java.io.Reader> okuAcik = new java.util.HashMap<String, java.io.Reader>();
  private static void kapa(java.io.Closeable c) { if (c != null) try { c.close(); } catch (IOException e) { } }
  private boolean parcaYaz(JSONObject o) throws Exception {
    String y = o.getString("y"); File f = yol(y), g = new File(f.getParentFile(), f.getName() + ".yeni"); OutputStream c;
    if (o.getInt("s") == 0) { kapa(yazAcik.remove(y)); g.getParentFile().mkdirs(); c = new BufferedOutputStream(new FileOutputStream(g), 1 << 16); if (f.getName().endsWith(".gz")) c = new GZIPOutputStream(c, 1 << 16); yazAcik.put(y, c); }
    c = yazAcik.get(y); if (c == null) throw new IOException("sequence");
    try { c.write(o.getString("m").getBytes(StandardCharsets.UTF_8)); if (o.optBoolean("son")) { yazAcik.remove(y); c.close(); if (!g.renameTo(f)) throw new IOException("rename"); } } catch (IOException e) { yazAcik.remove(y); kapa(c); g.delete(); throw e; }
    return true;
  }
  private String parcaOku(JSONObject o) throws Exception {
    String y = o.getString("y"); int n = o.getInt("uz"), k = 0, q; java.io.Reader r;
    if (o.getInt("s") == 0) { kapa(okuAcik.remove(y)); File f = yol(y); if (!f.isFile()) return null; InputStream i = new BufferedInputStream(new FileInputStream(f), 1 << 16); if (f.getName().endsWith(".gz")) i = new GZIPInputStream(i, 1 << 16); okuAcik.put(y, new java.io.InputStreamReader(i, StandardCharsets.UTF_8)); }
    r = okuAcik.get(y); if (r == null) throw new IOException("sequence"); char[] b = new char[n + 1];
    try { while (k < n && (q = r.read(b, k, n - k)) > 0) k += q; if (k == n && Character.isHighSurrogate(b[k - 1]) && (q = r.read(b, k, 1)) > 0) k++; } catch (IOException e) { okuAcik.remove(y); kapa(r); throw e; }
    if (k < n) { okuAcik.remove(y); kapa(r); } return new String(b, 0, k);
  }
  private Object islem(String op, JSONObject o) throws Exception {
    if (op.equals("fsYaz") && o.has("s")) return Boolean.valueOf(parcaYaz(o));
    if (op.equals("fsOku") && o.has("s")) return parcaOku(o);
    if (op.equals("fsYaz")) { File f = yol(o.getString("y")), d = f.getParentFile(), g = new File(d, f.getName() + ".yeni"); d.mkdirs(); FileOutputStream c = new FileOutputStream(g); try { byte[] m = o.getString("m").getBytes(StandardCharsets.UTF_8); if (f.getName().endsWith(".gz")) { GZIPOutputStream z = new GZIPOutputStream(c, 1 << 16); z.write(m); z.finish(); } else c.write(m); c.getFD().sync(); } finally { c.close(); } if (!g.renameTo(f)) throw new IOException("rename"); return Boolean.TRUE; }
    if (op.equals("fsOku")) { File f = yol(o.getString("y")); if (!f.isFile()) return null; if (!f.getName().endsWith(".gz")) return new String(oku(f), StandardCharsets.UTF_8); InputStream z = new GZIPInputStream(new FileInputStream(f), 1 << 16); try { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[65536]; int q; while ((q = z.read(t)) > 0) b.write(t, 0, q); return new String(b.toByteArray(), StandardCharsets.UTF_8); } finally { z.close(); } }
    if (op.equals("fsListe")) { JSONArray a = new JSONArray(); File[] L = yol(o.getString("y")).listFiles(); if (L != null) for (File f : L) if (!f.getName().endsWith(".yeni")) a.put(new JSONObject().put("ad", f.getName()).put("boy", f.length())); return a; }
    if (op.equals("fsSil")) { sil(yol(o.getString("y"))); return Boolean.TRUE; }
    if (op.equals("bosAlan")) return Long.valueOf(new StatFs(Environment.getExternalStorageDirectory().getPath()).getAvailableBytes());
    if (op.equals("parca")) { String y = o.isNull("y") ? "" : o.optString("y"); if (y.length() == 0) y = "yol:gecici/" + System.currentTimeMillis() + "_" + (++geciciNo) + "_" + o.optString("ad", "dosya").replaceAll("[^A-Za-z0-9._-]", "_"); File f = yol(y.substring(4)); f.getParentFile().mkdirs(); FileOutputStream c = new FileOutputStream(f, true); try { c.write(Base64.decode(o.getString("b"), Base64.DEFAULT)); } finally { c.close(); } return y; }
    if (op.equals("kopyala")) return kopyala(o.getString("u"), yol(o.getString("y")));
    if (op.equals("belgeAc")) return belgeAc(Uri.parse(o.getString("t")), o.getString("ad"));
    if (op.equals("klasorDene")) { klasorDene(Uri.parse(o.getString("t"))); return Boolean.TRUE; }
    if (op.equals("belgeSil")) return Boolean.valueOf(DocumentsContract.deleteDocument(getContentResolver(), Uri.parse(o.getString("u"))));
    if (op.equals("belgeBilgi")) return belgeBilgi(this, Uri.parse(o.getString("u")));
    throw new Bilinen("unknown operation: " + op);
  }
  // cikti klasorunde rastgele konuma yazilip okunabiliyor mu: kucuk bir dosya yazilir, geri okunur ve silinir. Google Drive gibi bulut klasorleri "rw" acmayi reddeder
  private void klasorDene(Uri t) throws Exception {
    Uri u = null; ParcelFileDescriptor p = null; boolean iyi = false; try { u = DocumentsContract.createDocument(getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(t, DocumentsContract.getTreeDocumentId(t)), "application/octet-stream", "mozy70_deneme_" + System.currentTimeMillis() + ".tmp");
      p = u == null ? null : getContentResolver().openFileDescriptor(u, "rw"); if (p != null) { java.nio.channels.FileChannel y = new FileOutputStream(p.getFileDescriptor()).getChannel(), r = new FileInputStream(p.getFileDescriptor()).getChannel(); java.nio.ByteBuffer b = java.nio.ByteBuffer.wrap(new byte[] {7}), g = java.nio.ByteBuffer.allocate(1); y.write(b, 4096); y.write((java.nio.ByteBuffer) java.nio.ByteBuffer.wrap(new byte[] {9}), 100); iyi = r.read(g, 4096) == 1 && g.get(0) == 7 && p.getStatSize() == 4097; }
    } catch (Exception e) { Kayit.yaz("cikti klasoru yazilamiyor: " + t.getAuthority() + " | " + e); } finally { if (p != null) try { p.close(); } catch (IOException e) { } if (u != null) try { DocumentsContract.deleteDocument(getContentResolver(), u); } catch (Exception e) { } }
    if (!iyi) throw new Bilinen("klasor_rw");
  }
  static String klasorAdi(Context c, Uri t) {
    String d = DocumentsContract.getTreeDocumentId(t), ad = null; try { ad = belgeBilgi(c, DocumentsContract.buildDocumentUriUsingTree(t, d)).getString("ad"); } catch (Exception e) { } if (ad != null && ad.length() > 0 && !ad.equals(d)) return ad;
    int i = Math.max(d.lastIndexOf('/'), d.lastIndexOf(':')); ad = d.substring(i + 1); return ad.length() == 0 ? d : ad;
  }
  static JSONObject belgeBilgi(Context c, Uri u) throws Exception {
    Cursor k = c.getContentResolver().query(u, null, null, null, null); String ad = null; long boy = -1, tar = 0; try { if (k != null && k.moveToFirst()) { int i = k.getColumnIndex("_display_name"); if (i >= 0) ad = k.getString(i); i = k.getColumnIndex("_size"); if (i >= 0 && !k.isNull(i)) boy = k.getLong(i); i = k.getColumnIndex("last_modified"); if (i >= 0 && !k.isNull(i)) tar = k.getLong(i); } } finally { if (k != null) k.close(); }
    if (ad == null) ad = u.getLastPathSegment(); if (boy < 0) try { ParcelFileDescriptor p = c.getContentResolver().openFileDescriptor(u, "r"); boy = p.getStatSize(); p.close(); } catch (Exception e) { } return new JSONObject().put("u", u.toString()).put("ad", ad).put("boy", boy).put("tarih", tar);
  }
  private JSONObject belgeAc(Uri t, String ad) throws Exception {
    String kok = DocumentsContract.getTreeDocumentId(t); Cursor k = getContentResolver().query(DocumentsContract.buildChildDocumentsUriUsingTree(t, kok), new String[] {"_display_name"}, null, null, null); try { if (k != null) while (k.moveToNext()) if (ad.equalsIgnoreCase(k.getString(0))) throw new Bilinen("var:" + ad); } finally { if (k != null) k.close(); }
    Uri u = DocumentsContract.createDocument(getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(t, kok), "application/octet-stream", ad); if (u == null) throw new IOException("createDocument"); String g = belgeBilgi(this, u).getString("ad"); return new JSONObject().put("u", u.toString()).put("ad", g);
  }
  // kit dosyasi kopyalanir; zip ise en buyuk metin girdisi, gz ise acilmis hali
  private JSONObject kopyala(String u, File h) throws Exception {
    h.getParentFile().mkdirs(); BufferedInputStream i = new BufferedInputStream(akis(u), 1 << 16); i.mark(8); int a = i.read(), b = i.read(); i.reset(); InputStream k = i;
    if (a == 'P' && b == 'K') { i.close(); String en = null; long eb = -1; ZipInputStream z = new ZipInputStream(new BufferedInputStream(akis(u), 1 << 16)); try { ZipEntry e; byte[] t = new byte[65536]; while ((e = z.getNextEntry()) != null) { if (e.isDirectory() || e.getName().startsWith("__MACOSX")) continue; long n = 0; int q; while ((q = z.read(t)) > 0) n += q; if (n > eb) { eb = n; en = e.getName(); } } } finally { z.close(); } if (en == null) throw new Bilinen("kit_format"); z = new ZipInputStream(new BufferedInputStream(akis(u), 1 << 16)); ZipEntry e; while ((e = z.getNextEntry()) != null && !e.getName().equals(en)) { } k = z; }
    else if (a == 0x1f && b == 0x8b) k = new GZIPInputStream(i, 1 << 16);
    long n = 0; try { OutputStream c = new BufferedOutputStream(new FileOutputStream(h), 1 << 16); try { byte[] t = new byte[65536]; int q; while ((q = k.read(t)) > 0) { c.write(t, 0, q); n += q; if (n > 1L << 30) throw new Bilinen("kit_format"); } } finally { c.close(); } } finally { k.close(); } return new JSONObject().put("boy", n);
  }
  private InputStream akis(String u) throws Exception { if (u.startsWith("yol:")) return new FileInputStream(yol(u.substring(4))); InputStream i = getContentResolver().openInputStream(Uri.parse(u)); if (i == null) throw new IOException("open"); return i; }

  // ---------------------------------------------------------------- on plan durumu ve bildirim
  private void agirBasla() { synchronized (kl) { agirSay++; el.removeCallbacks(kilitBirak); el.removeCallbacks(ondenCik); kilit.acquire(); } bildirimMetni = ""; if (!onde) el.post(new Runnable() { public void run() { onaGec(); } }); }
  private void onaGec() {
    if (onde) return; Intent i = new Intent(this, HesapServisi.class); try { if (android.os.Build.VERSION.SDK_INT >= 26) Context.class.getMethod("startForegroundService", Intent.class).invoke(this, i); else startService(i); } catch (Throwable t) { Kayit.yaz("on plana gecilemedi", t.getCause() == null ? t : t.getCause()); }
    if (!bagli) try { bagli = bindService(new Intent(this, BagServisi.class), bag, Context.BIND_AUTO_CREATE | Context.BIND_IMPORTANT); } catch (Throwable t) { Kayit.yaz("bag", t); }
  }
  private final ServiceConnection bag = new ServiceConnection() { public void onServiceConnected(ComponentName a, IBinder b) { } public void onServiceDisconnected(ComponentName a) { } };
  private void agirBitti() { synchronized (kl) { if (--agirSay > 0) return; } bildirimMetni = ""; el.post(new Runnable() { public void run() { gecikmeliBirak(); } }); }
  // Android 15 ve sonrasi: dataSync turunde on plan hizmeti arka planda 24 saatte en cok 6 saat calisir, sure dolunca bu cagrilir ve birkac saniyede on plandan cikilmazsa uygulama kapatilir.
  // Is kesilmez; telefon uygulamayi dondurabilir. Kullaniciya bildirilir, uygulama yeniden acilinca is on planda surer (ekrana gelmek sureyi sifirlar)
  public void onTimeout(int id, int tur) {
    Kayit.yaz("on plan suresi doldu (tur " + tur + ")"); boolean v; synchronized (kl) { v = agirSay > 0; } if (bagli) { bagli = false; try { unbindService(bag); } catch (Throwable t) { } } onde = false; stopForeground(true); stopSelf();
    if (v) try { boolean en = "en".equals(dil()); ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(2, bildirim(en ? "Computation may be paused" : "Hesap duraklamış olabilir", en ? "Android's background time limit was reached. Open the app to continue." : "Android'in arka plan süresi doldu. Sürdürmek için uygulamayı açın.", false)); } catch (Throwable t) { Kayit.yaz("sure bildirimi", t); }
  }
  private void gecikmeliBirak() { el.removeCallbacks(kilitBirak); el.removeCallbacks(ondenCik); el.postDelayed(kilitBirak, 5000); el.postDelayed(ondenCik, 20000); }
  private final Runnable kilitBirak = new Runnable() { public void run() { synchronized (kl) { if (agirSay == 0 && kilit.isHeld()) kilit.release(); } } };
  private final Runnable ondenCik = new Runnable() { public void run() { synchronized (kl) { if (agirSay > 0) return; } if (bagli) { bagli = false; try { unbindService(bag); } catch (Throwable t) { } } onde = false; stopForeground(true); stopSelf(); } };
  private void ilerleme(byte[] b) {
    int k = ara(b, PK, 90); if (k < 0) return; long t = System.currentTimeMillis(); if (t - sonBildirim < 1500 || !onde) return; sonBildirim = t; String s = new String(b, 0, Math.min(b.length, 400), StandardCharsets.US_ASCII); double d = sayi(s, "\"done\":"), n = sayi(s, "\"total\":"); String e = s.contains("\"e\":\"dates\"") ? "DATES" : s.contains("\"e\":\"admx\"") ? "ADMIXTURE" : s.contains("\"e\":\"qpa\"") ? "qpAdm Studio" : "Merge Studio"; bildirimMetni = e + (n > 0 ? String.format(Locale.US, " · %d%%", (int) Math.floor(100 * Math.min(1, d / n))) : "");
    try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(1, bildirim()); } catch (Throwable x) { }
  }
  private static double sayi(String s, String k) { int i = s.indexOf(k); if (i < 0) return -1; i += k.length(); int j = i; while (j < s.length() && "0123456789.eE+-".indexOf(s.charAt(j)) >= 0) j++; try { return Double.parseDouble(s.substring(i, j)); } catch (Exception e) { return -1; } }
  private Notification bildirim() { return bildirim("en".equals(dil()) ? "Computation in progress" : "Hesap sürüyor", bildirimMetni, true); }
  private Notification bildirim(String baslik, String metin, boolean suren) {
    boolean en = "en".equals(dil()); Notification.Builder b;
    try { Class<?> k = Class.forName("android.app.NotificationChannel"); Object c = k.getConstructor(String.class, CharSequence.class, int.class).newInstance(KANAL, en ? "Computation" : "Hesap", 2); NotificationManager.class.getMethod("createNotificationChannel", k).invoke(getSystemService(NOTIFICATION_SERVICE), c); b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(this, KANAL); } catch (Throwable t) { b = new Notification.Builder(this); }
    PendingIntent p = PendingIntent.getActivity(this, 0, new Intent(this, AnaEkran.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT);
    return b.setContentTitle(baslik).setContentText(metin).setSmallIcon(R.drawable.bildirim).setOngoing(suren).setAutoCancel(!suren).setOnlyAlertOnce(true).setContentIntent(p).build();
  }
  private String dil() { try { File f = new File(getFilesDir(), "dil"); return f.isFile() ? new String(oku(f), StandardCharsets.UTF_8).trim() : "en"; } catch (Exception e) { return "en"; } }
}
