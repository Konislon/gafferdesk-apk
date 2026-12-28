package ru.gafferdesk.pro;

import android.util.Base64;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;

@CapacitorPlugin(name = "DmxUdp")
public class DmxUdpPlugin extends Plugin {
    private DatagramSocket socket;

    @PluginMethod
    public void send(PluginCall call) {
        String ip = call.getString("ip", "192.168.4.1");
        int port = call.getInt("port", 6454);
        String b64 = call.getString("data", "");
        try {
            if (socket == null || socket.isClosed()) {
                socket = new DatagramSocket();
                socket.setBroadcast(true);
            }
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            InetAddress addr = InetAddress.getByName(ip);
            DatagramPacket pkt = new DatagramPacket(bytes, bytes.length, addr, port);
            socket.send(pkt);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
