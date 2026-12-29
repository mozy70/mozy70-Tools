// mozy70 qpAdm and Academic Tools - yerel motorlar. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
/** Dort C++ motoru: 0 dates, 1 admx, 2 qpa, 3 ams. Yalniz hesap surecinde yuklenir. */
final class Motor {
  private Motor() { }
  static final String[] AD = {"dates", "admx", "qpa", "ams"};
  static String hata = null;
  static { try { System.loadLibrary("mozy70"); } catch (Throwable t) { hata = String.valueOf(t); } }
  static native void basla(int isParcacigi);
  static native byte[] al();
  static native void ekle(int e, int fd, long boy, byte[] ad);
  static native void birak(int e, int no);
  static native void komut(int e, long g, long w, byte[] json);
  static native void iptal(int e);
  static int no(String s) { for (int i = 0; i < AD.length; i++) if (AD[i].equals(s)) return i; return -1; }
}
