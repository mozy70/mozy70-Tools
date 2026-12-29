// mozy70 qpAdm and Academic Tools. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
package com.mozy70.tools;
import android.app.Service;
import android.content.Intent;
import android.os.Binder;
import android.os.IBinder;
/** Arayuz surecinde bos hizmet: hesap sirasinda on plandaki hesap hizmeti buna baglanir, boylece arayuz sureci de ayakta kalir. */
public class BagServisi extends Service {
  private final Binder b = new Binder();
  @Override public IBinder onBind(Intent i) { return b; }
}
