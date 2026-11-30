with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace initTransport with multi-network auto-detection
old_transport = """  function initTransport() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    let wsUrl = `${protocol}//${location.host}/ws`;
    if (location.port === '' || location.protocol === 'file:') {
      wsUrl = 'ws://localhost:5174';
    }

    console.log('[Transport] Connecting to', wsUrl);
    try {
      ws = new WebSocket(wsUrl);"""

new_transport = """  function getRelayEndpoints() {
    const isCapacitor = (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || 
                        location.protocol === 'capacitor:' || 
                        (location.hostname === 'localhost' && /Android|iPhone|Mobile/i.test(navigator.userAgent));
    
    const customHost = localStorage.getItem('jchatt_server_host');
    if (customHost) {
      return { ws: `ws://${customHost}/ws`, http: `http://${customHost}` };
    }

    if (isCapacitor) {
      return { ws: 'ws://192.168.1.107:5174', http: 'http://192.168.1.107:5174' };
    }

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const httpProtocol = location.protocol === 'https:' ? 'https:' : 'http:';
    if (location.host) {
      return { ws: `${protocol}//${location.host}/ws`, http: `${httpProtocol}//${location.host}` };
    }
    return { ws: 'ws://192.168.1.107:5174', http: 'http://192.168.1.107:5174' };
  }

  function initTransport() {
    const endpoints = getRelayEndpoints();
    const wsUrl = endpoints.ws;

    console.log('[Transport] Connecting to', wsUrl);
    try {
      ws = new WebSocket(wsUrl);"""

assert old_transport in text, "old_transport not found"
text = text.replace(old_transport, new_transport)

# Also update fetch in pollOfflineMailbox and sendPacket to use endpoints.http
old_poll = "const res = await fetch('/api/message/poll?peerId=' + encodeURIComponent(CURRENT_USER.h));"
new_poll = "const res = await fetch(getRelayEndpoints().http + '/api/message/poll?peerId=' + encodeURIComponent(CURRENT_USER.h));"
text = text.replace(old_poll, new_poll)

old_send = "fetch('/api/message/send', {"
new_send = "fetch(getRelayEndpoints().http + '/api/message/send', {"
text = text.replace(old_send, new_send)

with open('build_clean_master.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Successfully updated network transport in build_clean_master.py!")
