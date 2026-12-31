package ru.gafferdesk.pro;
import android.content.Context;import android.net.wifi.WifiManager;import android.os.Bundle;import android.util.Base64;
import android.webkit.JavascriptInterface;import android.webkit.WebView;import com.getcapacitor.BridgeActivity;
import java.net.*;import java.util.Collections;import java.util.concurrent.*;
public class MainActivity extends BridgeActivity {
  private DatagramSocket sock; private WifiManager.MulticastLock lock;
  private final ExecutorService ex = Executors.newSingleThreadExecutor();
  private volatile boolean run = false; private long tx=0,rx=0; private String err="OK";
  @Override public void onCreate(Bundle s) {
    super.onCreate(s);
    try { WifiManager w=(WifiManager)getApplicationContext().getSystemService(Context.WIFI_SERVICE);
      if(w!=null){lock=w.createMulticastLock("gd_artnet");lock.setReferenceCounted(true);lock.acquire();} } catch(Exception ignored){}
    startUdp(); WebView wv=getBridge().getWebView();
    if(wv!=null) wv.addJavascriptInterface(new UdpBridge(),"AndroidNativeUdp");
  }
  private synchronized void startUdp() {
    try { if(sock!=null&&!sock.isClosed())return; sock=new DatagramSocket(null); sock.setReuseAddress(true); sock.setBroadcast(true); sock.bind(new InetSocketAddress(6454)); run=true;
      Thread t=new Thread(()->{ byte[] b=new byte[1024]; while(run&&sock!=null&&!sock.isClosed()){ try {
        DatagramPacket p=new DatagramPacket(b,b.length); sock.receive(p); int l=p.getLength();
        if(l>0){ rx++; byte[] sl=new byte[l]; System.arraycopy(p.getData(),0,sl,0,l);
          final String b64=Base64.encodeToString(sl,Base64.NO_WRAP), ip=p.getAddress()!=null?p.getAddress().getHostAddress():"0.0.0.0";
          runOnUiThread(()->{ WebView wv=getBridge()!=null?getBridge().getWebView():null; if(wv!=null) wv.evaluateJavascript("window.onAndroidUdpPacket?.('"+ip+"','"+b64+"');",null); }); }
      } catch(Exception e){ if(run)err=e.getMessage(); } } }); t.setDaemon(true); t.start();
    } catch(Exception e){ err="Bind6454:"+e.getMessage(); try{sock=new DatagramSocket();sock.setBroadcast(true);}catch(Exception ignored){} }
  }
  @Override public void onDestroy() { run=false; ex.shutdownNow(); try{if(lock!=null&&lock.isHeld())lock.release();if(sock!=null)sock.close();}catch(Exception ignored){} super.onDestroy(); }
  public class UdpBridge {
    @JavascriptInterface public void sendPacket(String ip,int port,String b64,boolean bc) {
      ex.execute(()->{ try{ if(sock==null||sock.isClosed())startUdp(); byte[] d=Base64.decode(b64,Base64.DEFAULT); sock.send(new DatagramPacket(d,d.length,InetAddress.getByName(ip),port)); tx++; }catch(Exception e){err=e.getMessage();} });
    }
    @JavascriptInterface public String getStats() {
      String wip="no-wifi"; try{ for(NetworkInterface i:Collections.list(NetworkInterface.getNetworkInterfaces())){ if(!i.isUp()||i.isLoopback())continue;
        for(InetAddress a:Collections.list(i.getInetAddresses())){ String s=a.getHostAddress(); if(s!=null&&s.indexOf(':')<0&&!s.startsWith("127.")){wip=s;break;} } } }catch(Exception ignored){}
      return "IP:"+wip+" | TX:"+tx+" RX:"+rx+" ("+err+")";
    }
  }
}

