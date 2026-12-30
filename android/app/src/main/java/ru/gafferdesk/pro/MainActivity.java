package ru.gafferdesk.pro;

import android.content.*;
import android.net.*;
import android.net.wifi.WifiManager;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import com.getcapacitor.BridgeActivity;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class MainActivity extends BridgeActivity {
    private WifiManager.MulticastLock lock;
    private NativeUdpBridge udp;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DmxUdpPlugin.class);
        super.onCreate(savedInstanceState);
        try {
            WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm != null) { lock = wm.createMulticastLock("GD"); lock.acquire(); }
        } catch (Exception ignored) {}
        if (bridge != null && bridge.getWebView() != null) {
            udp = new NativeUdpBridge(this, bridge.getWebView());
            bridge.getWebView().addJavascriptInterface(udp, "AndroidNativeUdp");
            udp.startRx();
        }
    }

    @Override
    public void onDestroy() {
        if (udp != null) udp.stop();
        if (lock != null && lock.isHeld()) try { lock.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }

    public static class NativeUdpBridge {
        private final Context ctx;
        private final WebView wv;
        private final ExecutorService ex = Executors.newSingleThreadExecutor();
        private DatagramSocket tx, rx;
        private volatile boolean run = false;
        private final AtomicInteger txC = new AtomicInteger(0), rxC = new AtomicInteger(0);
        private volatile String err = "";

        public NativeUdpBridge(Context c, WebView w) { ctx = c.getApplicationContext(); wv = w; }

        private void bindWifi(DatagramSocket s) {
            try {
                ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
                for (Network n : cm.getAllNetworks()) {
                    NetworkCapabilities cap = cm.getNetworkCapabilities(n);
                    if (cap != null && cap.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) { n.bindSocket(s); return; }
                }
            } catch (Exception ignored) {}
        }

        private synchronized DatagramSocket getTx() throws Exception {
            if (tx == null || tx.isClosed()) { tx = new DatagramSocket(); tx.setBroadcast(true); bindWifi(tx); }
            return tx;
        }

        public void startRx() {
            run = true;
            Thread t = new Thread(() -> {
                byte[] b = new byte[1024];
                while (run) {
                    try {
                        if (rx == null || rx.isClosed()) {
                            rx = new DatagramSocket(null); rx.setReuseAddress(true); rx.setBroadcast(true);
                            rx.bind(new InetSocketAddress(6454)); bindWifi(rx);
                        }
                        DatagramPacket p = new DatagramPacket(b, b.length);
                        rx.receive(p);
                        String ip = p.getAddress() != null ? p.getAddress().getHostAddress() : "";
                        if (p.getLength() > 0 && !ip.equals(wifiIp())) {
                            rxC.incrementAndGet();
                            byte[] c = new byte[p.getLength()]; System.arraycopy(b, 0, c, 0, c.length);
                            String js = "if(window.onAndroidUdpPacket)window.onAndroidUdpPacket('" + ip + "','" + Base64.encodeToString(c, Base64.NO_WRAP) + "');";
                            wv.post(() -> wv.evaluateJavascript(js, null));
                        }
                    } catch (Exception e) { try { Thread.sleep(400); } catch (Exception ignored) {} }
                }
            });
            t.setDaemon(true); t.start();
        }

        public void stop() {
            run = false;
            try { if (tx != null) tx.close(); } catch (Exception ignored) {}
            try { if (rx != null) rx.close(); } catch (Exception ignored) {}
        }

        private String wifiIp() {
            try {
                for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                    if (!ni.isUp() || ni.isLoopback()) continue;
                    String n = ni.getName().toLowerCase();
                    if (!n.contains("wlan") && !n.contains("wifi") && !n.contains("ap")) continue;
                    for (InetAddress a : Collections.list(ni.getInetAddresses()))
                        if (!a.isLoopbackAddress() && a instanceof Inet4Address) return a.getHostAddress();
                }
            } catch (Exception ignored) {}
            return "no-wifi";
        }

        @JavascriptInterface
        public String getStats() {
            String s = "IP: " + wifiIp() + " | TX: " + txC.get() + " | RX: " + rxC.get();
            return err.isEmpty() ? s : s + " (" + err + ")";
        }

        @JavascriptInterface
        public void saveFile(String fileName, String content) {
            new Handler(Looper.getMainLooper()).post(() -> {
                try {
                    byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
                        cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                        cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        Uri uri = ctx.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        if (uri != null) { try (OutputStream os = ctx.getContentResolver().openOutputStream(uri)) { os.write(bytes); } }
                    } else {
                        File dl = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        if (!dl.exists()) dl.mkdirs();
                        try (FileOutputStream fos = new FileOutputStream(new File(dl, fileName))) { fos.write(bytes); }
                    }
                    File tmp = new File(ctx.getCacheDir(), fileName);
                    try (FileOutputStream fos = new FileOutputStream(tmp)) { fos.write(bytes); }
                    Uri u = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", tmp);
                    Intent sh = new Intent(Intent.ACTION_SEND);
                    sh.setType("application/json");
                    sh.putExtra(Intent.EXTRA_STREAM, u);
                    sh.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    Toast.makeText(ctx, "Сохранено в Загрузки: " + fileName, Toast.LENGTH_LONG).show();
                    Intent ch = Intent.createChooser(sh, "Сохранить или отправить шоу");
                    ch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    ctx.startActivity(ch);
                } catch (Exception e) { Toast.makeText(ctx, "Ошибка: " + e.getMessage(), Toast.LENGTH_LONG).show(); }
            });
        }

        @JavascriptInterface
        public void sendPacket(String ip, int port, String b64, boolean bcast) {
            ex.execute(() -> {
                try {
                    byte[] d = Base64.decode(b64, Base64.DEFAULT);
                    DatagramSocket s = getTx(); bindWifi(s);
                    if (bcast) {
                        s.send(new DatagramPacket(d, d.length, InetAddress.getByName("255.255.255.255"), port));
                        for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                            if (!ni.isUp() || ni.isLoopback()) continue;
                            for (InterfaceAddress ia : ni.getInterfaceAddresses())
                                if (ia.getBroadcast() != null) s.send(new DatagramPacket(d, d.length, ia.getBroadcast(), port));
                        }
                    } else s.send(new DatagramPacket(d, d.length, InetAddress.getByName(ip), port));
                    txC.incrementAndGet(); err = "";
                } catch (Exception e) { err = String.valueOf(e.getMessage()); }
            });
        }
    }
}
