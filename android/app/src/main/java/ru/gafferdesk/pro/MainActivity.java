package ru.gafferdesk.pro;

import android.content.Context;
import android.net.*;
import android.net.wifi.WifiManager;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import com.getcapacitor.BridgeActivity;
import java.net.*;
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
