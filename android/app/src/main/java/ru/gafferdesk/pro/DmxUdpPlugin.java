package ru.gafferdesk.pro;

import android.content.Context;
import android.net.ConnectivityManager;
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

    private void bindToLocalWifiOrEthernet(DatagramSocket sock) {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return;
            for (Network net : cm.getAllNetworks()) {
                NetworkCapabilities caps = cm.getNetworkCapabilities(net);
                if (caps != null && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                        || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))) {
                    net.bindSocket(sock);
                    return;
                }
            }
        } catch (Exception ignored) {}
    }

    private synchronized void ensureSocket() {
        try {
            if (socket == null || socket.isClosed()) {
                socket = new DatagramSocket(null);
                socket.setReuseAddress(true);
                socket.setBroadcast(true);
                try {
                    socket.bind(new InetSocketAddress(6454));
                } catch (Exception e) {
                    socket.bind(new InetSocketAddress(0));
                }
                bindToLocalWifiOrEthernet(socket);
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

    private Set<String> getLocalBroadcasts() {
        Set<String> list = new HashSet<>();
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
        return list;
    }

    @PluginMethod
    public void send(PluginCall call) {
        final String ip = call.getString("ip", "255.255.255.255");
        final int port = call.getInt("port", 6454);
        final String b64 = call.getString("data", "");
        final boolean allBcast = call.getBoolean("broadcastAll", false);

        executor.execute(() -> {
            try {
                acquireMulticastLock();
                ensureSocket();
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);

                if (allBcast || "255.255.255.255".equals(ip)) {
                    for (String bIp : getLocalBroadcasts()) {
                        try {
                            InetAddress addr = InetAddress.getByName(bIp);
                            socket.send(new DatagramPacket(bytes, bytes.length, addr, port));
                        } catch (Exception ignored) {}
                    }
                } else {
                    InetAddress addr = InetAddress.getByName(ip);
                    socket.send(new DatagramPacket(bytes, bytes.length, addr, port));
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
