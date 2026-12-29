// Blackbox Field Guide — Real-World Security, Networking, Packet, Terminal & Python Curriculum
window.BLACKBOX_DATA = {
  tracks: {
    networking: "Networking & Packets",
    terminal: "Terminal & Tools",
    python: "Python",
    secops: "Offense & Defense",
    hardware: "Hardware & Physical"
  },

  lessons: [
    {
      id: "net-tcp-handshake",
      track: "networking",
      title: "TCP 3-Way Handshake & How Ports Actually Work",
      summary: "What actually crosses the wire when you connect to a server — and how nmap tells open vs closed vs filtered.",
      points: [
        "An IP address gets your packet to the right machine; a Port (0–65535) hands it to the exact program listening there (e.g., 80/443 web, 22 SSH, 53 DNS, 8888 local range).",
        "TCP builds a reliable session in 3 packets: SYN (client asks to connect) → SYN-ACK (server says port is open) → ACK (client confirms).",
        "If a port is closed, the server replies with RST (Reset). If a firewall drops your packet silently, you get nothing back (nmap calls this 'filtered').",
        "UDP (like DNS port 53) sends packets with no handshake — faster, no built-in receipt."
      ],
      codeLabel: "Real tcpdump Output — Local TCP Handshake on Port 8888",
      code: `11:02:14.101 IP 127.0.0.1.54321 > 127.0.0.1.8888: Flags [S], seq 1000, length 0
11:02:14.101 IP 127.0.0.1.8888 > 127.0.0.1.54321: Flags [S.], seq 2000, ack 1001, length 0
11:02:14.101 IP 127.0.0.1.54321 > 127.0.0.1.8888: Flags [.], ack 2001, length 0`,
      tryCmd: "nmap -sV -p 8888 127.0.0.1"
    },
    {
      id: "net-http-anatomy",
      track: "networking",
      title: "Reading Raw HTTP Requests & Responses",
      summary: "Every web bug bounty happens inside HTTP text. Learn to read every line raw without guessing.",
      points: [
        "An HTTP Request has 4 parts: Request Line (GET /api/orders/101 HTTP/1.1), Headers (Host, Cookie, Authorization, User-Agent), a blank line, and an optional Body (POST JSON/form data).",
        "An HTTP Response has: Status Line (HTTP/1.1 200 OK), Response Headers (Server, Set-Cookie, Content-Type, Location), a blank line, and the Response Body.",
        "Status families: 2xx = succeeded, 3xx = redirect (check Location header!), 4xx = client/auth error (401 unauthenticated, 403 forbidden, 404 not found), 5xx = server crashed (huge clue when testing SQLi/input bugs)."
      ],
      codeLabel: "Raw HTTP Request & Response (curl -i)",
      code: `GET /api/orders/101 HTTP/1.1
Host: 127.0.0.1:8888
Cookie: session=eyJ1c2VyIjogImFsZXgiLCAicm9sZSI6ICJ1c2VyIn0=

HTTP/1.1 200 OK
Server: BlackboxRange/1.0 Python/3.14
Content-Type: application/json
X-Debug-Hint: internal-v1

{"order_id": 101, "owner": "alex", "total": 49.99}`,
      tryCmd: "curl -i http://127.0.0.1:8888/"
    },
    {
      id: "net-dns-ip-cidr",
      track: "networking",
      title: "IP Addresses, Private Ranges, Loopback & DNS",
      summary: "Know immediately whether an IP is your own laptop, your home hotspot, or a public internet server.",
      points: [
        "Loopback (127.0.0.1 / localhost): Traffic never leaves your Mac. Safe for local labs — nobody on Wi-Fi or the internet can reach a server bound strictly to 127.0.0.1.",
        "RFC 1918 Private Ranges (never routable on the public internet): 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.",
        "CIDR notation (/24, /16) tells you how many bits are fixed for the network. A /24 (e.g., 192.168.1.0/24) has 254 usable host IPs (.1 to .254).",
        "DNS (port 53) translates human domain names into IPs. In recon, DNS records (A, CNAME, TXT, MX) reveal cloud providers, mail servers, and forgotten subdomains."
      ],
      codeLabel: "Checking DNS & Listening Sockets on macOS",
      code: `# See what IP a domain resolves to
dig +short example.com A

# See which ports YOUR Mac is currently listening on (Blue Team check!)
lsof -nP -iTCP -sTCP:LISTEN`,
      tryCmd: "lsof -nP -iTCP -sTCP:LISTEN"
    },
    {
      id: "term-curl-nmap",
      track: "terminal",
      title: "curl & nmap: Seeing What the Browser Hides",
      summary: "Browsers silently follow redirects, hide headers, and format HTML. Your terminal shows the raw truth.",
      points: [
        "curl -i shows response headers + body. curl -v shows the full TLS handshake + your outgoing request headers + server response.",
        "curl -X POST -H 'Content-Type: application/json' -d '{\"user\":\"alex\"}' lets you craft exact API calls without touching a browser.",
        "nmap -sV probes open ports to identify the exact software version running behind them.",
        "Rule of thumb: ONLY run nmap against 127.0.0.1, your own devices, or explicit in-scope bug bounty targets that allow scanning."
      ],
      codeLabel: "Essential Terminal Recon Commands",
      code: `# Show status + headers + body
curl -i http://127.0.0.1:8888/robots.txt

# Send a custom Cookie header
curl -i -H "Cookie: session=eyJ1c2VyIjogImFsZXgiLCAicm9sZSI6ICJhZG1pbiJ9" http://127.0.0.1:8888/api/admin

# Check exact service banner on local range
nmap -sV -p 8888 127.0.0.1`,
      tryCmd: "curl -i http://127.0.0.1:8888/robots.txt"
    },
    {
      id: "term-wireshark-logs",
      track: "terminal",
      title: "Reading Packets (tcpdump / Wireshark) & Server Logs",
      summary: "Defense starts with reading raw evidence: live packets on the wire and timestamped server access logs.",
      points: [
        "tcpdump captures raw packets from your terminal into a .pcap file you can open in Wireshark later. On macOS, loopback traffic uses interface lo0.",
        "Wireshark display filters narrow thousands of packets down to the exact event: http, tcp.port == 8888, http.response.code == 401, ip.addr == 10.0.0.5.",
        "In server access logs, look for patterns: rapid 404 bursts (directory scanning), repeated 401s on /login (brute force), sequential IDs (/orders/101, 102, 103 = IDOR scraping), or SQL characters (%27, UNION, OR 1=1)."
      ],
      codeLabel: "Capture Local Lab Traffic + Grep Logs for Suspicious Activity",
      code: `# Capture local range packets to a pcap file (Ctrl+C to stop)
sudo tcpdump -i lo0 -w ~/Blackbox/PCAPs/range.pcap port 8888

# Find all 401/403/500 responses in your range access log
grep -E " (401|403|500) " ~/Blackbox/Labs/access.log`,
      tryCmd: "tail -n 20 ~/Blackbox/Labs/access.log"
    },
    {
      id: "py-http-requests",
      track: "python",
      title: "Python Basics: Talking to Web Servers & Parsing JSON",
      summary: "Why hackers write Python: automate in 10 lines what takes 100 manual clicks.",
      points: [
        "Python's built-in urllib.request + json modules require zero installs — you can run scripts anywhere with python3.",
        "Dictionaries (dict) map keys to values just like JSON objects: data['owner'] pulls the 'owner' field.",
        "Loops (for oid in range(100, 106):) let you probe endpoints cleanly, inspect status codes, and flag unexpected 200 OK responses.",
        "Always add a timeout (timeout=5) and handle HTTPError so a single 403/404 doesn't crash your script."
      ],
      codeLabel: "Real Python Script — Probing an API Endpoint (Standard Library)",
      code: `import urllib.request, json

for order_id in range(101, 104):
    url = f"http://127.0.0.1:8888/api/orders/{order_id}"
    with urllib.request.urlopen(url, timeout=3) as resp:
        data = json.loads(resp.read().decode())
        print(resp.status, order_id, data.get("owner"), data.get("total"))`,
      tryCmd: "python3 ~/Blackbox/Tools/log_analyzer.py"
    },
    {
      id: "py-sockets-logs",
      track: "python",
      title: "Python for Defense: Port Checking & Log Anomaly Detection",
      summary: "Write your own Blue Team tools to parse access logs and flag attacks automatically.",
      points: [
        "Python's socket module lets you test if a TCP port is open (connect_ex returns 0 when the 3-way handshake succeeds).",
        "Reading a log file line-by-line with 'with open(path) as f:' uses almost zero RAM even on huge logs.",
        "Using collections.Counter + regular expressions (re), you can count 404s per IP or detect SQLi payloads (' OR, UNION, --) in under 25 lines of Python."
      ],
      codeLabel: "Real Blue Team Python — Flag SQLi & Rapid 404s in a Log",
      code: `from collections import Counter

bad_patterns = ["'", "union", "or 1=1", "--", "../"]
counts = Counter()

with open("/Users/jdalman/Blackbox/Labs/access.log") as f:
    for line in f:
        low = line.lower()
        if any(p in low for p in bad_patterns):
            print("[ALERT SQLi/Path]", line.strip())
        if " 404 " in line:
            ip = line.split()[1]
            counts[ip] += 1

print("404 counts by IP:", dict(counts))`,
      tryCmd: "python3 -c \"print(open('/Users/jdalman/Blackbox/Labs/access.log').read()[-400:])\""
    },
    {
      id: "sec-idor-auth",
      track: "secops",
      title: "IDOR & Broken Access Control (Top Real-World Bug)",
      summary: "One of the highest-paying, easiest-to-understand real bug bounty vulnerabilities — and how to fix it in 3 lines.",
      points: [
        "IDOR (Insecure Direct Object Reference): The server looks up an object using an ID from the URL (/api/orders/102) without checking if the logged-in user actually OWNS order 102.",
        "Cookie/Token Tampering: Base64 is encoding, NOT encryption. Anyone can decode a plain Base64 cookie, change role:'user' to role:'admin', re-encode it, and send it back unless the server signs it with a secret key (HMAC).",
        "The Fix (Defense): Never trust client-supplied IDs or unsigned cookies. Always verify 'row.owner == current_user' on the server before returning data."
      ],
      codeLabel: "Vulnerable Code vs. Patched Code (Python)",
      code: `# VULNERABLE: trusts order_id without checking who is logged in
row = db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()

# PATCHED: enforces ownership right in the server query
row = db.execute(
    "SELECT * FROM orders WHERE id = ? AND owner = ?",
    (order_id, current_user)
).fetchone()`,
      tryCmd: "curl -i http://127.0.0.1:8888/api/orders/102"
    },
    {
      id: "sec-sqli-patch",
      track: "secops",
      title: "SQL Injection: How String Concatenation Breaks Databases",
      summary: "See the exact character that breaks an unsafe query, what it looks like in logs, and the 1-line parameterized fix.",
      points: [
        "SQL Injection happens when user input is glued directly into a SQL string with f-strings or '+' instead of passed as a parameter.",
        "If the server builds: SELECT * FROM items WHERE name LIKE '%{q}%', sending q=' OR '1'='1 turns the query into a condition that is ALWAYS true — dumping every row.",
        "Blue Team sign: Look for %27 (URL-encoded single quote), 500 Internal Server Error spikes, or SQL keywords (UNION, SELECT, --) in query strings.",
        "The Fix (Defense): ALWAYS use parameterized placeholders (?) so the database treats input strictly as text, never as SQL code."
      ],
      codeLabel: "Vulnerable f-string vs. Safe Parameterized Query",
      code: `# VULNERABLE — user input becomes executable SQL
cur.execute(f"SELECT id, name, note FROM items WHERE name LIKE '%{q}%'")

# PATCHED — '?' binds user input strictly as data
cur.execute("SELECT id, name, note FROM items WHERE name LIKE ?", (f"%{q}%",))`,
      tryCmd: "curl -i \"http://127.0.0.1:8888/api/search?q=coffee\""
    },
    {
      id: "hw-cyberdeck-build",
      track: "hardware",
      title: "Building a DIY Cyberdeck & Off-Grid Mesh Field Rig",
      summary: "Architecture of a rugged portable Linux terminal + LoRa mesh comms + receive-only radio lab.",
      points: [
        "Core Compute: Raspberry Pi 5 (4–8 GB) or Pi Zero 2W running headless Debian/Raspberry Pi OS — boots straight into a clean terminal with tmux, Python, nmap, and tshark.",
        "Power & Enclosure: 5V/5A USB-C PD battery bank or PiSugar UPS inside a compact hard shell (Pelican 1150/1200 or 3D-printed clamshell) with a 5–7 inch HDMI/DSI screen and compact 40% mechanical keyboard.",
        "Off-Grid Tactical Mesh (Meshtastic / LoRa): Pair a low-power ESP32/nRF52 LoRa node (915 MHz US ISM band — license-free, encrypted AES-256 channels, miles of range with zero cell towers).",
        "RF Learning (Receive-Only): Add a $35 RTL-SDR USB dongle + SDR++/gqrx to legally listen to local weather satellites, aircraft ADS-B (1090 MHz), and inspect ISM radio signals in your own lab."
      ],
      codeLabel: "Starter Cyberdeck Bill of Materials (BOM) & Linux Setup",
      code: `# Core Hardware Stack (~$180-$260 DIY)
- Compute:   Raspberry Pi 5 (8GB) + 64GB high-endurance microSD
- Display:   5" or 7" 800x480 HDMI/DSI screen
- Input:     Compact USB/BT mini keyboard + trackball/trackpad
- Power:     USB-C PD 20,000mAh power bank (5V/3A-5A output)
- Comms:     Heltec V3 or RAK WisBlock Meshtastic node (915 MHz US)
- RF Lab:    RTL-SDR Blog V4 (receive-only spectrum analysis)

# First boot CLI toolkit on Raspberry Pi OS
sudo apt update && sudo apt install -y tmux vim python3-venv nmap tshark tcpdump curl jq`,
      tryCmd: "uname -m && sw_vers"
    },
    {
      id: "hw-locksport-physical",
      track: "hardware",
      title: "Mechanical Locks, Locksport Basics & Physical Defense",
      summary: "How pin-tumbler locks work mechanically, legal locksport ethics, and how to harden your own doors.",
      points: [
        "Locksport Golden Rules (Non-Negotiable): (1) Never touch a lock you do not own (or have explicit permission to test). (2) Never practice on a lock you rely on in daily use — practice only on dedicated bench/cutaway locks.",
        "Pin-Tumbler Mechanics: Inside the cylinder sit stacks of two pins (key pin + driver pin) pushed down by springs. The right key lifts every pin stack so the gap between key and driver pin aligns with the 'shear line', letting the plug turn.",
        "Security Pins (Defense): Higher-grade cylinders add spool pins, serrated pins, and mushroom pins that create 'false sets' and defeat basic raking.",
        "Home Physical Defense: Upgrade weak 1/2-inch strike plate screws to 3-inch hardened screws anchored into the wall stud, use a Grade-1 deadbolt with a solid throw, and ensure the latch deadlocking plunger seats cleanly so doors cannot be shimmed."
      ],
      codeLabel: "Pin-Tumbler Anatomy & Physical Hardening Checklist",
      code: `     [ Springs ]
     [ Driver Pins ]  <-- Security pins (spool / serrated) resist manipulation
===== SHEAR LINE ===== (Plug only rotates when all splits align here)
     [ Key Pins ]     <-- Varying lengths cut to match your key bitting

Home Door Defense Audit:
[ ] Grade-1 deadbolt (1" hardened steel throw)
[ ] Heavy-duty strike plate with 3" screws into structural stud
[ ] Anti-shim deadlatch aligned cleanly in strike cutout
[ ] Practice only on your own desk cutaway / clear practice locks`,
      tryCmd: "echo 'Rule 1: Own the lock. Rule 2: Never practice on an in-use lock.'"
    },
    {
      id: "hw-wifi-architecture",
      track: "hardware",
      title: "Wi-Fi Security Architecture: WEP vs WPA2 vs WPA3",
      summary: "Understand how wireless handshakes work under the hood and how to harden your home network & hotspot.",
      points: [
        "WEP & WPS (Broken): WEP uses weak RC4 IVs that break in minutes. WPS PIN uses an 8-digit code split into two tiny halves — always disable WPS on every router.",
        "WPA2-PSK (4-Way Handshake): Proves both sides know the Wi-Fi password without sending it in plain text. However, if a weak/dictionary password is used, an offline dictionary attack against a captured handshake can guess it.",
        "WPA3-SAE (Dragonfly): Replaces PSK with a Zero-Knowledge key exchange — stops offline password guessing completely and adds Forward Secrecy.",
        "Hardening Your Hotspot & Home Wi-Fi: Enable WPA3 (or WPA2/WPA3 transition), use a 16+ character random passphrase, disable WPS & UPnP, isolate IoT smart devices on a Guest VLAN, and keep router firmware patched."
      ],
      codeLabel: "Check Your Own Mac Wi-Fi Security & Interface Status",
      code: `# Inspect your Mac's current Wi-Fi security mode (WPA2 vs WPA3)
system_profiler SPAirPortDataType | grep -E "PHY Mode|Channel|Security|Signal"

# Blue Team Home Wi-Fi Checklist:
1. Security Mode: WPA3-Personal (disable WEP, TKIP, and WPS)
2. Passphrase:    16+ chars random (defeats offline dictionary attacks)
3. Guest Network: Put smart TVs, cameras & guests on isolated Guest Wi-Fi`,
      tryCmd: "system_profiler SPAirPortDataType | grep -E 'PHY Mode|Channel|Security'"
    },
    {
      id: "hw-rf-travel-defense",
      track: "hardware",
      title: "RF Rolling Codes (Garages) & Hotel / Travel Security Defense",
      summary: "How wireless garage openers and hotel keycards work — and practical ways to protect your home and family when traveling.",
      points: [
        "Garage Door RF (315 / 390 / 433 MHz): Very old pre-1990s openers used fixed DIP-switch codes that repeated the exact same radio signal every press (vulnerable to simple replay). Modern openers use Rolling Codes (e.g., Security+ 2.0 / KeeLoq) where each press advances a synchronized cryptographic counter so recorded signals are rejected.",
        "Home Garage Hardening: Verify your opener uses rolling-code Security+ 2.0 (not DIP switches), engage the wall-console 'Vacation Lock' when away, and lock the interior door from the garage into the house.",
        "Hotel Keycards (Magstripe vs 13.56 MHz RFID/NFC): Older magstripe cards store static unencrypted room data; modern hotels use encrypted RFID/NFC (e.g., MIFARE DESFire), though misconfigured systems have historically had flaws.",
        "Travel & Hotel Room Defense: Always engage the physical interior deadbolt + swing bar/latch, pack a simple rubber door wedge or portable travel lock, cover peepholes when inside, never trust public hotel Wi-Fi (use your phone hotspot or a travel router with VPN), and never plug your phone into unknown public USB charging ports (use your own wall brick)."
      ],
      codeLabel: "RF Protocol Comparison & Family Travel Security Checklist",
      code: `Wireless & Access Control Overview:
- Old Fixed RF (315/433 MHz):  Static code -> Vulnerable to replay (upgrade!)
- Rolling Code (Security+ 2.0): One-time counter -> Rejects replayed signals
- 125 kHz LF RFID (Prox):       Unencrypted ID -> Easy to clone; avoid for high-sec
- 13.56 MHz HF NFC (DESFire):   AES encrypted -> Industry standard for modern access

Travel / Hotel Defense Kit:
[ ] Interior deadbolt + swing bar + rubber doorstop wedge
[ ] Personal cellular hotspot or WireGuard VPN (skip open hotel Wi-Fi)
[ ] Own USB-C power brick (avoid public USB data ports)`,
      tryCmd: "echo 'Verify home garage uses Rolling Code (Security+ 2.0) — no DIP switches.'"
    }
  ],

  drills: [
    {
      id: "d-net-1",
      track: "networking",
      type: "mcq",
      label: "Read Packet Capture (tcpdump)",
      snippet: `11:04:01.210 IP 10.0.0.12.51902 > 10.0.0.5.22: Flags [S], seq 88120, length 0
11:04:01.212 IP 10.0.0.5.22 > 10.0.0.12.51902: Flags [R.], seq 0, ack 88121, length 0`,
      question: "What did host 10.0.0.5 just tell the scanner about port 22 (SSH)?",
      options: [
        "Port 22 is OPEN and accepted the handshake.",
        "Port 22 is CLOSED (replied with TCP RST / Reset).",
        "A firewall silently DROPPED the packet (filtered).",
        "Port 22 is running HTTPS instead of SSH."
      ],
      answer: 1,
      explain: "Flags [S] is SYN. Flags [R.] is RST-ACK (Reset). When a machine immediately replies with RST, the port is closed (reachable, no service listening)."
    },
    {
      id: "d-net-2",
      track: "networking",
      type: "mcq",
      label: "Read Raw HTTP Response",
      snippet: `HTTP/1.1 403 Forbidden
Server: nginx/1.18.0
Content-Type: text/html
X-Powered-By: Express`,
      question: "What does status 403 mean compared to 401?",
      options: [
        "403 means the page does not exist on the server.",
        "403 means the server crashed while running SQL.",
        "403 means the server understood your request but explicitly refused permission.",
        "403 means you are being redirected to HTTPS."
      ],
      answer: 2,
      explain: "401 Unauthorized = you need to log in / provide valid credentials. 403 Forbidden = the server refuses access even if you are authenticated (also note Server & X-Powered-By leak exact tech stack!)."
    },
    {
      id: "d-net-3",
      track: "networking",
      type: "cmd",
      label: "Wireshark Display Filter",
      snippet: `Goal: You opened a 50,000-packet .pcap in Wireshark and ONLY want to see HTTP POST requests (like logins or form submissions).`,
      question: "Type the exact Wireshark display filter:",
      prompt: "wireshark filter >",
      accepted: [
        "http.request.method == \"POST\"",
        "http.request.method==\"POST\"",
        "http.request.method == 'POST'",
        "http.request.method eq \"POST\"",
        "http.request.method == POST"
      ],
      displayAnswer: 'http.request.method == "POST"',
      explain: 'http.request.method == "POST" isolates only HTTP POST requests — super fast way to spot credential submissions, API mutations, or data exfiltration.'
    },
    {
      id: "d-net-4",
      track: "networking",
      type: "mcq",
      label: "Bind Address Safety Check",
      snippet: `COMMAND   PID    USER   FD   TYPE DEVICE NODE NAME
python3  4122 jdalman   4u  IPv4  0xabc  TCP 127.0.0.1:8888 (LISTEN)
python3  4910 jdalman   5u  IPv4  0xdef  TCP *:9000 (LISTEN)`,
      question: "You ran lsof on your Mac. Which server is exposed to other devices on your Wi-Fi / hotspot?",
      options: [
        "Port 8888 (127.0.0.1:8888) is exposed to Wi-Fi.",
        "Port 9000 (*:9000) is exposed to all network interfaces.",
        "Both ports are strictly local-only.",
        "Neither port is accepting connections."
      ],
      answer: 1,
      explain: "127.0.0.1 is loopback (strictly your own Mac). *:9000 (0.0.0.0) binds to every network interface including Wi-Fi/hotspot — always bind local labs to 127.0.0.1."
    },
    {
      id: "d-term-1",
      track: "terminal",
      type: "cmd",
      label: "Terminal Command — Raw HTTP Headers",
      snippet: `Goal: Use curl to fetch http://127.0.0.1:8888/robots.txt AND print the HTTP response headers along with the body.`,
      question: "Type the curl command:",
      prompt: "jdalman@neo ~ %",
      accepted: [
        "curl -i http://127.0.0.1:8888/robots.txt",
        "curl -v http://127.0.0.1:8888/robots.txt",
        "curl --include http://127.0.0.1:8888/robots.txt"
      ],
      displayAnswer: "curl -i http://127.0.0.1:8888/robots.txt",
      explain: "curl -i (--include) prints the status line and all response headers above the body. (-I only sends HEAD with no body; -v shows full verbose request + response.)"
    },
    {
      id: "d-term-2",
      track: "terminal",
      type: "cmd",
      label: "Terminal Command — Service Version Scan",
      snippet: `Goal: Run nmap against localhost (127.0.0.1) ONLY on port 8888 and detect the service version.`,
      question: "Type the nmap command:",
      prompt: "jdalman@neo ~ %",
      accepted: [
        "nmap -sV -p 8888 127.0.0.1",
        "nmap -p 8888 -sV 127.0.0.1",
        "nmap -sV -p8888 127.0.0.1",
        "nmap -p8888 -sV 127.0.0.1",
        "nmap -sV -p 8888 localhost",
        "nmap -p 8888 -sV localhost"
      ],
      displayAnswer: "nmap -sV -p 8888 127.0.0.1",
      explain: "-sV probes open ports to determine service/version info, and -p 8888 restricts the scan cleanly to just port 8888."
    },
    {
      id: "d-term-3",
      track: "terminal",
      type: "mcq",
      label: "Read nmap Output",
      snippet: `PORT     STATE    SERVICE  VERSION
22/tcp   open     ssh      OpenSSH 8.9p1
80/tcp   open     http     Apache httpd 2.4.52
445/tcp  filtered microsoft-ds
3306/tcp closed   mysql`,
      question: "Which port is most likely being silently blocked by a firewall?",
      options: [
        "22/tcp (ssh)",
        "80/tcp (http)",
        "445/tcp (microsoft-ds)",
        "3306/tcp (mysql)"
      ],
      answer: 2,
      explain: "'filtered' means nmap got no reply (packets dropped by a firewall) or an ICMP unreachable error, so it cannot tell if a service is behind it."
    },
    {
      id: "d-py-1",
      track: "python",
      type: "mcq",
      label: "Read & Trace Python Code",
      snippet: `import base64, json

raw = "eyJ1c2VyIjogImFsZXgiLCAicm9sZSI6ICJ1c2VyIn0="
data = json.loads(base64.b64decode(raw).decode())
print(data["role"])`,
      question: "What does this Python snippet print?",
      options: [
        "alex",
        "user",
        "admin",
        "It crashes because Base64 is encrypted and needs a password."
      ],
      answer: 1,
      explain: "Base64 is plain encoding, NOT encryption. Decoding the string yields {\"user\": \"alex\", \"role\": \"user\"}, and data[\"role\"] prints 'user'."
    },
    {
      id: "d-py-2",
      track: "python",
      type: "mcq",
      label: "Spot the Bug in Python Socket Scanner",
      snippet: `import socket

for port in [22, 80, 443, 8888]:
    s = socket.socket()
    s.settimeout(0.5)
    result = s.connect_ex(("127.0.0.1", port))
    if result == 0:
        print(f"OPEN: {port}")
    s.close()`,
      question: "What does result == 0 mean for socket.connect_ex()?",
      options: [
        "0 bytes were received, meaning the port is closed.",
        "The TCP handshake succeeded — the port is OPEN.",
        "The script timed out after 0.5 seconds.",
        "The port is UDP, not TCP."
      ],
      answer: 1,
      explain: "In Python's socket.connect_ex(), 0 means zero error (TCP connection succeeded = open port). Any non-zero integer is an OS error code (like ECONNREFUSED)."
    },
    {
      id: "d-py-3",
      track: "python",
      type: "mcq",
      label: "Fix the Vulnerable Python SQL Query",
      snippet: `# Line A (current code):
cur.execute(f"SELECT name FROM items WHERE name = '{user_input}'")`,
      question: "Which replacement properly blocks SQL Injection?",
      options: [
        "cur.execute(\"SELECT name FROM items WHERE name = '\" + user_input + \"'\")",
        "cur.execute(\"SELECT name FROM items WHERE name = ?\", (user_input,))",
        "cur.execute(f\"SELECT name FROM items WHERE name = '{user_input.lower()}'\")",
        "Use Base64 on the SQL string before calling cur.execute()"
      ],
      answer: 1,
      explain: "Parameterized queries using '?' with a tuple (user_input,) pass data separately from SQL structure — making SQL injection impossible on that parameter."
    },
    {
      id: "d-sec-1",
      track: "secops",
      type: "mcq",
      label: "Blue Team — Read the Server Access Log",
      snippet: `2026-12-29 11:10:02 127.0.0.1 GET /api/orders/101 200
2026-12-29 11:10:03 127.0.0.1 GET /api/orders/102 200
2026-12-29 11:10:04 127.0.0.1 GET /api/orders/103 200
2026-12-29 11:10:05 127.0.0.1 GET /api/orders/104 200
2026-12-29 11:10:06 127.0.0.1 GET /api/orders/105 404`,
      question: "As a defender watching this log, what attack pattern is happening right now?",
      options: [
        "DNS amplification DDoS",
        "Sequential IDOR enumeration / scraping of user order records",
        "Cross-Site Scripting (XSS)",
        "Normal browser loading CSS files"
      ],
      answer: 1,
      explain: "1-second sequential requests incrementing /orders/101 → 105 all returning 200 OK is classic automated IDOR enumeration."
    },
    {
      id: "d-sec-2",
      track: "secops",
      type: "mcq",
      label: "Read Cookie Security Flags",
      snippet: `Set-Cookie: session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax`,
      question: "What does the HttpOnly flag protect against?",
      options: [
        "It prevents the cookie from being sent over HTTPS.",
        "It blocks JavaScript (document.cookie) from reading the session cookie if an XSS bug occurs.",
        "It encrypts the cookie value with AES-256.",
        "It stops curl from sending the cookie."
      ],
      answer: 1,
      explain: "HttpOnly tells browsers never to expose the cookie to JavaScript (document.cookie), limiting session theft during XSS. Secure ensures it's only sent over HTTPS."
    },
    {
      id: "d-sec-3",
      track: "secops",
      type: "mcq",
      label: "Blue Team — Spot the SQL Injection Payload in Logs",
      snippet: `11:15:10 127.0.0.1 GET /api/search?q=coffee 200
11:15:14 127.0.0.1 GET /api/search?q=%27%20OR%20%271%27=%271 200
11:15:18 127.0.0.1 GET /robots.txt 200`,
      question: "What does %27%20OR%20%271%27=%271 decode to in plain text?",
      options: [
        "admin/password",
        "' OR '1'='1",
        "<script>alert(1)</script>",
        "../../etc/passwd"
      ],
      answer: 1,
      explain: "%27 is a URL-encoded single quote (') and %20 is a space. Together it decodes to ' OR '1'='1 — a classic SQL injection test."
    },
    {
      id: "d-hw-1",
      track: "hardware",
      type: "mcq",
      label: "Wi-Fi Protocol Defense",
      snippet: `Router Config Audit:
- SSID: HomeNet-5G
- Security: WPA2-PSK (AES)
- WPS: Enabled
- Password: Summer2026`,
      question: "What are the two biggest weaknesses in this home Wi-Fi configuration?",
      options: [
        "5 GHz Wi-Fi is unencrypted and SSID should be longer.",
        "WPS is enabled (weak PIN design) and the passphrase is short/dictionary-guessable against offline cracking.",
        "AES encryption is weaker than WEP.",
        "The SSID contains a hyphen."
      ],
      answer: 1,
      explain: "Always disable WPS, switch to WPA3 (or WPA2/WPA3 with AES only), and use a long random 16+ character passphrase."
    },
    {
      id: "d-hw-2",
      track: "hardware",
      type: "mcq",
      label: "RF Security — Garage Openers",
      snippet: `Comparing two garage openers operating on 315 MHz:
Unit A: 10 internal physical DIP switches (sends identical bit pattern each press)
Unit B: Synchronized cryptographic counter (code changes on every press)`,
      question: "Why does Unit B (Rolling Code) defeat a basic RF replay attack?",
      options: [
        "Unit B operates on cellular 5G instead of radio.",
        "Every button press uses a new one-time code, so the receiver rejects previously captured signals.",
        "Unit B only works when Wi-Fi is turned off.",
        "Rolling codes make the remote invisible to antennas."
      ],
      answer: 1,
      explain: "Fixed DIP-switch codes transmit the exact same static signal every time. Rolling codes advance a cryptographic counter so old captured codes are ignored."
    },
    {
      id: "d-hw-3",
      track: "hardware",
      type: "mcq",
      label: "Physical Security — Pin-Tumbler Mechanics",
      snippet: `Inside a standard pin-tumbler cylinder:
Each chamber holds a spring, a driver pin, and a key pin.`,
      question: "What must align across all pin stacks for the lock plug to rotate?",
      options: [
        "The springs must all touch the bottom of the keyway.",
        "The split between each key pin and driver pin must line up cleanly at the shear line.",
        "The deadbolt strike plate must be removed.",
        "All key pins must be the exact same length."
      ],
      answer: 1,
      explain: "The plug can only turn when every key-pin/driver-pin split sits right at the shear line. Security pins (spools/serrated) snag on the shear line to resist manipulation."
    },
    {
      id: "d-hw-4",
      track: "hardware",
      type: "mcq",
      label: "Cyberdeck & Off-Grid Comms",
      snippet: `Field Rig Spec:
- Raspberry Pi 5 + 5" screen + USB-C PD battery
- Heltec V3 LoRa radio (915 MHz US) running Meshtastic
- RTL-SDR Blog V4 USB dongle`,
      question: "What role does the 915 MHz LoRa / Meshtastic node play on a cyberdeck?",
      options: [
        "It connects to commercial 5G cell towers for faster downloads.",
        "It provides license-free, AES-encrypted off-grid text messaging and GPS mesh comms without cell towers or internet.",
        "It boosts home Wi-Fi speed to 10 Gbps.",
        "It acts as a hard drive for saving .pcap files."
      ],
      answer: 1,
      explain: "LoRa (915 MHz ISM band in the US) with Meshtastic gives long-range, low-power, encrypted peer-to-peer mesh comms completely independent of cellular or Wi-Fi infrastructure."
    }
  ],

  reference: [
    // Ports
    { cat: "ports", key: "21 / TCP", title: "FTP", desc: "File Transfer Protocol (unencrypted).", tip: "Check for anonymous login or cleartext credentials in Wireshark." },
    { cat: "ports", key: "22 / TCP", title: "SSH", desc: "Secure Shell remote terminal login.", tip: "Defender: disable password auth, use SSH keys only. Watch logs for brute-force spikes." },
    { cat: "ports", key: "53 / UDP+TCP", title: "DNS", desc: "Translates domain names to IP addresses.", tip: "Recon: query subdomains/TXT/MX. Defense: watch for huge weird subdomain queries (DNS tunneling)." },
    { cat: "ports", key: "80 / TCP", title: "HTTP", desc: "Unencrypted web traffic.", tip: "Everything sent over port 80 is readable in plain text in Wireshark." },
    { cat: "ports", key: "443 / TCP", title: "HTTPS (TLS)", desc: "Encrypted web traffic.", tip: "Primary bug bounty target surface — inspect with Burp Suite acting as your local proxy." },
    { cat: "ports", key: "445 / TCP", title: "SMB", desc: "Windows file & printer sharing.", tip: "Should NEVER be exposed directly to the public internet." },
    { cat: "ports", key: "3306 / 5432", title: "MySQL / PostgreSQL", desc: "Relational database servers.", tip: "Should bind to localhost/private subnet only — never exposed publicly." },
    { cat: "ports", key: "3389 / TCP", title: "RDP", desc: "Windows Remote Desktop.", tip: "Common ransomware entry point when exposed to the internet." },
    { cat: "ports", key: "8080 / 8888", title: "Alt HTTP / Dev Servers", desc: "Common proxy (Burp defaults to 8080) and local dev/lab servers.", tip: "Your local Blackbox Range runs strictly on 127.0.0.1:8888." },

    // Wireshark
    { cat: "wireshark", key: "http", title: "All HTTP traffic", desc: "Shows plain-text HTTP requests and responses.", tip: "Right-click any packet → Follow → HTTP Stream to read the full conversation." },
    { cat: "wireshark", key: 'http.request.method == "POST"', title: "Only HTTP POSTs", desc: "Isolates logins, API writes, and form submissions.", tip: "Great for finding credentials or payloads quickly." },
    { cat: "wireshark", key: "http.response.code >= 400", title: "HTTP Errors (4xx / 5xx)", desc: "Shows failed auth (401/403), missing paths (404), and server crashes (500).", tip: "Spikes of 404 = dir busting; spikes of 401 = password spraying." },
    { cat: "wireshark", key: "tcp.port == 8888", title: "Filter by Port", desc: "Matches traffic to or from TCP port 8888.", tip: "Use on loopback (lo0) captures from your Blackbox Range." },
    { cat: "wireshark", key: "ip.addr == 10.0.0.5", title: "Filter by Host IP", desc: "Shows packets where source OR destination IP matches.", tip: "Use ip.src == or ip.dst == for one direction only." },
    { cat: "wireshark", key: "tcp.flags.syn == 1 && tcp.flags.ack == 0", title: "SYN Packets Only", desc: "Shows every new TCP connection attempt.", tip: "A single IP sending hundreds of SYNs to different ports = port scan!" },
    { cat: "wireshark", key: "dns", title: "DNS Lookups", desc: "Shows every domain name a host asked to resolve.", tip: "In malware PCAP analysis, check DNS first to see what domains the host contacted." },

    // CLI & Flags
    { cat: "cli", key: "curl -i <url>", title: "Raw Headers + Body", desc: "Prints HTTP status, all response headers, and body.", tip: "Add -H 'Cookie: ...' or -X POST -d '{...}' to craft custom requests." },
    { cat: "cli", key: "nmap -sV -p 80,443 <ip>", title: "Service Version Scan", desc: "Checks specific ports and grabs exact service/version banners.", tip: "Only scan 127.0.0.1 or authorized in-scope targets." },
    { cat: "cli", key: "lsof -nP -iTCP -sTCP:LISTEN", title: "Mac Open Listening Ports", desc: "Shows every program currently listening for TCP connections on your Mac.", tip: "Verify your local apps show 127.0.0.1, NOT *." },
    { cat: "cli", key: "sudo tcpdump -i lo0 -w out.pcap port 8888", title: "Capture Local Lab Packets", desc: "Saves loopback port 8888 packets to a .pcap file for Wireshark.", tip: "Press Ctrl+C to stop capturing, then open out.pcap in Wireshark." },
    { cat: "cli", key: "grep -E ' (401|403|500) ' access.log", title: "Filter Error Lines in Logs", desc: "Quickly extracts failed auth and server errors from access logs.", tip: "Combine with | tail -n 20 to see the latest events." },

    // HTTP & Headers
    { cat: "http", key: "200 / 301 / 302", title: "Success & Redirects", desc: "200 OK; 301/302 Redirect (check the Location header).", tip: "In curl, redirects aren't followed automatically unless you pass -L." },
    { cat: "http", key: "401 vs 403", title: "Auth vs Permission", desc: "401 = Not logged in. 403 = Logged in (or blocked), no permission.", tip: "Testing if changing an ID or HTTP method bypasses a 403 is classic access-control testing." },
    { cat: "http", key: "500 Internal Server Error", title: "Unhandled Server Crash", desc: "Your input broke backend code or a database query.", tip: "If sending a single quote (') causes a 500, investigate SQL injection." },
    { cat: "http", key: "Set-Cookie Flags", title: "HttpOnly · Secure · SameSite", desc: "HttpOnly blocks JS access; Secure forces HTTPS; SameSite mitigates CSRF.", tip: "Missing HttpOnly/Secure on session cookies is a common low-severity finding." },

    // Python
    { cat: "python", key: "urllib.request.urlopen(url)", title: "Built-In HTTP Request", desc: "Makes HTTP GET/POST calls using only the Python standard library.", tip: "Use urllib.request.Request(url, headers={...}) to pass custom headers or cookies." },
    { cat: "python", key: "base64.b64decode(s).decode()", title: "Decode Base64 String", desc: "Decodes Base64 cookies, tokens, or Basic Auth headers.", tip: "Always remember: Base64 is encoding, not encryption." },
    { cat: "python", key: "socket.connect_ex((ip, port))", title: "TCP Port Probe", desc: "Returns 0 if port is open, non-zero error code if closed/filtered.", tip: "Always call s.settimeout(0.5) so closed/filtered ports don't hang." },
    { cat: "python", key: 'cur.execute("... WHERE id = ?", (val,))', title: "Parameterized SQL Query", desc: "Binds user input safely as data, blocking SQL injection.", tip: "Never use f-strings or + to build SQL queries." },

    // Hardware, RF & Physical
    { cat: "hardware", key: "315 / 390 / 433 MHz", title: "Sub-GHz ISM Band", desc: "Common frequencies for garage remotes, weather sensors, and car key fobs.", tip: "Modern systems use Rolling Codes (Security+ 2.0 / KeeLoq); retire old fixed DIP-switch openers." },
    { cat: "hardware", key: "915 MHz (US) · LoRa", title: "Meshtastic Off-Grid Mesh", desc: "License-free ISM band used for long-range encrypted peer-to-peer text & telemetry.", tip: "Ideal companion module for a Raspberry Pi cyberdeck field rig." },
    { cat: "hardware", key: "125 kHz vs 13.56 MHz", title: "LF Prox vs HF RFID/NFC", desc: "125 kHz = older unencrypted proximity badges. 13.56 MHz = NFC / MIFARE / DESFire modern cards.", tip: "Defense: migrate legacy 125 kHz access badges to encrypted 13.56 MHz DESFire + use RFID blocking sleeves if needed." },
    { cat: "hardware", key: "WPA3-SAE", title: "Modern Wi-Fi Encryption", desc: "Simultaneous Authentication of Equals — blocks offline dictionary cracking of handshakes.", tip: "Always disable WPS, use WPA3 (or WPA2/WPA3 AES), and set a 16+ char random passphrase." },
    { cat: "hardware", key: "Shear Line & Security Pins", title: "Pin-Tumbler Lock Defense", desc: "Plug turns only when key/driver pin splits align at the shear line. Spool & serrated pins resist picking.", tip: "Always anchor door strike plates with 3-inch screws into the framing stud." }
  ],

  labs: [
    {
      id: "lab-1-http",
      title: "Lab 1 · Raw HTTP Headers, Status Codes & Cookies (Terminal)",
      goal: "Inspect real HTTP traffic directly from your Mac terminal without a browser hiding headers.",
      offenseSteps: [
        "Start the local lab: python3 ~/Blackbox/Labs/http_lab_server.py",
        "Inspect root JSON & headers: curl -i http://127.0.0.1:8888/",
        "Send a custom header to /echo: curl -i -H 'X-Operator: josh' 'http://127.0.0.1:8888/echo?test=1'",
        "Inspect Set-Cookie flags: curl -i http://127.0.0.1:8888/cookie-demo"
      ],
      defenseSteps: [
        "Open ~/Blackbox/Labs/access.log and match each timestamp to your curl commands.",
        "Run lsof -nP -iTCP -sTCP:LISTEN to verify port 8888 is bound strictly to 127.0.0.1 (not *)."
      ],
      cmd: 'curl -i "http://127.0.0.1:8888/echo?test=1"'
    },
    {
      id: "lab-2-packets",
      title: "Lab 2 · Live Packet Capture (tcpdump → Wireshark)",
      goal: "Capture real TCP handshakes and HTTP streams on loopback (lo0) and inspect them packet-by-packet.",
      offenseSteps: [
        "Terminal 1: sudo tcpdump -i lo0 -w ~/Blackbox/PCAPs/lab2.pcap port 8888",
        'Terminal 2: curl -i http://127.0.0.1:8888/items && curl -i "http://127.0.0.1:8888/status?code=403"',
        "Press Ctrl+C in Terminal 1 to save the .pcap file."
      ],
      defenseSteps: [
        "Open ~/Blackbox/PCAPs/lab2.pcap in Wireshark and filter by: http",
        "Find the 3-way TCP handshake (SYN, SYN-ACK, ACK) right before the GET /items packet.",
        "Right-click the HTTP packet → Follow → HTTP Stream to read the full raw exchange."
      ],
      cmd: "sudo tcpdump -i lo0 -w ~/Blackbox/PCAPs/lab2.pcap port 8888"
    },
    {
      id: "lab-3-python-logs",
      title: "Lab 3 · Blue Team Python: Build & Extend Your Log Analyzer",
      goal: "Read real Python code, run it against live access logs, and add your own detection rule.",
      offenseSteps: [
        'Generate mixed traffic: curl -s "http://127.0.0.1:8888/status?code=401" && curl -s http://127.0.0.1:8888/missing-page',
        "Run the starter Python tool: python3 ~/Blackbox/Tools/log_analyzer.py"
      ],
      defenseSteps: [
        "Open ~/Blackbox/Tools/log_analyzer.py and read every line to trace how Counter() tracks IPs and status codes.",
        "Challenge: Edit log_analyzer.py to print an alert whenever a single IP triggers 3 or more 404 responses."
      ],
      cmd: "python3 ~/Blackbox/Tools/log_analyzer.py"
    },
    {
      id: "lab-4-portswigger-access",
      title: "Lab 4 · Web Access Control & Burp Suite (PortSwigger Academy)",
      goal: "Use Burp Suite Community + your isolated testing browser on official free PortSwigger cloud labs.",
      offenseSteps: [
        "Open Burp Suite Community → Proxy → Open Browser (built-in isolated Chromium browser!).",
        "Sign into free PortSwigger Web Security Academy → Learning Paths → Access Control.",
        "Intercept requests in Burp HTTP History and practice reading parameters, cookies, and status codes."
      ],
      defenseSteps: [
        "After completing a lab, write a 3-line summary in your Study notes: What failed on the server, what log clue it leaves, and the server-side code check that fixes it."
      ],
      cmd: "open -a 'Burp Suite'"
    },
    {
      id: "lab-5-pcap-triage",
      title: "Lab 5 · Blue Team Real-World PCAP Investigation",
      goal: "Analyze real network captures and alerts to build defense pattern recognition.",
      offenseSteps: [
        "Download a beginner exercise .pcap from Malware-Traffic-Analysis.net into ~/Blackbox/PCAPs/ (never run extracted executables — inspect traffic only!)."
      ],
      defenseSteps: [
        "Open the .pcap in Wireshark and apply filters: dns, http.request, and tcp.flags.syn == 1 && tcp.flags.ack == 0.",
        "Document the infected internal IP, the external domains contacted, and timestamps in ~/Blackbox/Reports/."
      ],
      cmd: "ls -lh ~/Blackbox/PCAPs"
    }
  ]
};
