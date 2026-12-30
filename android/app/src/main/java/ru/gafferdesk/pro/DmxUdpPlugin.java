package ru.gafferdesk.pro;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.DhcpInfo;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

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

@CapacitorPlugin(name = "DmxUdp")
public class DmxUdpPlugin extends Plugin {
    private DatagramSocket txSocket;
    private DatagramSocket rxSocket;
    private WifiManager.MulticastLock multicastLock;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile boolean listening = false;
    private long txCount = 0;
    private long rxCount = 0;

    @Override
    public void load() {
        super.load();
        acquireMulticastLock();
        try { ensureSockets(); } catch (Exception ignored) {}
    }

    private void acquireMulticastLock() {
        try {
            WifiManager wifi = (WifiManager) getContext().getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wifi != null && multicastLock == null) {
                multicastLock = wifi.createMulticastLock("GafferDeskArtNetLock");
                multicastLock.setReferenceCounted(false);
                multicastLock.acquire();
            }
        } catch (Exception ignored) {}
    }

    private Network findWifiNetwork() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return null;
            for (Network net : cm.getAllNetworks()) {
                NetworkCapabilities caps = cm.getNetworkCapabilities(net);
                if (caps != null && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                        || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) {
                    return net;
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    private String getWifiGatewayIp() {
        try {
            WifiManager wifi = (WifiManager) getContext().getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wifi != null) {
                DhcpInfo dhcp = wifi.getDhcpInfo();
                if (dhcp != null && dhcp.gateway != 0) {
                    int g = dhcp.gateway;
                    return (g & 0xFF) + "." + ((g >> 8) & 0xFF) + "." + ((g >> 16) & 0xFF) + "." + ((g >> 24) & 0xFF);
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    private void startReceiverThread(final DatagramSocket sock, String name) {
        if (sock == null) return;
        Thread t = new Thread(() -> {
            byte[] buf = new byte[2048];
            while (listening && !sock.isClosed()) {
                try {
                    DatagramPacket pkt = new DatagramPacket(buf, buf.length);
                    sock.receive(pkt);
                    rxCount++;
                    byte[] slice = new byte[pkt.getLength()];
                    System.arraycopy(pkt.getData(), 0, slice, 0, pkt.getLength());
                    JSObject ev = new JSObject();
                    ev.put("ip", pkt.getAddress().getHostAddress());
                    ev.put("port", pkt.getPort());
                    ev.put("data", Base64.encodeToString(slice, Base64.NO_WRAP));
                    notifyListeners("udpPacket", ev);
                } catch (Exception ignored) {}
            }
        }, name);
        t.setDaemon(true);
        t.start();
    }

    private synchronized void ensureSockets() throws Exception {
        Network wifiNet = findWifiNetwork();
        boolean needStartRx = false;

        if (txSocket == null || txSocket.isClosed()) {
            txSocket = new DatagramSocket(null);
            txSocket.setReuseAddress(true);
            txSocket.setBroadcast(true);
            if (wifiNet != null) {
                try { wifiNet.bindSocket(txSocket); } catch (Exception ignored) {}
            }
            txSocket.bind(new InetSocketAddress(0));
            needStartRx = true;
        }
        if (rxSocket == null || rxSocket.isClosed()) {
            rxSocket = new DatagramSocket(null);
            rxSocket.setReuseAddress(true);
            rxSocket.setBroadcast(true);
            if (wifiNet != null) {
                try { wifiNet.bindSocket(rxSocket); } catch (Exception ignored) {}
            }
            try { rxSocket.bind(new InetSocketAddress(6454)); } catch (Exception e) { rxSocket.bind(new InetSocketAddress(0)); }
            needStartRx = true;
        }
        if (!listening || needStartRx) {
            listening = true;
            startReceiverThread(txSocket, "ArtNetTxPortRx");
            startReceiverThread(rxSocket, "ArtNet6454Rx");
        }
    }

    private Set<String> getAllSmartTargets(String customIp, boolean includeBroadcasts) {
        Set<String> list = new HashSet<>();
        if (customIp != null && !customIp.trim().isEmpty() && !"255.255.255.255".equals(customIp.trim())) {
            list.add(customIp.trim());
        }
        String gw = getWifiGatewayIp();
        if (gw != null && !"0.0.0.0".equals(gw)) {
            list.add(gw);
        }
        if (includeBroadcasts) {
            list.add("255.255.255.255");
            try {
                for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                    if (!ni.isUp() || ni.isLoopback()) continue;
                    for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                        if (ia.getBroadcast() != null) list.add(ia.getBroadcast().getHostAddress());
                    }
                }
            } catch (Exception ignored) {}
        }
        return list;
    }

    @PluginMethod
    public void getNetInfo(PluginCall call) {
        StringBuilder ips = new StringBuilder();
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                    if (ia.getAddress() != null && ia.getAddress().getHostAddress().contains(".")) {
                        if (ips.length() > 0) ips.append(", ");
                        ips.append(ia.getAddress().getHostAddress());
                    }
                }
            }
        } catch (Exception e) {
            ips.append("ERR: ").append(e.getMessage());
        }
        String gw = getWifiGatewayIp();
        JSObject res = new JSObject();
        res.put("localIps", (ips.length() > 0 ? ips.toString() : "Нет Wi-Fi IP") + (gw != null ? " (GW: " + gw + ")" : ""));
        res.put("txCount", txCount);
        res.put("rxCount", rxCount);
        call.resolve(res);
    }

    @PluginMethod
    public void send(PluginCall call) {
        final String ip = call.getString("ip", "192.168.4.1");
        final int port = call.getInt("port", 6454);
        final String b64 = call.getString("data", "");
        final boolean allBcast = call.getBoolean("broadcastAll", false);

        executor.execute(() -> {
            try {
                acquireMulticastLock();
                ensureSockets();
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                Set<String> targets = getAllSmartTargets(ip, allBcast);
                int sent = 0;
                for (String tIp : targets) {
                    try {
                        txSocket.send(new DatagramPacket(bytes, bytes.length, InetAddress.getByName(tIp), port));
                        sent++;
                    } catch (Exception ignored) {}
                }
                txCount += sent;
                JSObject res = new JSObject();
                res.put("txCount", txCount);
                res.put("rxCount", rxCount);
                res.put("target", String.join(", ", targets));
                call.resolve(res);
            } catch (Exception e) {
                if (txSocket != null) { try { txSocket.close(); } catch (Exception ignored) {} txSocket = null; }
                call.reject(e.getClass().getSimpleName() + ": " + e.getMessage());
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        listening = false;
        if (txSocket != null && !txSocket.isClosed()) txSocket.close();
        if (rxSocket != null && !rxSocket.isClosed()) rxSocket.close();
        if (multicastLock != null && multicastLock.isHeld()) multicastLock.release();
        super.handleOnDestroy();
    }
}
