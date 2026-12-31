package ru.gafferdesk.pro;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.util.Collections;

public class MainActivity extends BridgeActivity {
    private DatagramSocket udpSocket;
    private volatile boolean running = false;
    private long txCount = 0;
    private long rxCount = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        initUdp();
        WebView wv = getBridge().getWebView();
        if (wv != null) {
            wv.addJavascriptInterface(new UdpBridge(), "AndroidNativeUdp");
        }
    }

    private void initUdp() {
        try {
            if (udpSocket != null && !udpSocket.isClosed()) return;
            udpSocket = new DatagramSocket(null);
            udpSocket.setReuseAddress(true);
            udpSocket.setBroadcast(true);
            udpSocket.bind(new InetSocketAddress(6454));
            running = true;
            Thread rx = new Thread(() -> {
                byte[] buf = new byte[1024];
                while (running && udpSocket != null && !udpSocket.isClosed()) {
                    try {
                        DatagramPacket pkt = new DatagramPacket(buf, buf.length);
                        udpSocket.receive(pkt);
                        int len = pkt.getLength();
                        if (len > 0) {
                            rxCount++;
                            byte[] data = new byte[len];
                            System.arraycopy(pkt.getData(), 0, data, 0, len);
                            final String b64 = Base64.encodeToString(data, Base64.NO_WRAP);
                            final String src = pkt.getAddress() != null ? pkt.getAddress().getHostAddress() : "0.0.0.0";
                            runOnUiThread(() -> {
                                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                                if (wv != null) {
                                    wv.evaluateJavascript("if(window.onAndroidUdpPacket)window.onAndroidUdpPacket('" + src + "','" + b64 + "');", null);
                                }
                            });
                        }
                    } catch (Exception ignored) {}
                }
            });
            rx.setDaemon(true);
            rx.start();
        } catch (Exception e) {
            try {
                udpSocket = new DatagramSocket();
                udpSocket.setBroadcast(true);
            } catch (Exception ignored) {}
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        if (udpSocket != null) {
            try { udpSocket.close(); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }

    public class UdpBridge {
        @JavascriptInterface
        public void sendPacket(String ip, int port, String base64Data, boolean broadcastAll) {
            new Thread(() -> {
                try {
                    if (udpSocket == null || udpSocket.isClosed()) initUdp();
                    byte[] raw = Base64.decode(base64Data, Base64.DEFAULT);
                    InetAddress target = InetAddress.getByName(broadcastAll ? "255.255.255.255" : ip);
                    udpSocket.send(new DatagramPacket(raw, raw.length, target, port));
                    txCount++;
                } catch (Exception ignored) {}
            }).start();
        }

        @JavascriptInterface
        public String getStats() {
            String ipStr = "0.0.0.0";
            try {
                for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                    if (!ni.isUp() || ni.isLoopback()) continue;
                    for (InetAddress ia : Collections.list(ni.getInetAddresses())) {
                        String s = ia.getHostAddress();
                        if (s != null && s.indexOf(':') < 0 && !s.startsWith("127.")) {
                            ipStr = s;
                            break;
                        }
                    }
                }
            } catch (Exception ignored) {}
            return "IP: " + ipStr + " | TX: " + txCount + " | RX: " + rxCount;
        }
    }
}

