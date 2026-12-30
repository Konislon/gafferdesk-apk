package ru.gafferdesk.pro;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.DhcpInfo;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends BridgeActivity {
    private DatagramSocket txSock;
    private DatagramSocket rxSock;
    private WifiManager.MulticastLock mLock;
    private final ExecutorService exec = Executors.newSingleThreadExecutor();
    private volatile boolean rxRun = false;
    private volatile long txCnt = 0;
    private volatile long rxCnt = 0;
    private volatile String lastErr = "";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DmxUdpPlugin.class);
        super.onCreate(savedInstanceState);
        try {
            WebView wv = getBridge().getWebView();
            if (wv != null) wv.addJavascriptInterface(new DirectBridge(), "AndroidNativeUdp");
        } catch (Exception ignored) {}
    }

    private Network getWifiNet() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return null;
            for (Network n : cm.getAllNetworks()) {
                NetworkCapabilities c = cm.getNetworkCapabilities(n);
                if (c != null && (c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) return n;
            }
        } catch (Exception ignored) {}
        return null;
    }

    private String getGw() {
        try {
            WifiManager w = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (w != null) {
                DhcpInfo d = w.getDhcpInfo();
                if (d != null && d.gateway != 0) {
                    int g = d.gateway;
                    return (g & 0xFF) + "." + ((g >> 8) & 0xFF) + "." + ((g >> 16) & 0xFF) + "." + ((g >> 24) & 0xFF);
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    private void listenSock(final DatagramSocket s) {
        if (s == null) return;
        Thread t = new Thread(() -> {
            byte[] buf = new byte[2048];
            while (rxRun && !s.isClosed()) {
                try {
                    DatagramPacket p = new DatagramPacket(buf, buf.length);
                    s.receive(p);
                    rxCnt++;
                    byte[] sl = new byte[p.getLength()];
                    System.arraycopy(p.getData(), 0, sl, 0, p.getLength());
                    final String b64 = Base64.encodeToString(sl, Base64.NO_WRAP);
                    final String ip = p.getAddress().getHostAddress();
                    runOnUiThread(() -> {
                        try {
                            WebView wv = getBridge().getWebView();
                            if (wv != null) wv.evaluateJavascript("if(window.onAndroidUdpPacket) window.onAndroidUdpPacket('" + ip + "','" + b64 + "');", null);
                        } catch (Exception ignored) {}
                    });
                } catch (Exception ignored) {}
            }
        });
        t.setDaemon(true);
        t.start();
    }

    private synchronized void initSocks() throws Exception {
        WifiManager w = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (w != null && mLock == null) {
            mLock = w.createMulticastLock("GdArtNet");
            mLock.setReferenceCounted(false);
            mLock.acquire();
        }
        Network net = getWifiNet();
        if (txSock == null || txSock.isClosed()) {
            txSock = new DatagramSocket(null);
            txSock.setReuseAddress(true);
            txSock.setBroadcast(true);
            if (net != null) { try { net.bindSocket(txSock); } catch (Exception ignored) {} }
            txSock.bind(new InetSocketAddress(0));
            rxRun = true;
            listenSock(txSock);
        }
        if (rxSock == null || rxSock.isClosed()) {
            rxSock = new DatagramSocket(null);
            rxSock.setReuseAddress(true);
            rxSock.setBroadcast(true);
            if (net != null) { try { net.bindSocket(rxSock); } catch (Exception ignored) {} }
            try { rxSock.bind(new InetSocketAddress(6454)); } catch (Exception e) { rxSock.bind(new InetSocketAddress(0)); }
            rxRun = true;
            listenSock(rxSock);
        }
    }

    public class DirectBridge {
        @JavascriptInterface
        public void sendPacket(final String ip, final int port, final String b64, final boolean bcastAll) {
            exec.execute(() -> {
                try {
                    initSocks();
                    byte[] data = Base64.decode(b64, Base64.DEFAULT);
                    Set<String> targets = new HashSet<>();
                    if (ip != null && !ip.trim().isEmpty() && !"255.255.255.255".equals(ip.trim())) targets.add(ip.trim());
                    String gw = getGw();
                    if (gw != null && !"0.0.0.0".equals(gw)) targets.add(gw);
                    if (bcastAll || "255.255.255.255".equals(ip)) {
                        targets.add("255.255.255.255");
                        for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                            if (!ni.isUp() || ni.isLoopback()) continue;
                            for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                                if (ia.getBroadcast() != null) targets.add(ia.getBroadcast().getHostAddress());
                            }
                        }
                    }
                    for (String tIp : targets) {
                        try {
                            txSock.send(new DatagramPacket(data, data.length, InetAddress.getByName(tIp), port));
                            txCnt++;
                        } catch (Exception ignored) {}
                    }
                    lastErr = "";
                } catch (Exception e) {
                    lastErr = e.getClass().getSimpleName() + ": " + e.getMessage();
                }
            });
        }

        @JavascriptInterface
        public String getStats() {
            StringBuilder sb = new StringBuilder();
            try {
                for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                    if (!ni.isUp() || ni.isLoopback()) continue;
                    for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                        if (ia.getAddress() != null && ia.getAddress().getHostAddress().contains(".")) {
                            if (sb.length() > 0) sb.append(", ");
                            sb.append(ia.getAddress().getHostAddress());
                        }
                    }
                }
            } catch (Exception ignored) {}
            String gw = getGw();
            return (sb.length() > 0 ? sb.toString() : "Нет Wi-Fi IP") + (gw != null ? " (GW:" + gw + ")" : "") + " | TX:" + txCnt + " RX:" + rxCnt + (lastErr.isEmpty() ? "" : " | ERR:" + lastErr);
        }
    }
}
