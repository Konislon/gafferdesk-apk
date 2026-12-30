package ru.gafferdesk.pro;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Build;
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
import java.util.Enumeration;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "DmxUdp")
public class DmxUdpPlugin extends Plugin {
    private DatagramSocket socket;
    private WifiManager.MulticastLock multicastLock;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile boolean listening = false;
    private Network boundNetwork = null;

    @Override
    public void load() {
        super.load();
        acquireMulticastLock();
        ensureSocket();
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

    private Network findWifiOrEthernetNetwork() {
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

    private void bindSocketToWifi(DatagramSocket sock) {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            Network net = findWifiOrEthernetNetwork();
            if (net != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && cm != null && !net.equals(boundNetwork)) {
                    cm.bindProcessToNetwork(net);
                    boundNetwork = net;
                }
                net.bindSocket(sock);
            }
        } catch (Exception ignored) {}
    }

    private synchronized void ensureSocket() {
        try {
            Network curNet = findWifiOrEthernetNetwork();
            if (socket != null && !socket.isClosed() && curNet != null && !curNet.equals(boundNetwork)) {
                try { socket.close(); } catch (Exception ignored) {}
                socket = null;
            }
            if (socket == null || socket.isClosed()) {
                socket = new DatagramSocket(null);
                socket.setReuseAddress(true);
                socket.setBroadcast(true);
                // ВАЖНО: привязываем к Wi-Fi/Ethernet ДО вызова bind()
                bindSocketToWifi(socket);
                try {
                    socket.bind(new InetSocketAddress(6454));
                } catch (Exception e) {
                    socket.bind(new InetSocketAddress(0));
                }
            }
            if (!listening) {
                listening = true;
                Thread rxThread = new Thread(() -> {
                    byte[] buf = new byte[2048];
                    while (listening && socket != null && !socket.isClosed()) {
                        try {
                            DatagramPacket pkt = new DatagramPacket(buf, buf.length);
                            socket.receive(pkt);
                            byte[] slice = new byte[pkt.getLength()];
                            System.arraycopy(pkt.getData(), 0, slice, 0, pkt.getLength());
                            JSObject ev = new JSObject();
                            ev.put("ip", pkt.getAddress().getHostAddress());
                            ev.put("port", pkt.getPort());
                            ev.put("data", Base64.encodeToString(slice, Base64.NO_WRAP));
                            notifyListeners("udpPacket", ev);
                        } catch (Exception ignored) {}
                    }
                }, "ArtNetRxThread");
                rxThread.setDaemon(true);
                rxThread.start();
            }
        } catch (Exception ignored) {}
    }

    private Set<String> getTargetAddresses(String customIp, boolean includeBroadcasts) {
        Set<String> list = new HashSet<>();
        if (customIp != null && !customIp.trim().isEmpty()) {
            list.add(customIp.trim());
        }
        if (includeBroadcasts) {
            list.add("255.255.255.255");
            try {
                Enumeration<NetworkInterface> interfaces = NetworkInterface.getNetworkInterfaces();
                for (NetworkInterface ni : Collections.list(interfaces)) {
                    if (!ni.isUp() || ni.isLoopback()) continue;
                    for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                        InetAddress bcast = ia.getBroadcast();
                        if (bcast != null) list.add(bcast.getHostAddress());
                    }
                }
            } catch (Exception ignored) {}
        }
        return list;
    }

    @PluginMethod
    public void send(PluginCall call) {
        final String ip = call.getString("ip", "255.255.255.255");
        final int port = call.getInt("port", 6454);
        final String b64 = call.getString("data", "");
        final boolean allBcast = call.getBoolean("broadcastAll", true);

        executor.execute(() -> {
            try {
                acquireMulticastLock();
                ensureSocket();
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                Set<String> targets = getTargetAddresses(ip, allBcast);
                for (String tIp : targets) {
                    try {
                        InetAddress addr = InetAddress.getByName(tIp);
                        socket.send(new DatagramPacket(bytes, bytes.length, addr, port));
                    } catch (Exception ignored) {}
                }
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        listening = false;
        if (socket != null && !socket.isClosed()) socket.close();
        if (multicastLock != null && multicastLock.isHeld()) multicastLock.release();
        super.handleOnDestroy();
    }
}
