// Blackbox Field Guide v1.3 — Ordered Basic -> Core -> Applied Curriculum & Language Cheat Sheets
window.BLACKBOX_DATA = {
  tracks: {
    terminal: "1. Terminal & Linux",
    networking: "2. Networking & Packets",
    python: "3. Python",
    webcode: "4. Web & Code (HTML/JS/SQL)",
    secops: "5. Offense & Defense",
    hardware: "6. Hardware & Physical"
  },

  trackOrder: ["terminal", "networking", "python", "webcode", "secops", "hardware"],

  lessons: [
    // ==================== TRACK 1: TERMINAL & LINUX (BASIC -> APPLIED) ====================
    {
      id: "term-basics",
      track: "terminal",
      level: "Basic",
      step: 1,
      title: "Moving Around Folders (pwd, ls, cd, cd .., cd ~)",
      summary: "Think of Terminal like Mac Finder without a mouse — these 5 commands let you see where you are and walk between folders.",
      points: [
        "pwd (Where am I?): Prints the exact folder path you are standing in right now (example: /Users/jdalman/Blackbox).",
        "ls (Look inside this folder): Lists the files and folders right in front of you. Add -la (ls -la) to see extra details + hidden files starting with a dot.",
        "cd Labs (Go INTO a folder): Always put a space after cd. Moves forward into the folder named Labs.",
        "cd .. (Go BACK UP 1 folder): Notice the space + two dots! Moves you one level back up (e.g., from ~/Blackbox/Labs back to ~/Blackbox).",
        "cd ~ (Jump HOME) & cd - (Jump BACK to last folder): The ~ wave always takes you straight to your Home folder (/Users/jdalman). cd - flips back to whichever folder you were just in."
      ],
      codeLabel: "Plain-English Folder Navigation (With Spaces!)",
      code: `pwd                  # Where am I? -> /Users/jdalman/Blackbox
ls                   # What's inside this folder?
cd Labs              # Walk FORWARD into Labs
cd ..                # Walk BACK UP 1 folder (back to Blackbox)
cd ~                 # Jump all the way to Home (/Users/jdalman)
cd -                 # Flip back to the previous folder you were just in`,
      tryCmd: "pwd && ls -la ~/Blackbox"
    },
    {
      id: "term-files",
      track: "terminal",
      level: "Basic",
      step: 2,
      title: "Reading, Making & Managing Files (cat, head, tail, mkdir, touch, clear)",
      summary: "How to read a file on screen, create folders/files, and clean up a messy terminal — in plain English.",
      points: [
        "cat file.txt (Read a file): Prints the entire text inside a file straight onto your screen — like opening a .txt note so you can read it. (The weird name 'cat' just comes from an old 1970s word 'concatenate'.)",
        "head -n 5 file.txt & tail -n 5 file.txt: When a file is huge, head prints just the TOP 5 lines and tail prints just the BOTTOM 5 lines. tail -f watches a live log file as new lines appear.",
        "mkdir myfolder (Make Folder): Same as Right-Click → New Folder in Finder.",
        "touch notes.txt (Make Empty File): Creates a brand-new blank file (or updates its timestamp).",
        "cp old new (Copy) · mv old new (Move or Rename) · rm file (Delete — careful, no Trash bin!).",
        "clear (Wipe screen): Clears old clutter off your terminal window so you have a fresh screen."
      ],
      codeLabel: "Reading & Managing Files (Finder Equivalents)",
      code: `cat ~/Blackbox/Notes/ports.txt    # Print the text inside ports.txt on screen
head -n 5 access.log              # Read just the FIRST 5 lines
tail -n 5 access.log              # Read just the LAST 5 lines
mkdir test_folder                 # Create a new folder
touch scratch.txt                 # Create a blank file
mv scratch.txt renamed.txt        # Rename (or move) a file
clear                             # Clear cluttered text off your screen`,
      tryCmd: "cat ~/Blackbox/Labs/access.log"
    },
    {
      id: "term-curl-nmap",
      track: "terminal",
      level: "Core",
      step: 3,
      title: "Searching & Web Probing (grep, pipe |, curl, nmap)",
      summary: "Search files fast with grep, fetch raw HTTP with curl, and check local ports with nmap.",
      points: [
        "grep '404' access.log filters a file to only lines matching '404'. Add -E to match multiple words: grep -E '401|403|500' access.log.",
        "curl -i shows raw HTTP status + response headers + body. On macOS zsh, ALWAYS put quotes around URLs containing '?' (e.g., \"http://127.0.0.1:8888/echo?test=1\").",
        "nmap -sV probes open ports on authorized targets to identify the exact software version listening there.",
        "Pipe symbol (|): Sends the output of the command on the left directly into the command on the right (e.g., cat access.log | grep 403)."
      ],
      codeLabel: "Essential Terminal Recon & Filtering",
      code: `# Filter error lines from a log
grep -E "401|403|500" ~/Blackbox/Labs/access.log

# Pull raw headers + body (quoted because of '?')
curl -i "http://127.0.0.1:8888/echo?test=1"

# Scan local lab port only
nmap -sV -p 8888 127.0.0.1`,
      tryCmd: 'curl -i "http://127.0.0.1:8888/echo?test=1"'
    },
    {
      id: "term-wireshark-logs",
      track: "terminal",
      level: "Applied",
      step: 4,
      title: "Packet Capture (tcpdump / Wireshark) & Live Log Triage",
      summary: "Capture raw traffic on your Mac loopback interface and inspect real evidence.",
      points: [
        "tcpdump captures raw packets straight from Terminal into a .pcap file you open in Wireshark. On macOS, localhost uses interface lo0.",
        "lsof -nP -iTCP -sTCP:LISTEN shows every program currently listening on your Mac — always verify local apps show 127.0.0.1, NOT *.",
        "Wireshark display filters narrow thousands of packets to one signal: http, tcp.port == 8888, http.response.code >= 400, dns."
      ],
      codeLabel: "Capture Local Packets + Check Open Mac Ports",
      code: `# Check what ports YOUR Mac is listening on
lsof -nP -iTCP -sTCP:LISTEN

# Capture local lab packets into a .pcap file (Ctrl+C to stop)
sudo tcpdump -i lo0 -w ~/Blackbox/PCAPs/lab2.pcap port 8888`,
      tryCmd: "lsof -nP -iTCP -sTCP:LISTEN"
    },

    // ==================== TRACK 2: NETWORKING & PACKETS (BASIC -> APPLIED) ====================
    {
      id: "net-dns-ip-cidr",
      track: "networking",
      level: "Basic",
      step: 1,
      title: "IP Addresses, Loopback (127.0.0.1) & DNS",
      summary: "Know immediately whether an IP is your own Mac, home Wi-Fi, or the public internet.",
      points: [
        "Loopback (127.0.0.1 / localhost): Traffic never leaves your Mac. Safe for local labs — nobody on Wi-Fi or the internet can reach 127.0.0.1.",
        "Private LAN Ranges (home/office only): 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.",
        "CIDR (/24) tells you network size: 192.168.1.0/24 holds 254 host devices (.1 through .254).",
        "DNS (port 53) translates domain names (example.com) into IP addresses."
      ],
      codeLabel: "DNS Lookup & Local Socket Check",
      code: `dig +short example.com A
lsof -nP -iTCP -sTCP:LISTEN`,
      tryCmd: "dig +short example.com A"
    },
    {
      id: "net-tcp-handshake",
      track: "networking",
      level: "Core",
      step: 2,
      title: "Ports & The TCP 3-Way Handshake",
      summary: "How computers open a connection and how nmap tells open vs closed vs filtered.",
      points: [
        "IP = building address; Port (0–65535) = apartment door (22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 8888 Local Lab).",
        "TCP Handshake: Client sends SYN → Server replies SYN-ACK (open!) → Client sends ACK.",
        "Closed port: Server immediately replies RST (Reset). Filtered port: Firewall silently drops the packet (no reply).",
        "UDP (like DNS) sends packets with no handshake — faster, no built-in receipt."
      ],
      codeLabel: "Real tcpdump Output — 3-Way Handshake on Port 8888",
      code: `11:02:14.101 IP 127.0.0.1.54321 > 127.0.0.1.8888: Flags [S], seq 1000
11:02:14.101 IP 127.0.0.1.8888 > 127.0.0.1.54321: Flags [S.], seq 2000, ack 1001
11:02:14.101 IP 127.0.0.1.54321 > 127.0.0.1.8888: Flags [.], ack 2001`,
      tryCmd: "nmap -sV -p 8888 127.0.0.1"
    },
    {
      id: "net-http-anatomy",
      track: "networking",
      level: "Applied",
      step: 3,
      title: "Reading Raw HTTP Requests, Headers & Status Codes",
      summary: "Every web bug bounty happens inside raw HTTP text. Read every line without guessing.",
      points: [
        "Request = Method & Path (GET /items HTTP/1.1) + Headers (Host, Cookie, User-Agent) + Blank line + Optional Body.",
        "Response = Status Line (HTTP/1.1 200 OK) + Headers (Server, Set-Cookie, Content-Type) + Blank line + Body.",
        "Status codes: 200 OK, 301/302 Redirect, 401 Not Logged In, 403 Forbidden, 404 Not Found, 500 Server Error."
      ],
      codeLabel: "Raw HTTP Exchange (curl -i)",
      code: `GET /cookie-demo HTTP/1.1
Host: 127.0.0.1:8888

HTTP/1.1 200 OK
Server: BlackboxLab/1.0
Content-Type: application/json
Set-Cookie: lab_session=demo123; Path=/; HttpOnly; SameSite=Lax`,
      tryCmd: "curl -i http://127.0.0.1:8888/cookie-demo"
    },

    // ==================== TRACK 3: PYTHON (BASIC -> APPLIED) ====================
    {
      id: "py-basics-vars",
      track: "python",
      level: "Basic",
      step: 1,
      title: "Python Basics: Variables, Strings, f-Strings & Lists",
      summary: "Start from zero: storing values, plugging variables into text with f-strings, and looping lists.",
      points: [
        "A variable stores data without needing type labels: host = \"127.0.0.1\" (a string = text inside quotes) and port = 8888 (an int = whole number).",
        "An f-string (formatted string) puts the letter f right before the quotes so you can drop variables inside {curly braces}: f\"http://{host}:{port}\" becomes \"http://127.0.0.1:8888\".",
        "A list holds multiple items in square brackets: ports = [22, 80, 443, 8888].",
        "A for-loop walks through a list one item at a time — always ends with a colon (:) and indents the next line by 4 spaces."
      ],
      codeLabel: "Your First 6 Lines of Security Python",
      code: `host = "127.0.0.1"
ports = [22, 80, 443, 8888]

for port in ports:
    url = f"http://{host}:{port}"
    print("Checking:", url)`,
      tryCmd: 'python3 -c \'host="127.0.0.1"; port=8888; print(f"http://{host}:{port}")\''
    },
    {
      id: "py-dicts-files",
      track: "python",
      level: "Core",
      step: 2,
      title: "Python Core: Dicts, If-Checks & Reading Log Files",
      summary: "Parse real web JSON responses and read server log files line-by-line.",
      points: [
        "A dictionary (dict) stores key:value pairs inside {curly braces} — identical to JSON: user = {\"name\": \"alex\", \"role\": \"user\"}.",
        "Use user.get(\"role\") to safely grab a key (returns None instead of crashing if the key is missing).",
        "Open files safely with 'with open(path) as f:' and split each log line into words using line.split().",
        "Use Counter() from collections to tally how many times each IP or status code appears."
      ],
      codeLabel: "Reading & Counting Status Codes in access.log",
      code: `from collections import Counter

counts = Counter()
with open("/Users/jdalman/Blackbox/Labs/access.log") as f:
    for line in f:
        parts = line.split()
        if len(parts) >= 6:
            status = parts[5]
            counts[status] += 1

print("Status summary:", dict(counts))`,
      tryCmd: "python3 ~/Blackbox/Tools/log_analyzer.py"
    },
    {
      id: "py-http-sockets",
      track: "python",
      level: "Applied",
      step: 3,
      title: "Python Applied: Talking to Web APIs & Checking TCP Ports",
      summary: "Use Python's built-in standard library (zero pip installs) to make HTTP calls and test ports.",
      points: [
        "urllib.request.urlopen(url, timeout=3) fetches a web endpoint straight from Python; json.loads() converts the JSON response into a dict.",
        "socket.connect_ex((host, port)) tries a TCP handshake — returns 0 if the port is OPEN, or a non-zero error code if closed/filtered.",
        "base64.b64decode(raw).decode() decodes Base64 tokens/cookies into readable text."
      ],
      codeLabel: "Real Built-In HTTP + Port Check Snippets",
      code: `import urllib.request, json, socket

# 1. Fetch JSON from local lab
with urllib.request.urlopen("http://127.0.0.1:8888/items", timeout=3) as resp:
    data = json.loads(resp.read().decode())
    print("Items:", len(data["items"]))

# 2. Check if port 8888 is open locally
s = socket.socket()
s.settimeout(0.5)
print("Port 8888 open?", s.connect_ex(("127.0.0.1", 8888)) == 0)
s.close()`,
      tryCmd: "python3 -c 'import socket; s=socket.socket(); s.settimeout(0.5); print(\"8888 open:\", s.connect_ex((\"127.0.0.1\",8888))==0); s.close()'"
    },

    // ==================== TRACK 4: WEB & CODE (HTML / CSS / JS / SQL) ====================
    {
      id: "web-html-css",
      track: "webcode",
      level: "Basic",
      step: 1,
      title: "Reading HTML & CSS Like a Security Analyst",
      summary: "You don't need to be a designer — just know which HTML tags send data to a server.",
      points: [
        "HTML builds the page skeleton using <tags>. Look for <form action='/login' method='POST'>, <input name='...'>, <a href='...'>, and <script src='...'>.",
        "Hidden form fields (<input type='hidden' name='role' value='user'>) are NOT secret — anyone can see or change them in DevTools or Burp!",
        "CSS styles the page using selectors (#id, .class, tag). Security note: hiding a button with 'display: none' in CSS does NOT secure the backend API behind it."
      ],
      codeLabel: "What to Look For When Viewing Page Source",
      code: `<!-- Always check form action, method, and hidden inputs -->
<form action="/api/update-profile" method="POST">
  <input type="text" name="email" />
  <input type="hidden" name="is_admin" value="false" />
  <button type="submit">Save</button>
</form>

<!-- Check loaded JS files for hidden API endpoints -->
<script src="/static/app.js"></script>`,
      tryCmd: "curl -s http://127.0.0.1:8888/ | head -n 20"
    },
    {
      id: "web-js-reading",
      track: "webcode",
      level: "Core",
      step: 2,
      title: "Reading JavaScript in the Browser (APIs, Storage & Cookies)",
      summary: "Modern sites run in JavaScript. Learn to spot API routes, tokens, and unsafe DOM writes.",
      points: [
        "fetch('/api/orders/101') is how browser JavaScript talks to backend APIs — searching a site's JS files for '/api/' reveals hidden endpoints.",
        "localStorage stores key/value data in the browser permanently; document.cookie reads non-HttpOnly cookies.",
        "Dangerous DOM sink: element.innerHTML = userInput allows HTML/JavaScript injection (XSS). Safe alternative: element.textContent = userInput."
      ],
      codeLabel: "Real Frontend JS Patterns You Will Read in DevTools",
      code: `// API call revealing backend endpoint & headers
const res = await fetch("/api/orders/101", {
  method: "GET",
  headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
});
const data = await res.json();

// Safe vs Unsafe DOM output
el.textContent = data.name;   // SAFE (treats text strictly as text)
// el.innerHTML = data.name;  // RISKY if data.name is untrusted input`,
      tryCmd: "node -e 'console.log(JSON.parse(\"{\\\"ok\\\":true}\").ok)'"
    },
    {
      id: "web-sql-basics",
      track: "webcode",
      level: "Applied",
      step: 3,
      title: "SQL Basics & Parameterized Queries",
      summary: "Understand the 4 core SQL commands and how '?' completely eliminates SQL injection.",
      points: [
        "Databases store data in tables (rows and columns). Core commands: SELECT (read), INSERT (add), UPDATE (edit), DELETE (remove).",
        "WHERE filters rows: SELECT id, name FROM items WHERE category = 'gear'.",
        "SQL Injection happens when user input is glued into a SQL string with f-strings or '+'.",
        "Defense: ALWAYS pass user input via '?' placeholders so the database treats it strictly as data, never executable SQL."
      ],
      codeLabel: "Core SQL & Safe Parameterized Python Query",
      code: `-- Reading rows with a filter
SELECT id, name, category FROM items WHERE category = 'hardware';

# Safe Python SQLite query (ALWAYS use '?' + tuple)
cur.execute("SELECT id, name FROM items WHERE name = ?", (user_input,))`,
      tryCmd: "python3 -c 'import sqlite3; db=sqlite3.connect(\":memory:\"); db.execute(\"CREATE TABLE t(x TEXT)\"); db.execute(\"INSERT INTO t VALUES (?)\", (\"safe\",)); print(db.execute(\"SELECT * FROM t\").fetchall())'"
    },

    // ==================== TRACK 5: OFFENSE & DEFENSE (BASIC -> APPLIED) ====================
    {
      id: "sec-idor-auth",
      track: "secops",
      level: "Basic",
      step: 1,
      title: "IDOR & Access Control (Top Real-World Bug)",
      summary: "One of the highest-paying real bug bounty issues — and the exact 3-line server fix.",
      points: [
        "IDOR (Insecure Direct Object Reference): Server returns /api/orders/102 without verifying the logged-in user owns order 102.",
        "Base64 Cookies are NOT encrypted — anyone can decode them unless the server signs them with a secret key (HMAC).",
        "Defense: Always check ownership in the database query on the server: WHERE id = ? AND owner = ?."
      ],
      codeLabel: "Vulnerable Lookup vs. Enforced Ownership Check",
      code: `# VULNERABLE: never checks who owns order_id
row = db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()

# PATCHED: enforces logged-in user ownership on the server
row = db.execute(
    "SELECT * FROM orders WHERE id = ? AND owner = ?",
    (order_id, current_user)
).fetchone()`,
      tryCmd: "python3 ~/Blackbox/Tools/log_analyzer.py"
    },
    {
      id: "sec-sqli-patch",
      track: "secops",
      level: "Core",
      step: 2,
      title: "Spotting Attacks in Logs & Defending Cookies/SQL",
      summary: "What real web probing looks like to a Blue Team defender watching access logs.",
      points: [
        "Rapid 404 bursts from one IP = directory / file discovery scanning.",
        "Repeated 401/403 hits on /login = password spraying or brute force.",
        "%27 (URL-encoded single quote '), UNION, or 500 error spikes = SQL injection probing.",
        "Cookie Defense: Always set HttpOnly (blocks JS theft), Secure (HTTPS only), and SameSite=Lax."
      ],
      codeLabel: "Real Blue Team Log Patterns to Flag",
      code: `# Normal request
11:10:04 127.0.0.1 GET /items 200

# Suspicious bursts to flag in Python
11:10:21 127.0.0.1 GET /admin-test 404
11:10:22 127.0.0.1 GET /backup.zip 404
11:10:31 127.0.0.1 GET /status?code=500 500`,
      tryCmd: 'grep -E " (401|403|404|500) " ~/Blackbox/Labs/access.log'
    },

    // ==================== TRACK 6: HARDWARE & PHYSICAL (BASIC -> APPLIED) ====================
    {
      id: "hw-wifi-architecture",
      track: "hardware",
      level: "Basic",
      step: 1,
      title: "Wi-Fi Security Architecture: WEP vs WPA2 vs WPA3",
      summary: "How wireless encryption works under the hood and how to harden your home Wi-Fi & hotspot.",
      points: [
        "WEP & WPS (Broken): Always disable WEP, TKIP, and WPS on every router.",
        "WPA2-PSK (4-Way Handshake): Safe only with a long random passphrase (short dictionary words fall to offline cracking).",
        "WPA3-SAE (Dragonfly): Stops offline password guessing and adds Forward Secrecy.",
        "Hardening: Use WPA3 (or WPA2/WPA3 AES), 16+ char random passphrase, separate Guest network for smart devices."
      ],
      codeLabel: "Check Your Mac's Current Wi-Fi Security Mode",
      code: `system_profiler SPAirPortDataType | grep -E "PHY Mode|Channel|Security|Signal"`,
      tryCmd: "system_profiler SPAirPortDataType | grep -E 'PHY Mode|Channel|Security'"
    },
    {
      id: "hw-locksport-physical",
      track: "hardware",
      level: "Core",
      step: 2,
      title: "Mechanical Locks, Locksport Basics & Physical Defense",
      summary: "Pin-tumbler mechanics, legal locksport golden rules, and home door hardening.",
      points: [
        "Golden Rules: (1) Never touch a lock you don't own. (2) Never practice on a lock in daily use — use dedicated desk practice/cutaway locks only.",
        "Pin-Tumbler Mechanics: Springs push driver pins + key pins down. The plug turns only when every split aligns at the shear line.",
        "Security Pins (Defense): Spool and serrated pins catch on the shear line to resist raking.",
        "Home Hardening: Grade-1 deadbolt + 3-inch hardened strike-plate screws anchored into the wall stud."
      ],
      codeLabel: "Pin-Tumbler Stack & Home Audit",
      code: `  [ Springs ]
  [ Driver Pins ]  <-- Spool / serrated security pins resist manipulation
=== SHEAR LINE === (Plug turns only when all splits align here)
  [ Key Pins ]     <-- Cut to match your key bitting`,
      tryCmd: "echo 'Rule 1: Own the lock. Rule 2: Never practice on an in-use lock.'"
    },
    {
      id: "hw-rf-travel-defense",
      track: "hardware",
      level: "Core",
      step: 3,
      title: "RF Rolling Codes (Garages) & Hotel / Travel Defense",
      summary: "How garage RF and hotel keycards work — and practical protection for home & travel.",
      points: [
        "Garage RF (315/390/433 MHz): Retire pre-1990s fixed DIP-switch openers. Modern Rolling Codes (Security+ 2.0) advance a crypto counter each press so recorded signals are rejected.",
        "RFID/NFC: Legacy 125 kHz prox badges are unencrypted; modern 13.56 MHz DESFire cards use AES encryption.",
        "Hotel & Travel Defense: Engage physical interior deadbolt + swing bar, carry a rubber doorstop wedge, use your phone hotspot or VPN instead of open hotel Wi-Fi, and use your own USB power brick."
      ],
      codeLabel: "RF & Travel Security Checklist",
      code: `- Fixed DIP RF (old):      Static signal -> upgrade to Rolling Code
- Rolling Code (modern):   One-time crypto counter -> blocks replay
- Hotel Defense:           Deadbolt + wedge + personal hotspot + own power brick`,
      tryCmd: "echo 'Check garage opener supports Rolling Code (Security+ 2.0).'"
    },
    {
      id: "hw-cyberdeck-build",
      track: "hardware",
      level: "Applied",
      step: 4,
      title: "Building a DIY Cyberdeck & Off-Grid LoRa Mesh Rig",
      summary: "Rugged portable Linux terminal + encrypted Meshtastic off-grid comms + receive-only SDR lab.",
      points: [
        "Core: Raspberry Pi 5 (8 GB) + 5–7\" screen + 40% mini keyboard + USB-C PD battery bank inside a Pelican 1150/1200 case.",
        "Off-Grid Mesh (Meshtastic): 915 MHz (US license-free) LoRa node gives AES-256 encrypted peer-to-peer text & GPS miles off-grid.",
        "Receive-Only RF Lab: $35 RTL-SDR Blog V4 USB dongle lets you legally inspect radio spectrum, weather satellites, and aircraft ADS-B (1090 MHz)."
      ],
      codeLabel: "Cyberdeck Linux Starter Install (Raspberry Pi OS)",
      code: `sudo apt update && sudo apt install -y tmux vim python3-venv nmap tshark tcpdump curl jq`,
      tryCmd: "uname -m && sw_vers"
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
      explain: "Flags [S] is SYN. Flags [R.] is RST-ACK (Reset). An immediate RST reply means the port is closed."
    },
    {
      id: "d-net-2",
      track: "networking",
      type: "mcq",
      label: "Read Raw HTTP Response",
      snippet: `HTTP/1.1 403 Forbidden
Server: nginx/1.18.0
X-Powered-By: Express`,
      question: "What does status 403 mean compared to 401?",
      options: [
        "403 means the page does not exist.",
        "403 means the server crashed on SQL.",
        "403 means the server understood your request but explicitly refused permission.",
        "403 means redirect to HTTPS."
      ],
      answer: 2,
      explain: "401 = Not logged in. 403 = Permission explicitly denied."
    },
    {
      id: "d-net-3",
      track: "networking",
      type: "cmd",
      label: "Wireshark Display Filter",
      snippet: `Goal: Filter a .pcap in Wireshark to show ONLY HTTP POST requests.`,
      question: "Type the Wireshark display filter:",
      prompt: "wireshark >",
      accepted: [
        'http.request.method == "POST"',
        'http.request.method=="POST"',
        "http.request.method == 'POST'",
        "http.request.method == POST"
      ],
      displayAnswer: 'http.request.method == "POST"',
      explain: 'http.request.method == "POST" isolates logins, form submits, and API writes.'
    },
    {
      id: "d-net-4",
      track: "networking",
      type: "mcq",
      label: "Bind Address Safety Check",
      snippet: `python3  4122 jdalman   IPv4 TCP 127.0.0.1:8888 (LISTEN)
python3  4910 jdalman   IPv4 TCP *:9000 (LISTEN)`,
      question: "Which port is exposed to other devices on your Wi-Fi / hotspot?",
      options: [
        "Port 8888 (127.0.0.1:8888)",
        "Port 9000 (*:9000)",
        "Both are local-only",
        "Neither is listening"
      ],
      answer: 1,
      explain: "127.0.0.1 is loopback (Mac only). *:9000 binds to all interfaces including Wi-Fi."
    },
    {
      id: "d-term-1",
      track: "terminal",
      type: "cmd",
      label: "Terminal Command — Raw HTTP Headers",
      snippet: `Goal: Fetch http://127.0.0.1:8888/items AND print response headers + body.`,
      question: "Type the curl command:",
      prompt: "jdalman@neo ~ %",
      accepted: [
        "curl -i http://127.0.0.1:8888/items",
        "curl -v http://127.0.0.1:8888/items",
        "curl --include http://127.0.0.1:8888/items"
      ],
      displayAnswer: "curl -i http://127.0.0.1:8888/items",
      explain: "curl -i prints the HTTP status line and all response headers above the body."
    },
    {
      id: "d-term-2",
      track: "terminal",
      type: "mcq",
      label: "macOS zsh Quoting Gotcha",
      snippet: `❯ curl -i http://127.0.0.1:8888/echo?test=1
zsh: no matches found: http://127.0.0.1:8888/echo?test=1`,
      question: "Why did macOS zsh throw 'no matches found' here?",
      options: [
        "curl is not installed on macOS.",
        "zsh treats '?' as a filename wildcard unless you wrap the URL in quotes.",
        "Port 8888 is blocked by FileVault.",
        "HTTP URLs cannot contain numbers."
      ],
      answer: 1,
      explain: 'Always wrap URLs containing "?" or "&" in quotes: curl -i "http://127.0.0.1:8888/echo?test=1".'
    },
    {
      id: "d-py-1",
      track: "python",
      type: "mcq",
      label: "Read Python f-String",
      snippet: `host = "127.0.0.1"
port = 8888
print(f"http://{host}:{port}")`,
      question: "What does the letter 'f' before the quotes do in Python?",
      options: [
        "It opens a file on disk.",
        "It marks a formatted string (f-string) so Python replaces {host} and {port} with their variable values.",
        "It converts the string to a floating-point number.",
        "It forces uppercase output."
      ],
      answer: 1,
      explain: "An f-string evaluates variables inside {curly braces} directly inside the string → prints http://127.0.0.1:8888."
    },
    {
      id: "d-py-2",
      track: "python",
      type: "mcq",
      label: "Read Base64 Python Code",
      snippet: `import base64, json
raw = "eyJ1c2VyIjogImFsZXgiLCAicm9sZSI6ICJ1c2VyIn0="
data = json.loads(base64.b64decode(raw).decode())
print(data["role"])`,
      question: "What does this Python script print?",
      options: ["alex", "user", "admin", "It crashes because Base64 needs a decryption key."],
      answer: 1,
      explain: "Base64 is encoding, not encryption. Decoding yields {\"user\": \"alex\", \"role\": \"user\"} → prints 'user'."
    },
    {
      id: "d-web-1",
      track: "webcode",
      type: "mcq",
      label: "Read Frontend JavaScript",
      snippet: `// Line 1: el.textContent = userInput;
// Line 2: el.innerHTML = userInput;`,
      question: "Why is Line 1 (.textContent) much safer than Line 2 (.innerHTML) when displaying untrusted user input?",
      options: [
        ".textContent runs twice as fast on Wi-Fi.",
        ".textContent inserts plain text only and never executes <script> or HTML tags (prevents XSS).",
        ".innerHTML only works in Python.",
        ".textContent encrypts the browser cookie."
      ],
      answer: 1,
      explain: "Writing untrusted input into .innerHTML lets an attacker inject HTML/JS (Cross-Site Scripting). .textContent always treats it strictly as plain text."
    },
    {
      id: "d-web-2",
      track: "webcode",
      type: "mcq",
      label: "Fix Vulnerable SQL Query",
      snippet: `cur.execute(f"SELECT name FROM items WHERE name = '{user_input}'")`,
      question: "Which replacement blocks SQL Injection properly?",
      options: [
        "cur.execute(\"SELECT name FROM items WHERE name = '\" + user_input + \"'\")",
        'cur.execute("SELECT name FROM items WHERE name = ?", (user_input,))',
        "cur.execute(f\"SELECT name FROM items WHERE name = '{user_input.lower()}'\")",
        "Wrap the f-string in print()"
      ],
      answer: 1,
      explain: "Using '?' with a tuple (user_input,) sends data separately from SQL syntax so input can never alter the query."
    },
    {
      id: "d-sec-1",
      track: "secops",
      type: "mcq",
      label: "Blue Team — Read Access Log",
      snippet: `11:10:02 127.0.0.1 GET /api/orders/101 200
11:10:03 127.0.0.1 GET /api/orders/102 200
11:10:04 127.0.0.1 GET /api/orders/103 200
11:10:05 127.0.0.1 GET /api/orders/104 404`,
      question: "What attack pattern is showing up in this access log?",
      options: [
        "DNS amplification",
        "Sequential IDOR enumeration (scraping user records by ID)",
        "Normal CSS loading",
        "Wi-Fi deauth"
      ],
      answer: 1,
      explain: "1-second sequential incrementing IDs returning 200 OK is classic IDOR scraping."
    },
    {
      id: "d-hw-1",
      track: "hardware",
      type: "mcq",
      label: "Wi-Fi Protocol Defense",
      snippet: `Security: WPA2-PSK · WPS: Enabled · Password: Summer2026`,
      question: "What are the two biggest weaknesses in this Wi-Fi setup?",
      options: [
        "5 GHz is unencrypted.",
        "WPS is enabled and the password is short/dictionary-guessable.",
        "WPA2 is weaker than WEP.",
        "The password has numbers."
      ],
      answer: 1,
      explain: "Disable WPS, switch to WPA3 (or WPA2/WPA3 AES), and use a 16+ char random passphrase."
    },
    {
      id: "d-hw-2",
      track: "hardware",
      type: "mcq",
      label: "RF Rolling Codes (Garage Openers)",
      snippet: `Unit A: Fixed 10 DIP switches (same signal every press)
Unit B: Rolling Code (cryptographic counter advances each press)`,
      question: "Why does Unit B defeat a basic RF replay?",
      options: [
        "It uses 5G cellular.",
        "Each press sends a one-time code, so the receiver rejects previously captured signals.",
        "It disables Wi-Fi.",
        "It cannot be received by antennas."
      ],
      answer: 1,
      explain: "Rolling codes advance a synchronized cryptographic counter so old recorded signals are rejected."
    }
  ],

  // ==================== CLEAN ORGANIZED CHEAT SHEETS ====================
  reference: [
    // Terminal
    { cat: "terminal", key: "pwd", title: "Where Am I?", desc: "Prints the exact folder path you are currently standing in.", tip: "Finder equivalent: looking at the folder name at the top of the window." },
    { cat: "terminal", key: "ls  /  ls -la", title: "Look Inside Folder", desc: "ls lists files in front of you. ls -la shows details + hidden dot-files.", tip: "Always run ls after cd so you can see what files are in the folder." },
    { cat: "terminal", key: "cd <folder>  ·  cd ..  ·  cd ~  ·  cd -", title: "Move Forward / Back / Home", desc: "cd Labs = go INTO Labs · cd .. = go BACK UP 1 folder (space required!) · cd ~ = jump Home · cd - = previous folder.", tip: "Most common mistake: forgetting the space in 'cd ..' (typing 'cd..' gives an error)." },
    { cat: "terminal", key: "cat <file>", title: "Read a File on Screen", desc: "Prints all the text inside a file directly into Terminal so you can read it.", tip: "Finder equivalent: opening a .txt note to read it. Short for 'concatenate'." },
    { cat: "terminal", key: "head -n 5  ·  tail -n 5  ·  tail -f", title: "Read Top / Bottom / Live Log", desc: "head = first 5 lines · tail = last 5 lines · tail -f = watch a log live.", tip: "Press Ctrl+C to stop watching tail -f." },
    { cat: "terminal", key: "mkdir  ·  touch  ·  cp  ·  mv  ·  rm  ·  clear", title: "Create, Copy, Rename, Delete", desc: "mkdir = new folder · touch = blank file · cp = copy · mv = move/rename · rm = delete (no Trash!) · clear = wipe screen.", tip: "On Mac, type 'open .' to open your current Terminal folder in Mac Finder!" },
    { cat: "terminal", key: 'grep -E "401|403|500" access.log', title: "Search Inside a File", desc: "Prints only lines matching your search word(s). Use | for OR with -E.", tip: "Pipe any command into grep: lsof -i | grep LISTEN" },
    { cat: "terminal", key: 'curl -i "http://127.0.0.1:8888/echo?test=1"', title: "Fetch Raw Web Response", desc: "Prints HTTP status, response headers, and body. Always quote URLs with '?' in zsh!", tip: "Add -X POST -H 'Content-Type: application/json' -d '{...}' for POST calls." },
    { cat: "terminal", key: "nmap -sV -p 80,443,8888 127.0.0.1", title: "Port & Service Scan", desc: "Checks specific ports and grabs exact service/version banners.", tip: "Only scan 127.0.0.1 or authorized in-scope targets." },
    { cat: "terminal", key: "lsof -nP -iTCP -sTCP:LISTEN", title: "Mac Open Listening Ports", desc: "Shows every app currently listening on TCP on your Mac.", tip: "Blue Team check: make sure local apps bind 127.0.0.1, not *." },
    { cat: "terminal", key: "sudo tcpdump -i lo0 -w out.pcap port 8888", title: "Capture Local Packets", desc: "Saves localhost traffic on port 8888 into a .pcap file for Wireshark.", tip: "Press Ctrl+C to stop, then open -a Wireshark out.pcap." },

    // Python
    { cat: "python", key: 'name = "josh" · port = 8888', title: "Variables & Types", desc: 'Strings ("text"), ints (8888), floats (12.5), booleans (True/False).', tip: "Check any variable's type with type(port)." },
    { cat: "python", key: 'url = f"http://{host}:{port}"', title: "f-Strings (Formatted Strings)", desc: "Put 'f' before quotes to insert variables inside {curly braces}.", tip: "Cleaner and safer than gluing strings with '+'." },
    { cat: "python", key: "ports = [22, 80, 443] · for p in ports:", title: "Lists & For Loops", desc: "Lists use [brackets]. Loops end with ':' and indent 4 spaces.", tip: "range(101, 106) generates numbers 101, 102, 103, 104, 105." },
    { cat: "python", key: 'user = {"role": "admin"} · user.get("role")', title: "Dictionaries (Key/Value)", desc: "Uses {curly braces} just like JSON. .get() safely reads keys without crashing.", tip: "Access nested JSON cleanly: data.get('user', {}).get('role')." },
    { cat: "python", key: 'with open("access.log") as f: for line in f:', title: "Read Files Line-by-Line", desc: "Opens and auto-closes files cleanly. Use line.strip().split() to parse columns.", tip: "Never loads the whole file into RAM at once — works on huge logs." },
    { cat: "python", key: "json.loads(text) · base64.b64decode(s).decode()", title: "JSON & Base64", desc: "Convert raw JSON text into a Python dict, or decode Base64 strings/cookies.", tip: "Remember: import json, base64 at the top of your script." },
    { cat: "python", key: "urllib.request.urlopen(url, timeout=3)", title: "HTTP Requests (Built-In)", desc: "Fetch web pages/APIs with zero third-party installs.", tip: "Always set timeout=3 so hung targets don't freeze your script." },
    { cat: "python", key: 's.connect_ex(("127.0.0.1", 8888)) == 0', title: "TCP Port Check (Socket)", desc: "Returns 0 if the TCP port accepted the handshake (open).", tip: "Call s.settimeout(0.5) before connect_ex and s.close() after." },

    // HTML / CSS / JS
    { cat: "webcode", key: '<form action="/login" method="POST">', title: "HTML Forms & Inputs", desc: "action = target URL, method = GET/POST, <input name='...'> = parameter names sent.", tip: "Always inspect <input type='hidden'> — hidden in UI does NOT mean secure." },
    { cat: "webcode", key: '<a href="..."> · <script src="/app.js">', title: "HTML Links & Scripts", desc: "Shows all navigation routes and external JS files loaded by the page.", tip: "Open linked .js files in DevTools Sources to discover hidden API paths." },
    { cat: "webcode", key: "#id · .class · display: none", title: "CSS Selectors & Visibility", desc: "# matches an element's id, . matches a class. CSS only controls visuals.", tip: "Security rule: hiding an admin button with CSS never protects the backend endpoint." },
    { cat: "webcode", key: 'const / let · fetch("/api/items")', title: "JavaScript Variables & API Calls", desc: "const = fixed variable, let = changeable. fetch() sends HTTP requests from the browser.", tip: "Check DevTools → Network → Fetch/XHR to watch every fetch() call live." },
    { cat: "webcode", key: "el.textContent vs el.innerHTML", title: "Safe vs Unsafe JS DOM Writes", desc: "textContent writes plain text safely; innerHTML parses raw HTML/JS (XSS risk).", tip: "Also watch document.cookie and localStorage when inspecting frontend auth." },

    // SQL
    { cat: "sql", key: "SELECT id, name FROM items WHERE id = 101;", title: "SQL SELECT & WHERE", desc: "Reads specific columns from a table matching a condition.", tip: "Use LIKE '%text%' for partial text matches." },
    { cat: "sql", key: "INSERT INTO / UPDATE / DELETE FROM", title: "SQL Write Commands", desc: "INSERT adds rows, UPDATE modifies existing rows, DELETE removes rows.", tip: "Never run UPDATE or DELETE without a WHERE clause!" },
    { cat: "sql", key: 'cur.execute("... WHERE id = ?", (val,))', title: "Parameterized SQL (Defense)", desc: "Passes user input strictly as data via '?' placeholder — blocks SQL injection.", tip: "Note the trailing comma in (val,) — required for a 1-item tuple in Python." },

    // Networking & Ports
    { cat: "ports", key: "22 (SSH) · 53 (DNS) · 80 (HTTP) · 443 (HTTPS)", title: "Core Internet Ports", desc: "SSH remote shell, DNS name lookup, unencrypted web, TLS-encrypted web.", tip: "80 sends plain text readable in Wireshark; 443 encrypts traffic with TLS." },
    { cat: "ports", key: "21 (FTP) · 445 (SMB) · 3389 (RDP)", title: "High-Risk Exposed Ports", desc: "File transfer, Windows file sharing, Windows Remote Desktop.", tip: "Defense: 445 and 3389 should NEVER be exposed directly to the public internet." },
    { cat: "ports", key: "3306 (MySQL) · 5432 (Postgres) · 8080/8888", title: "Databases & Local Dev", desc: "DB ports should stay localhost/private; 8080 = Burp default, 8888 = Blackbox Lab.", tip: "Verify DBs only listen on 127.0.0.1 or internal VPC." },
    { cat: "ports", key: "200 · 302 · 401 · 403 · 404 · 500", title: "HTTP Status Codes", desc: "200 OK · 302 Redirect · 401 Login needed · 403 Denied · 404 Missing · 500 Crash.", tip: "401 vs 403 and unexpected 500s are your biggest clues when testing." },

    // Wireshark
    { cat: "wireshark", key: 'http · http.request.method == "POST"', title: "HTTP Packet Filters", desc: "Show plain HTTP traffic or isolate only POST requests (logins/writes).", tip: "Right-click any packet → Follow → HTTP Stream." },
    { cat: "wireshark", key: "http.response.code >= 400 · tcp.port == 8888", title: "Errors & Port Filters", desc: "Spot 4xx/5xx errors or isolate a single port like your local lab.", tip: "Combine filters with && (AND) or || (OR)." },
    { cat: "wireshark", key: "dns · tcp.flags.syn == 1 && tcp.flags.ack == 0", title: "DNS & Port Scan Detection", desc: "See all domains looked up, or every new TCP SYN connection attempt.", tip: "Hundreds of SYNs from one IP to many ports = port scan." },

    // Hardware & RF
    { cat: "hardware", key: "315 / 390 / 433 MHz · Rolling Code", title: "Sub-GHz Garage & Fobs", desc: "Modern openers use Rolling Codes (Security+ 2.0) so recorded signals are rejected.", tip: "Retire legacy fixed DIP-switch garage openers." },
    { cat: "hardware", key: "915 MHz (US) · LoRa / Meshtastic", title: "Off-Grid Mesh Comms", desc: "License-free ISM band for AES-encrypted peer-to-peer text without cell towers.", tip: "Great companion radio for a Raspberry Pi cyberdeck." },
    { cat: "hardware", key: "125 kHz vs 13.56 MHz · WPA3-SAE", title: "RFID/NFC & Wi-Fi Defense", desc: "13.56 MHz DESFire (AES) > 125 kHz Prox · WPA3-SAE stops offline Wi-Fi cracking.", tip: "Disable WPS and use 16+ char random Wi-Fi passphrases." },
    { cat: "hardware", key: "Shear Line · Spool / Serrated Pins", title: "Physical Lock Mechanics", desc: "Pin-tumbler plugs rotate only when key/driver splits meet the shear line.", tip: "Anchor door strike plates with 3-inch screws into the framing stud." }
  ],

  labs: [
    {
      id: "lab-1-http",
      title: "Lab 1 · Raw HTTP Headers, Status Codes & Cookies (Terminal)",
      goal: "Inspect real HTTP traffic directly from your Mac terminal without a browser hiding headers.",
      offenseSteps: [
        "Start the local lab: python3 ~/Blackbox/Labs/http_lab_server.py",
        "Inspect root JSON & headers: curl -i http://127.0.0.1:8888/",
        'Send a custom header to /echo: curl -i -H "X-Operator: josh" "http://127.0.0.1:8888/echo?test=1"',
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
      goal: "Use Burp Suite Community + its built-in isolated browser on official free PortSwigger cloud labs.",
      offenseSteps: [
        "Open Burp Suite → Proxy → Open Browser (built-in isolated Chromium browser!).",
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
