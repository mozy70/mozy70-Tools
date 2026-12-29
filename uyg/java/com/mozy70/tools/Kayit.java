// mozy70 qpAdm and Academic Tools. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.content.Context;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
/** Hata kaydi: files/hata_<surec>.txt, en cok 200 KB. Kullanici ayarlardan kendisi paylasir; hicbir yere gonderilmez. */
final class Kayit {
  private Kayit() { }
  private static File f = null;
  static synchronized void ac(Context c, String surec) {
    if (f != null) return; f = new File(c.getFilesDir(), "hata_" + surec + ".txt"); if (f.length() > 200000) f.delete();
    final Thread.UncaughtExceptionHandler e = Thread.getDefaultUncaughtExceptionHandler();
    Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() { public void uncaughtException(Thread t, Throwable x) { yaz("COKME " + t.getName(), x); if (e != null) e.uncaughtException(t, x); } });
  }
  static synchronized void yaz(String s) { android.util.Log.w("mozy70", s); if (f == null) return; try { if (f.length() > 400000) f.delete(); FileOutputStream o = new FileOutputStream(f, true); o.write((new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date()) + "  " + s + "\n").getBytes(StandardCharsets.UTF_8)); o.close(); } catch (Exception e) { } }
  static void yaz(String s, Throwable t) { StringWriter w = new StringWriter(); t.printStackTrace(new PrintWriter(w)); yaz(s + ": " + w); }
  static String oku(Context c) { StringBuilder s = new StringBuilder(); for (String a : new String[] {"arayuz", "hesap"}) { File g = new File(c.getFilesDir(), "hata_" + a + ".txt"); s.append("--- ").append(a).append('\n'); if (g.exists()) try { FileInputStream i = new FileInputStream(g); byte[] b = new byte[(int) Math.min(g.length(), 60000)]; long at = g.length() - b.length; if (at > 0) i.skip(at); int n = 0, k; while (n < b.length && (k = i.read(b, n, b.length - n)) > 0) n += k; i.close(); s.append(new String(b, 0, n, StandardCharsets.UTF_8)); } catch (Exception e) { s.append(e); } s.append('\n'); } return s.toString(); }
}
