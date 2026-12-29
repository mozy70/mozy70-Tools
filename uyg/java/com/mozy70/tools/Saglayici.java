// mozy70 qpAdm and Academic Tools - panoya kopyalanan ve paylasilan dosyalar. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Binder;
import android.os.ParcelFileDescriptor;
import android.os.Process;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;
import java.util.Locale;
/** Disariya kapali saglayici: baska uygulama yalniz panodan ya da paylasimla kendisine izin verilen tek dosyayi okur. */
public class Saglayici extends ContentProvider {
  private static final String YET = "com.mozy70.tools.dosya";
  static File kok(Context c) { return new File(c.getCacheDir(), "paylas"); }
  static Uri adres(File f) { return new Uri.Builder().scheme("content").authority(YET).appendPath(f.getParentFile().getName()).appendPath(f.getName()).build(); }
  private File dosya(Uri u) { List<String> p = u.getPathSegments(); if (p.size() != 2 || !p.get(0).matches("[0-9]+") || p.get(1).contains("/") || p.get(1).contains("..")) return null; File f = new File(new File(kok(getContext()), p.get(0)), p.get(1)); return f.isFile() ? f : null; }
  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { String a = u.getLastPathSegment(); int i = a == null ? -1 : a.lastIndexOf('.'); String m = i < 0 ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(a.substring(i + 1).toLowerCase(Locale.ROOT)); return m == null ? "application/octet-stream" : m; }
  @Override public Cursor query(Uri u, String[] s, String w, String[] a, String o) { File f = dosya(u); if (s == null) s = new String[] {"_display_name", "_size"}; MatrixCursor c = new MatrixCursor(s, 1); if (f != null) { Object[] r = new Object[s.length]; for (int i = 0; i < s.length; i++) r[i] = "_display_name".equals(s[i]) ? f.getName() : "_size".equals(s[i]) ? (Object) Long.valueOf(f.length()) : null; c.addRow(r); } return c; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mod) throws FileNotFoundException { File f = dosya(u); if (f == null || !"r".equals(mod)) throw new FileNotFoundException(); int k = Binder.getCallingUid(); if (k != Process.myUid()) { Kayit.ac(getContext(), "arayuz"); Kayit.yaz("dosya okundu: " + f.getName() + " <- " + getContext().getPackageManager().getNameForUid(k)); } return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY); }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
