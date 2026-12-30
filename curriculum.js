// Blackbox v2.0 — 4-Phase Mastery Curriculum (Basic -> Mastery), Instant Checks, Free .org Deep-Dive Links & Cheat Sheets
window.BLACKBOX_DATA = {
  phases: [
    {
      id: "phase1",
      num: "Phase 1",
      title: "Foundations",
      desc: "File types, real developer tools, Terminal skills & keyboard-first Vim/LazyVim workflow."
    },
    {
      id: "phase2",
      num: "Phase 2",
      title: "Full-Stack Code",
      desc: "Python, HTML/CSS/JS, SQL databases, and building & securing apps from scratch."
    },
    {
      id: "phase3",
      num: "Phase 3",
      title: "Networks, Security & Forensics",
      desc: "Packets, web auditing, system/hotspot hardening, DFIR, and MITRE ATT&CK concepts."
    },
    {
      id: "phase4",
      num: "Phase 4",
      title: "Hardware, Servers & Offline AI",
      desc: "Physical/RF defense, 24/7 home servers, Cyberdecks, Kiwix offline docs & local AI."
    }
  ],

  tracks: {
    phase1: "Phase 1 · Foundations",
    phase2: "Phase 2 · Full-Stack Code",
    phase3: "Phase 3 · Networks, Security & Forensics",
    phase4: "Phase 4 · Hardware, Servers & Offline AI"
  },

  lessons: [
    // ==================== PHASE 1: FOUNDATIONS ====================
    {
      id: "p1-filetypes",
      phase: "phase1",
      level: "Basic",
      step: 1,
      title: "File Types & What Every Extension Does",
      plain: "Every software project — including your Reseller app, Built to Last, and Blackbook — is just a folder of plain-text files with different endings (extensions). Knowing the ending immediately tells you what job that file does.",
      points: [
        ".html (Structure), .css (Visual Styling), .js (Interactive Logic): The 3 files every web browser reads to draw and run a web app.",
        ".json (Structured Data): Human-readable key/value lists (like settings, API responses, and backup exports) written inside { } and [ ].",
        ".py (Python Script) & .sh (Shell Script): Programs your computer runs directly in Terminal or as a backend server.",
        ".sql / .db / .sqlite (Databases), .log (Event History), .pcap (Captured Network Packets), .env (Secret Keys — never upload to GitHub!), .md (Formatted Notes)."
      ],
      codeLabel: "Inside a Real App Folder (Like Blackbook or Reseller)",
      code: `my_app/
├── index.html      # Page skeleton (buttons, headings, inputs)
├── styles.css      # Colors, fonts, spacing, dark mode
├── app.js          # Click handlers, math, talking to the server
├── server.py       # Python backend listening on a local port
├── backup.json     # Structured data export: {"name": "Blackbook", "v": 4}
├── bills.db        # SQLite database file storing saved rows
├── .env            # Private API keys (kept OUT of Git!)
└── access.log      # Plain-text log of every request received`,
      tryCmd: "ls -la ~/programs/blackbox",
      check: {
        q: "What kind of data lives inside a .json file (like manifest.json)?",
        opts: [
          "Compiled machine code that cannot be read by humans.",
          "Structured plain-text data organized in key/value pairs and lists.",
          "Captured Wi-Fi radio packets.",
          "Visual CSS colors and fonts."
        ],
        ans: 1,
        why: "JSON (JavaScript Object Notation) is the universal plain-text format for saving structured data and sending data between a frontend and backend."
      },
      links: [
        { label: "MDN · Working with JSON", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON" }
      ]
    },
    {
      id: "p1-tools",
      phase: "phase1",
      level: "Basic",
      step: 2,
      title: "Tools of the Trade (Git, IDEs, Databases & Hosting)",
      plain: "Building and securing software isn't memorizing everything — it's knowing which product handles which job. Here is the exact toolkit behind modern apps and security work.",
      points: [
        "Git & GitHub (Version Control): Git tracks every change you make like an unlimited Save/Undo history; GitHub stores your code online and lets you publish apps.",
        "Terminal (zsh on Mac / bash on Linux) & IDE (VS Code): Terminal runs commands and scripts directly; an IDE is a smart code editor with syntax highlighting and search.",
        "Databases: SQLite (.db file) stores data locally on one machine; PostgreSQL / Supabase stores synced cloud data for multiple devices (like phones).",
        "Hosting & Security Tools: GitHub Pages / Cloudflare host web apps; Burp Suite inspects web traffic; Wireshark inspects raw network packets."
      ],
      codeLabel: "The 4 Core Git Commands You Use Every Day",
      code: `git status                      # What files did I change?
git add index.html app.js       # Stage the files I want to save
git commit -m "Fix layout"      # Save a labeled snapshot locally
git push origin main            # Upload snapshots to GitHub`,
      tryCmd: "git -C ~/programs/blackbox status",
      check: {
        q: "What is the main difference between Git and GitHub?",
        opts: [
          "Git is a local version-control tool on your Mac; GitHub is the website that hosts your Git repositories online.",
          "Git is for Python and GitHub is only for HTML.",
          "Git is a database and GitHub is a firewall.",
          "They are two completely unrelated tools."
        ],
        ans: 0,
        why: "Git runs locally on your computer to track file history; GitHub is the cloud service where you push and share Git repos (and host sites via GitHub Pages)."
      },
      links: [
        { label: "Pro Git Free Book (git-scm.com)", url: "https://git-scm.com/book/en/v2" }
      ]
    },
    {
      id: "term-basics",
      phase: "phase1",
      level: "Basic",
      step: 3,
      title: "Terminal Basics: Moving & Reading Files (Finder Equivalents)",
      plain: "Think of Terminal as Mac Finder without a mouse. Instead of double-clicking folders and notes, you type short 2-to-4 letter words — always putting a SPACE between the command and the target.",
      points: [
        "pwd (Where am I?) & ls (Look inside this folder). Add -l (Long list: first letter 'd' = folder, '-' = file) and -a (All files, including hidden dot-files like .git, .gitignore, .venv) → combined as ls -la.",
        "cd Labs (Go FORWARD into Labs) · cd .. (Go BACK UP 1 folder — space required!) · cd ~ (Jump HOME) · cd - (Flip back to previous folder).",
        "cat file.txt (Read a file): Prints the text inside a file right onto your screen (like opening a .txt note). head -n 5 reads the top; tail -n 5 reads the bottom.",
        "mkdir folder (New Folder) · touch file (Blank File) · cp (Copy) · mv (Move/Rename) · rm (Delete — no Trash!) · clear (Wipe screen)."
      ],
      codeLabel: "Plain-English Folder & File Commands",
      code: `pwd                        # Where am I? -> /Users/jdalman/Blackbox
ls -la                     # Show all files (including hidden .files)
cd Labs                    # Walk FORWARD into Labs
cd ..                      # Walk BACK UP 1 folder (always include space!)
cd ~                       # Jump straight to Home (/Users/jdalman)
cat Notes/ports.txt        # Print text inside ports.txt on screen
clear                      # Wipe clutter off your screen`,
      tryCmd: "pwd && ls -la ~/Blackbox",
      check: {
        q: "You are inside ~/Blackbox/Labs and want to move back up ONE folder to ~/Blackbox. What do you type?",
        opts: ["cd..", "cd ..", "cd ~", "cat .."],
        ans: 1,
        why: "cd .. (with a space!) moves up one parent folder. Typing cd.. without a space throws an error, and cd ~ jumps all the way to /Users/jdalman."
      },
      links: [
        { label: "Ubuntu Linux Command Line Guide", url: "https://ubuntu.com/tutorials/command-line-for-beginners" }
      ]
    },
    {
      id: "term-curl-nmap",
      phase: "phase1",
      level: "Core",
      step: 4,
      title: "Terminal Power Tools (grep, Pipes, curl, lsof & nmap)",
      plain: "Once you can move around folders, these 5 commands turn Terminal into a superpower — letting you search giant logs in milliseconds and talk directly to servers without a browser.",
      points: [
        "grep '404' access.log prints only lines containing '404'. Add -E to match multiple terms: grep -E '401|403|500' access.log.",
        "The pipe (|) sends the output of one command straight into the next: cat access.log | grep 403.",
        "curl -i fetches a raw web response (status + headers + body). On macOS zsh, ALWAYS wrap URLs containing '?' in quotes!",
        "lsof -nP -iTCP -sTCP:LISTEN shows open ports on YOUR Mac; nmap -sV checks ports/versions on authorized targets."
      ],
      codeLabel: "Searching Logs & Talking to Servers Raw",
      code: `# Filter error codes from a log file
grep -E "401|403|500" ~/Blackbox/Labs/access.log

# Raw HTTP request (quoted because '?' is a zsh wildcard!)
curl -i "http://127.0.0.1:8888/echo?test=1"

# Check what programs are listening on YOUR Mac right now
lsof -nP -iTCP -sTCP:LISTEN`,
      tryCmd: "lsof -nP -iTCP -sTCP:LISTEN",
      check: {
        q: "Why does macOS zsh say 'no matches found' if you run curl -i http://127.0.0.1:8888/echo?test=1 without quotes?",
        opts: [
          "curl does not support query strings.",
          "zsh treats '?' as a filename wildcard unless the URL is wrapped in quotes.",
          "Port 8888 requires sudo.",
          "HTTP cannot contain the '=' sign."
        ],
        ans: 1,
        why: 'In zsh, ? matches any single character in local filenames. Always quote URLs containing ? or &: curl -i "http://127.0.0.1:8888/echo?test=1".'
      },
      links: [
        { label: "curl Everything Free Book", url: "https://everything.curl.dev/" }
      ]
    },
    {
      id: "p1-keyboard-vim",
      phase: "phase1",
      level: "Core",
      step: 5,
      title: "Keyboard-Only Mastery: Shell Configs, Ghostty, Zed Vim Mode & LazyVim",
      plain: "Staying inside the keyboard instead of constantly reaching for a mouse saves hand and wrist strain while making you faster on Mac and remote Linux servers. Follow this stress-free path: Terminal shortcuts → Zed Vim Mode (training wheels) → Neovim + LazyVim.",
      points: [
        "Stage 1 · Terminal Home Base (~/.zshrc & Ghostty): Keep hands on the keyboard with short aliases (ll, bb, prog, ports, buck), Ctrl+C to cancel stuck commands, source ~/.zshrc to reload, and Ghostty splits (Cmd+D side-by-side, Cmd+Shift+, to reload config).",
        "Stage 2 · Zed + Vim Mode (Training Wheels): Start coding in Zed for instant syntax error highlights and autocomplete, then turn on Vim Mode in Settings so you learn Normal Mode (Esc) and Insert Mode (i) with zero risk.",
        "Stage 3 · Vim's Verb + Target Language: Combine 1 action + 1 target in 2–3 taps without mouse highlighting — h/j/k/l (move), w/b (jump words), dd (delete line), yy + p (copy/paste line), u (undo), ci' (change inside quotes), :wq (save & quit), :q! (quit without saving).",
        "Stage 4 · Graduate to Neovim + LazyVim: Once Normal/Insert modes feel automatic, LazyVim turns nvim into a full modern IDE right inside Ghostty (file tree, live error highlights, fuzzy finder, and a Space-key shortcut menu) — 100% mouse-free."
      ],
      codeLabel: "Your Keyboard-First Progression & Core Vim Keys",
      code: `# 1. Terminal & Ghostty (Zero Mouse)
Cmd + D              # Split Ghostty side-by-side (Cmd+W closes pane)
Cmd + Shift + ,      # Reload ~/.config/ghostty/config live
source ~/.zshrc      # Reload new aliases after nano ~/.zshrc
Ctrl + C             # Cancel any stuck command instantly

# 2. Core Vim Motions (Zed Vim Mode -> Neovim / LazyVim)
i        # Enter Insert Mode (type normally)
Esc      # Return to Normal Mode (navigation & edit commands)
h j k l  # Left / Down / Up / Right (home row — no arrow keys needed)
w / b    # Jump forward / backward one word
dd       # Delete entire line     |  u = Undo
yy / p   # Copy (yank) line / Paste below
ci'      # Change Inside '...' (deletes inside quotes & enters Insert Mode!)
:wq      # Save & quit            |  :q! = Quit WITHOUT saving`,
      tryCmd: "bat --paging=never ~/.config/ghostty/config",
      check: {
        q: "Your cursor is on alias prog='cd ~/programs' in Vim (or Zed Vim Mode). What does typing ci' in Normal Mode do?",
        opts: [
          "Closes the terminal window immediately.",
          "Deletes everything inside the single quotes and puts you in Insert Mode ready to type the replacement — zero mouse highlighting.",
          "Copies the file to GitHub.",
          "Switches to a light color theme."
        ],
        ans: 1,
        why: "ci' stands for Change Inside single quotes (verb + target). That's how Vim lets you edit fast without ever touching a mouse!"
      },
      links: [
        { label: "LazyVim Official Docs (lazyvim.org)", url: "https://www.lazyvim.org/" },
        { label: "Neovim Documentation (neovim.io)", url: "https://neovim.io/doc/" },
        { label: "Ghostty Terminal Docs (ghostty.org)", url: "https://ghostty.org/docs" }
      ]
    },

    // ==================== PHASE 2: FULL-STACK CODE ====================
    {
      id: "py-basics-vars",
      phase: "phase2",
      level: "Basic",
      step: 1,
      title: "Python From Zero: Variables, f-Strings, Lists, Dicts & Files",
      plain: "Python is the #1 language for both automation and security scripting because it reads almost like plain English. Learn these 5 building blocks and you can read 80% of real security scripts.",
      points: [
        "Variables store data: host = \"127.0.0.1\" (string = text in quotes), port = 8888 (int = whole number, no quotes).",
        "f-Strings (Formatted Strings): Put the letter f before quotes to insert variables inside {curly braces}: f\"http://{host}:{port}\".",
        "Lists [22, 80, 443] hold ordered items (loop with 'for p in ports:'). Dictionaries {\"role\": \"user\"} hold key/value pairs just like JSON (read safely with d.get(\"role\")).",
        "Files & Stdlib: Read logs line-by-line with 'with open(path) as f:', talk to web APIs with urllib.request, parse JSON with json.loads(), and test ports with socket."
      ],
      codeLabel: "Real 10-Line Python Script (Zero Extra Installs)",
      code: `host = "127.0.0.1"              # string (text)
ports = [22, 80, 443, 8888]     # list of integers

for port in ports:              # loop ends with colon (:)
    url = f"http://{host}:{port}"  # f-string inserts variables
    print("Target:", url)

user = {"name": "josh", "role": "admin"}  # dict (like JSON)
print("Role:", user.get("role"))          # safe lookup`,
      tryCmd: 'python3 -c \'host="127.0.0.1"; port=8888; print(f"http://{host}:{port}")\'',
      check: {
        q: "What does the letter 'f' right before the quotes in f\"http://{host}:{port}\" mean?",
        opts: [
          "File — it saves the text to disk.",
          "Formatted string — Python plugs variable values into {host} and {port}.",
          "Float — it converts text into decimals.",
          "Function — it defines a new command."
        ],
        ans: 1,
        why: 'f stands for "formatted". Anywhere Python sees {variable} inside an f-string, it swaps in that variable\'s value cleanly.'
      },
      links: [
        { label: "Official Python 3 Tutorial (docs.python.org)", url: "https://docs.python.org/3/tutorial/" }
      ]
    },
    {
      id: "web-html-css",
      phase: "phase2",
      level: "Core",
      step: 2,
      title: "Frontend Code: Reading HTML, CSS & JavaScript in Real Apps",
      plain: "When you open your Reseller app, Blackbook, or any website, your browser downloads 3 languages. Even if you don't memorize CSS, knowing how HTML & JS work lets you read your own apps AND spot web bugs.",
      points: [
        "HTML builds the skeleton using <tags>: <form action='/login' method='POST'>, <input name='sku'>, <button id='saveBtn'>, <script src='app.js'>.",
        "CSS paints the visuals using selectors (#id, .class). Security rule: hiding a button with 'display: none' in CSS NEVER secures the backend!",
        "JavaScript makes the page live: const/let store values, addEventListener('click', ...) runs when you tap a button, and fetch('/api/items') sends/receives JSON from the backend.",
        "DOM Safety: el.textContent = input is SAFE (plain text only). el.innerHTML = input is RISKY if input comes from a user (allows XSS script injection)."
      ],
      codeLabel: "How a Real App Button Talks to a Server (HTML + JS)",
      code: `<!-- index.html -->
<button id="btnLoad">Load Items</button>
<div id="output"></div>

// app.js
document.getElementById("btnLoad").addEventListener("click", async () => {
  const res = await fetch("/api/items");   // Ask backend for JSON
  const data = await res.json();           // Parse JSON into JS object
  document.getElementById("output").textContent = data.items[0].name;
});`,
      tryCmd: 'node -e \'const d = JSON.parse("{\\"sku\\":\\"BFT-01\\"}"); console.log(d.sku)\'',
      check: {
        q: "In JavaScript, what does fetch('/api/items') do?",
        opts: [
          "Changes the page background color.",
          "Sends an HTTP request from the browser to the backend server to get or send data.",
          "Saves a file to your Mac Desktop.",
          "Compiles Python code."
        ],
        ans: 1,
        why: "fetch() is the bridge between the frontend (browser) and backend (server/database). Watching Fetch/XHR in DevTools shows every API call a site makes."
      },
      links: [
        { label: "MDN Web Docs · HTML, CSS & JS (developer.mozilla.org)", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development" }
      ]
    },
    {
      id: "web-sql-basics",
      phase: "phase2",
      level: "Core",
      step: 3,
      title: "Backend & SQL: How Servers Store & Query Data",
      plain: "Frontend code disappears when you close the browser unless you save it in localStorage or a Database. A backend server (like Python or Supabase) receives HTTP requests and runs SQL queries against database tables.",
      points: [
        "Think of a SQL database table like a strict spreadsheet: columns are fields (id, sku, price) and rows are records.",
        "The 4 core SQL commands (CRUD): SELECT (Read), INSERT (Create), UPDATE (Edit), DELETE (Remove) — plus WHERE to filter exact rows.",
        "SQLite saves the entire database in a single local file (bills.db). PostgreSQL (used by Supabase) runs as a multi-user cloud database.",
        "Golden Security Rule: NEVER glue user input into SQL with f-strings! Always use parameterized placeholders (?) so input is treated strictly as data."
      ],
      codeLabel: "Core SQL Commands + Safe Parameterized Python Query",
      code: `-- Read matching rows
SELECT id, name, price FROM inventory WHERE status = 'listed';

-- Safe Python query using '?' placeholder (blocks SQL Injection)
cur.execute(
    "SELECT id, name FROM inventory WHERE sku = ?",
    (user_sku,)   # trailing comma makes it a 1-item tuple!
)`,
      tryCmd: 'python3 -c \'import sqlite3; db=sqlite3.connect(":memory:"); db.execute("CREATE TABLE t(sku TEXT)"); db.execute("INSERT INTO t VALUES (?)", ("BFT-101",)); print(db.execute("SELECT * FROM t").fetchall())\'',
      check: {
        q: "Why do we use '?' placeholders in cur.execute('SELECT * FROM items WHERE sku = ?', (sku,)) instead of an f-string?",
        opts: [
          "Question marks run faster on Wi-Fi.",
          "Parameterized '?' queries separate user data from SQL instructions, preventing SQL Injection.",
          "SQLite does not support strings.",
          "It automatically encrypts the hard drive."
        ],
        ans: 1,
        why: "With '?', even if someone types ' OR '1'='1, the database searches literally for that weird text instead of executing it as SQL logic."
      },
      links: [
        { label: "SQLite Official SQL Reference (sqlite.org)", url: "https://www.sqlite.org/lang.html" }
      ]
    },
    {
      id: "p2-architecture-hardening",
      phase: "phase2",
      level: "Applied",
      step: 4,
      title: "Full-Stack Flow & Securing Your Own Apps",
      plain: "Every web app you build follows one simple loop: Browser → HTTP Request → Backend API → Database → JSON Response. Knowing this loop lets you debug broken features AND lock down your own apps before publishing.",
      points: [
        "Secrets Hygiene: Never hardcode admin passwords or private service-role keys inside public GitHub repos — keep them in .env files (listed in .gitignore).",
        "Server-Side Ownership Checks: Never trust the browser! Always verify WHO is logged in and that they own the record (e.g., Supabase Row-Level Security / RLS policies).",
        "Safe Cookies & Headers: Mark session cookies HttpOnly (blocks JS theft), Secure (HTTPS only), and SameSite=Lax.",
        "Local vs Cloud: Local Mac apps should bind strictly to 127.0.0.1 (never 0.0.0.0) so nobody on your Wi-Fi can reach them."
      ],
      codeLabel: "End-to-End Request Loop & App Hardening Checklist",
      code: `[Browser: HTML/CSS/JS]
   |  1. fetch("https://api.example.com/items") + Cookie/Token
   v
[Backend Server / Supabase RLS]
   |  2. Verify Auth + Validate Input + Parameterized SQL (?)
   v
[Database: SQLite / Postgres]
   |  3. Return ONLY rows owned by this user as JSON
   v
[Browser renders safely with .textContent]`,
      tryCmd: "lsof -nP -iTCP -sTCP:LISTEN",
      check: {
        q: "Why should a local personal app (like Blackbook on your Mac) bind to 127.0.0.1 instead of 0.0.0.0?",
        opts: [
          "127.0.0.1 makes Python run 10x faster.",
          "127.0.0.1 only accepts connections from your own Mac — nobody else on your Wi-Fi or hotspot can connect to it.",
          "0.0.0.0 blocks Safari from loading CSS.",
          "127.0.0.1 enables automatic cloud sync."
        ],
        ans: 1,
        why: "127.0.0.1 is the loopback interface (your Mac talking only to itself). 0.0.0.0 (* in lsof) listens on every network card including Wi-Fi."
      },
      links: [
        { label: "OWASP Cheat Sheet Series (owasp.org)", url: "https://cheatsheetseries.owasp.org/" }
      ]
    },

    // ==================== PHASE 3: NETWORKS, SECURITY & FORENSICS ====================
    {
      id: "net-tcp-handshake",
      phase: "phase3",
      level: "Basic",
      step: 1,
      title: "Networking & Packets: IPs, Ports, DNS, TCP & HTTP",
      plain: "Every time an app loads a page or syncs data, tiny packets cross the network. An IP address finds the right machine; a Port hands the packet to the right program; HTTP is the plain-text conversation inside.",
      points: [
        "IP Ranges: 127.0.0.1 = this Mac only. Private LAN (home/office): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Everything else is public internet.",
        "Key Ports: 22 (SSH), 53 (DNS), 80 (HTTP plain text), 443 (HTTPS encrypted), 8080 (Burp proxy), 8888 (Blackbox local lab).",
        "TCP 3-Way Handshake: SYN → SYN-ACK (open!) → ACK. Closed port replies RST; firewall drops silently (filtered).",
        "HTTP Status Codes: 200 OK · 301/302 Redirect · 401 Not Logged In · 403 Forbidden · 404 Not Found · 500 Server Crash."
      ],
      codeLabel: "TCP Handshake in tcpdump + Raw HTTP Response",
      code: `# 1. TCP 3-Way Handshake (SYN -> SYN-ACK -> ACK)
127.0.0.1.54321 > 127.0.0.1.8888: Flags [S]   (Client asks to connect)
127.0.0.1.8888 > 127.0.0.1.54321: Flags [S.]  (Server says port OPEN)
127.0.0.1.54321 > 127.0.0.1.8888: Flags [.]   (Connection established)

# 2. HTTP Response inside that TCP connection
HTTP/1.1 200 OK
Content-Type: application/json`,
      tryCmd: "nmap -sV -p 8888 127.0.0.1",
      check: {
        q: "In tcpdump, you send a SYN packet [S] to port 22 and the target immediately sends back RST [R.]. What does that mean?",
        opts: [
          "Port 22 is open and waiting for your password.",
          "Port 22 is CLOSED (machine is reachable, no program listening there).",
          "A firewall silently dropped the packet.",
          "DNS failed to resolve."
        ],
        ans: 1,
        why: "SYN-ACK [S.] = open. RST [R.] = closed. Total silence (timeout) = filtered/dropped by a firewall."
      },
      links: [
        { label: "MDN · An Overview of HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview" }
      ]
    },
    {
      id: "sec-idor-auth",
      phase: "phase3",
      level: "Core",
      step: 2,
      title: "Troubleshooting & Auditing Websites (DevTools, Burp & OWASP)",
      plain: "Whether you're fixing a bug on your own site or hunting a legal bug bounty, the workflow is identical: watch the exact requests in DevTools or Burp Suite, check status codes, and test if the server enforces rules.",
      points: [
        "Troubleshooting Any Website: Open Browser DevTools → Network tab (check red 4xx/5xx requests & JSON responses) + Console tab (check JS errors) + Application tab (check cookies & localStorage).",
        "IDOR (Broken Access Control): Changing /api/orders/101 to /102 returns someone else's data because the server forgot to check ownership.",
        "Auth & Token Bugs: Unsigned Base64 cookies can be decoded and altered unless the server signs them cryptographically (HMAC / JWT signature).",
        "XSS & SQLi: Untrusted input written to .innerHTML causes XSS; untrusted input concatenated into SQL strings causes SQL Injection."
      ],
      codeLabel: "4-Step Legal Web Audit Workflow (Authorized Targets Only)",
      code: `1. Read the program Scope & Rules first (never touch out-of-scope domains!)
2. Browse the app normally through Burp Suite HTTP History
3. Inspect endpoints, parameters, cookies, and 401/403/500 responses
4. Verify if server-side checks hold (ownership, input handling, auth)`,
      tryCmd: 'curl -i "http://127.0.0.1:8888/cookie-demo"',
      check: {
        q: "A site's Save button isn't working. Which Browser DevTools tab shows the exact HTTP status code (like 401, 404, or 500) returned by the server?",
        opts: ["Elements tab", "Network tab", "CSS Fonts tab", "Bookmarks bar"],
        ans: 1,
        why: "The Network tab shows every single HTTP request, headers sent, payload body, and the server's exact response code and error message."
      },
      links: [
        { label: "OWASP Top 10 Web Risks (owasp.org)", url: "https://owasp.org/www-project-top-ten/" },
        { label: "PortSwigger Free Web Security Academy", url: "https://portswigger.net/web-security" }
      ]
    },
    {
      id: "p3-hardening-opsec",
      phase: "phase3",
      level: "Core",
      step: 3,
      title: "System, Hotspot & Network Privacy Hardening (OPSEC)",
      plain: "Before testing anything, lock down your own gear. Good operational security (OPSEC) shrinks your attack surface on both your Mac and your mobile hotspot.",
      points: [
        "Mac Hardening: Full-disk encryption (FileVault), macOS Firewall + Stealth Mode (ignores unsolicited pings/probes), Automatic Security Updates, AirDrop set to No One.",
        "Outbound Visibility: Install LuLu (free open-source macOS firewall) to alert you whenever any unknown app or script tries to phone out to the internet.",
        "Hotspot & Wi-Fi Privacy: Use WPA3 + a strong random 16+ char passphrase, keep Private Wi-Fi Address (MAC randomization) enabled, use a neutral SSID (avoid personal names or flashy IT names), and avoid open public Wi-Fi without a VPN.",
        "Browser Isolation: Keep a completely separate testing browser profile (or Burp's built-in browser) with zero personal logins or banking cookies."
      ],
      codeLabel: "Quick Mac Security Self-Audit Commands",
      code: `# Check if FileVault disk encryption is ON
fdesetup status

# Check what TCP ports are currently listening on your Mac
lsof -nP -iTCP -sTCP:LISTEN

# Check your current Wi-Fi encryption (WPA2 vs WPA3)
system_profiler SPAirPortDataType | grep -E "PHY Mode|Channel|Security"`,
      tryCmd: "fdesetup status && lsof -nP -iTCP -sTCP:LISTEN",
      check: {
        q: "What does macOS Firewall 'Stealth Mode' do?",
        opts: [
          "Turns off your Wi-Fi completely.",
          "Stops your Mac from responding to unsolicited probes (like ICMP pings and port scans) from the network.",
          "Hides your screen brightness.",
          "Deletes your browser history."
        ],
        ans: 1,
        why: "Stealth Mode drops unsolicited probes silently so scanners on the same Wi-Fi/network get no reply confirming your Mac is even there."
      },
      links: [
        { label: "EFF Surveillance Self-Defense (ssd.eff.org)", url: "https://ssd.eff.org/" }
      ]
    },
    {
      id: "p3-dfir-mitre",
      phase: "phase3",
      level: "Applied",
      step: 4,
      title: "Digital Forensics (DFIR) & Adversary Concepts (MITRE ATT&CK)",
      plain: "When you read cybersecurity reports or MITRE ATT&CK, you'll see terms like 'Persistence' (how unauthorized access survives a reboot) and 'Collection / Sniffing' (how traffic or files are gathered). Digital Forensics (DFIR) is how defenders investigate a machine and uncover those footprints.",
      points: [
        "Persistence (Conceptual): Attackers try to survive reboots by hiding entries in OS startup locations — on macOS: ~/Library/LaunchAgents & /Library/LaunchDaemons; on Linux: cron jobs, systemd services, or ~/.zshrc; on Windows: Run registry keys & Scheduled Tasks.",
        "Traffic Collection / Sniffing (Conceptual): Reading packets crossing a network interface (e.g., Wireshark/tcpdump). Modern HTTPS/TLS encryption stops passive sniffers from reading web payloads, leaving only metadata (IPs, DNS/SNI).",
        "Forensic Artifacts Defenders Check: File hashes (shasum -a 256) to verify if a file was tampered with, timestamps & hidden files (ls -la, find), active sockets (lsof), access logs, and Wireshark .pcap captures.",
        "How to Read MITRE ATT&CK: Each technique has an ID (like T1543 for Startup/Launch Agents) explaining the concept, real-world examples, AND exact Detection & Mitigation steps."
      ],
      codeLabel: "Defensive Mac Forensics & Persistence Audit Commands",
      code: `# 1. Compute SHA-256 fingerprint of any file (proves integrity)
shasum -a 256 ~/Blackbox/Tools/log_analyzer.py

# 2. Audit user LaunchAgents (macOS startup persistence location!)
ls -la ~/Library/LaunchAgents

# 3. Inspect recent 4xx/5xx anomalies in HTTP access logs
python3 ~/Blackbox/Tools/log_analyzer.py`,
      tryCmd: "ls -la ~/Library/LaunchAgents && shasum -a 256 ~/Blackbox/Tools/log_analyzer.py",
      check: {
        q: "Why do Blue Team analysts check ~/Library/LaunchAgents on a Mac during an investigation?",
        opts: [
          "That is where Safari stores bookmarks.",
          "macOS automatically runs background programs listed there at login — making it a primary place to audit for unauthorized persistence.",
          "It holds Wi-Fi router passwords.",
          "It is the Trash folder."
        ],
        ans: 1,
        why: "Legitimate background helpers AND unauthorized persistence mechanisms both use startup folders like LaunchAgents (Mac) or cron/systemd (Linux). Auditing them lets you verify every single background item."
      },
      links: [
        { label: "MITRE ATT&CK · Persistence (attack.mitre.org)", url: "https://attack.mitre.org/tactics/TA0003/" },
        { label: "MITRE ATT&CK · Collection & Sniffing", url: "https://attack.mitre.org/tactics/TA0009/" },
        { label: "Wireshark Official Docs (wireshark.org)", url: "https://www.wireshark.org/docs/" }
      ]
    },

    // ==================== PHASE 4: HARDWARE, SERVERS & OFFLINE AI ====================
    {
      id: "hw-locksport-physical",
      phase: "phase4",
      level: "Basic",
      step: 1,
      title: "Physical & Wireless Security (Locks, Wi-Fi, RF & Travel)",
      plain: "Security doesn't stop at software. Understanding how mechanical locks, wireless remotes, and RFID keycards work lets you harden your home and protect your family when traveling.",
      points: [
        "Pin-Tumbler Locks & Locksport Rules: Key pins + driver pins must align at the 'shear line' for the plug to turn. Spool/serrated pins resist picking. Golden Rules: only practice on dedicated desk locks you own — never in-use locks.",
        "Door Hardening: Grade-1 deadbolt + 3-inch hardened strike-plate screws anchored straight into the structural wall stud.",
        "Garage RF & Keycards: Modern garage openers use Rolling Codes (Security+ 2.0) that advance a crypto counter each press so recorded signals fail; 13.56 MHz DESFire RFID uses AES encryption (far stronger than old 125 kHz prox).",
        "Hotel & Travel Defense: Interior deadbolt + swing bar + simple rubber doorstop wedge, personal phone hotspot instead of open hotel Wi-Fi, and your own USB wall brick."
      ],
      codeLabel: "Pin-Tumbler Stack & Home Physical Checklist",
      code: `  [ Springs ]
  [ Driver Pins ]  <-- Security pins (spool/serrated) resist manipulation
=== SHEAR LINE === (Plug turns ONLY when every split meets this line)
  [ Key Pins ]     <-- Cut to match your key

[ ] Grade-1 deadbolt + 3" screws in strike plate
[ ] Garage opener uses Rolling Code (no DIP switches)
[ ] Home Wi-Fi on WPA3, WPS OFF, 16+ char random passphrase`,
      tryCmd: "system_profiler SPAirPortDataType | grep -E 'PHY Mode|Channel|Security'",
      check: {
        q: "Why do modern rolling-code garage door openers defeat simple radio replay attacks?",
        opts: [
          "They only work over Bluetooth.",
          "Every button press uses a new cryptographic counter code, so the opener rejects previously recorded signals.",
          "They disable 315 MHz antennas.",
          "They require a 10-digit PIN on the remote."
        ],
        ans: 1,
        why: "Old DIP-switch openers transmitted the exact same static code every press. Rolling codes increment a synchronized counter so replayed codes are ignored."
      },
      links: [
        { label: "TOOOL · Ethical Locksport & Lock Diagrams (toool.us)", url: "https://toool.us/resources.html" }
      ]
    },
    {
      id: "p4-home-server",
      phase: "phase4",
      level: "Core",
      step: 2,
      title: "Building a 24/7 Home Linux Server (Pi or Spare PC)",
      plain: "Turn an extra computer or a $50 Raspberry Pi into your own private 24/7 server — hosting files, backups, practice labs, and services you can reach securely from your Mac or iPhone with zero exposed public ports.",
      points: [
        "Operating System: Install Ubuntu Server or Raspberry Pi OS Lite (headless = no desktop GUI, uses tiny RAM and ~3–15 watts of power).",
        "Secure Remote Access: Disable SSH password logins (use Ed25519 SSH keys only!) and connect over Tailscale (encrypted WireGuard private mesh) so port 22 is NEVER exposed to the public internet.",
        "Persistence & Containers: Use tmux so terminal sessions survive disconnects, and Docker to run clean isolated apps (file servers, dashboards, databases) without tangling dependencies.",
        "3-2-1 Backup Rule: 3 copies of vital family data, on 2 different media (e.g., laptop + home server/SSD), with 1 copy offline or off-site."
      ],
      codeLabel: "First-Day Home Server Setup & SSH Key Generation",
      code: `# 1. Create a strong Ed25519 SSH key on your Mac
ssh-keygen -t ed25519 -C "josh-mac"

# 2. Copy your public key to your Linux home server
ssh-copy-id josh@100.x.y.z

# 3. Install core server tools on Ubuntu/Debian
sudo apt update && sudo apt install -y ufw tmux git python3-venv curl`,
      tryCmd: "ls -la ~/.ssh || echo 'No SSH keys created yet'",
      check: {
        q: "Why is connecting to your home server via Tailscale + SSH keys much safer than port-forwarding port 22 on your home router?",
        opts: [
          "Tailscale makes your Wi-Fi download speed faster.",
          "No public port is exposed to internet scanners/bots, and cryptographic keys cannot be brute-forced like passwords.",
          "SSH keys disable encryption.",
          "Router port-forwarding doesn't work on Linux."
        ],
        ans: 1,
        why: "Public port 22 gets hit by automated brute-force bots within minutes. A private WireGuard mesh (Tailscale) + SSH keys keeps your server completely invisible to the public internet."
      },
      links: [
        { label: "Debian Administrator's Handbook (debian.org)", url: "https://debian-handbook.info/" }
      ]
    },
    {
      id: "hw-cyberdeck-build",
      phase: "phase4",
      level: "Core",
      step: 3,
      title: "DIY Cyberdeck & Off-Grid Comms (Meshtastic + SDR)",
      plain: "A Cyberdeck is simply a rugged, battery-powered Linux field computer you build yourself — paired with off-grid radio comms so you can communicate and troubleshoot even with zero cell towers or Wi-Fi.",
      points: [
        "Portable Compute: Raspberry Pi 5 (8 GB) + 5–7\" HDMI/DSI display + compact keyboard + USB-C PD battery bank inside a Pelican 1150/1200 hard case.",
        "Meshtastic / LoRa (915 MHz US): License-free, ultra-low-power radio mesh giving AES-256 encrypted peer-to-peer text & GPS miles off-grid (runs days on a tiny battery).",
        "RTL-SDR (Receive-Only RF Lab): A $35 USB dongle lets you legally monitor weather radio, NOAA satellites, emergency bands, and aircraft ADS-B (1090 MHz).",
        "Power Planning: LiFePO4 battery stations + portable foldable solar panels safely recharge low-wattage Pi/LoRa gear indefinitely."
      ],
      codeLabel: "Starter Cyberdeck Hardware Stack (~$180–$260)",
      code: `- Brain:    Raspberry Pi 5 (8GB) + high-endurance microSD / NVMe SSD
- Display:  5" or 7" HDMI/DSI screen + compact 40% keyboard
- Power:    USB-C PD 20,000mAh power bank (5V/5A) or LiFePO4 station
- Off-Grid: Heltec V3 or RAK WisBlock (Meshtastic 915 MHz LoRa)
- RF Lab:   RTL-SDR Blog V4 (receive-only spectrum analyzer)`,
      tryCmd: "uname -m && sw_vers",
      check: {
        q: "How does a Meshtastic LoRa radio send encrypted messages if cell towers and Wi-Fi are down?",
        opts: [
          "Through commercial satellite TV dishes.",
          "Directly radio-to-radio (and hopping across nearby mesh nodes) over license-free 915 MHz sub-GHz radio waves.",
          "Over standard Bluetooth headphones.",
          "It requires a cellular SIM card."
        ],
        ans: 1,
        why: "LoRa trades high speed for huge range and tiny power draw, allowing encrypted text/GPS hops miles across peer nodes with zero infrastructure."
      },
      links: [
        { label: "Meshtastic Official Docs (meshtastic.org)", url: "https://meshtastic.org/docs/introduction/" }
      ]
    },
    {
      id: "p4-offline-knowledge-ai",
      phase: "phase4",
      level: "Applied",
      step: 4,
      title: "Offline Knowledge Vault & Local AI (Grid-Down Ready)",
      plain: "If the internet goes down — or you just want 100% private access to human knowledge and AI on your own hardware — you can store entire encyclopedias, medical/repair guides, coding docs, and a working AI assistant on a single local SSD.",
      points: [
        "Kiwix (.zim Archives): Free open-source reader that hosts full offline Wikipedia (~100 GB with images, or ~50 GB text-only), WikiMed (medical encyclopedia), StackOverflow, Python/Linux docs, and survival/engineering guides on a laptop, Raspberry Pi, or phone!",
        "Local Offline AI (Ollama / llama.cpp): Run open-weight AI models (like Llama, Gemma, Qwen, or Mistral) 100% locally with ZERO internet and ZERO cloud logging.",
        "Sizing AI to Your Hardware: On an 8 GB Mac (like MacBook Neo), compact 3B–4B quantized models (e.g., ~2–3 GB file) run smoothly offline. On a 16–32 GB home server, 8B–14B models give much deeper coding & technical answers.",
        "Offline Family Vault: Keep encrypted backups of vital docs, offline maps (Organic Maps / OsmAnd), Kiwix .zim files, and local Python/Linux installers on a rugged SSD stored safely."
      ],
      codeLabel: "Running 100% Offline Local AI + Kiwix Knowledge Server",
      code: `# 1. Local Offline AI (after installing Ollama — works with Wi-Fi OFF!)
ollama pull llama3.2:3b         # Download compact ~2GB model while online
ollama run llama3.2:3b          # Chat 100% offline anytime afterward!

# 2. Serve Offline Wikipedia & Docs on your local network (Kiwix)
# Download .zim files from library.kiwix.org onto an external SSD:
#   - wikipedia_en_all_maxi.zim (full Wikipedia)
#   - wikimed_en_all_maxi.zim   (offline medical reference)
#   - devdocs_en_python.zim     (offline Python docs)
kiwix-serve --port=8090 /path/to/*.zim`,
      tryCmd: "df -h / | awk 'NR==1 || NR==2 {print $1, $2, $4, $5}'",
      check: {
        q: "What file format does Kiwix use to store an entire offline copy of Wikipedia or medical/coding docs on a single drive?",
        opts: [".exe", ".zim", ".pcap", ".css"],
        ans: 1,
        why: "Kiwix compresses millions of web pages into single portable .zim archive files that can be read offline on macOS, Linux, Raspberry Pi, or iPhone."
      },
      links: [
        { label: "Kiwix Offline Knowledge Library (kiwix.org)", url: "https://kiwix.org/" },
        { label: "Open-Source Local AI · Ollama Docs", url: "https://github.com/ollama/ollama" }
      ]
    }
  ],

  drills: [
    {
      id: "d-ft-1",
      track: "phase1",
      type: "mcq",
      label: "File Types & Secrets Hygiene",
      snippet: `Project folder:
index.html  styles.css  app.js  server.py  .env  backup.json`,
      question: "Which file must NEVER be pushed to a public GitHub repository?",
      options: ["styles.css", ".env (contains private API keys & secrets)", "index.html", "server.py"],
      answer: 1,
      explain: ".env files hold secret keys, database passwords, and tokens. Always list .env inside .gitignore."
    },
    {
      id: "d-term-2",
      track: "phase1",
      type: "mcq",
      label: "macOS zsh Quoting Gotcha",
      snippet: `❯ curl -i http://127.0.0.1:8888/echo?test=1
zsh: no matches found: http://127.0.0.1:8888/echo?test=1`,
      question: "Why did macOS zsh throw 'no matches found'?",
      options: [
        "curl is not installed.",
        "zsh treats '?' as a filename wildcard unless you wrap the URL in quotes.",
        "Port 8888 is blocked by FileVault.",
        "HTTP URLs cannot contain numbers."
      ],
      answer: 1,
      explain: 'Always wrap URLs containing "?" or "&" in quotes: curl -i "http://127.0.0.1:8888/echo?test=1".'
    },
    {
      id: "d-term-1",
      track: "phase1",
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
      id: "d-vim-1",
      track: "phase1",
      type: "mcq",
      label: "Vim / Neovim Escape Hatch",
      snippet: `You opened a file in nvim (or Zed Vim Mode), typed a few letters by mistake, and want to exit WITHOUT saving.`,
      question: "Which exact key sequence safely exits without saving?",
      options: [
        "Press Ctrl+S then close Ghostty",
        "Press Esc (to enter Normal Mode), type :q!, and press Enter",
        "Type exit and press Enter",
        "Press Backspace until the file is empty"
      ],
      answer: 1,
      explain: "Esc leaves Insert Mode back to Normal Mode, and :q! forces quit without saving changes (:wq saves and quits)."
    },
    {
      id: "d-vim-2",
      track: "phase1",
      type: "mcq",
      label: "Keyboard-Only Vim Verb + Target",
      snippet: `alias prog='cd ~/programs'`,
      question: "In Normal Mode, what does typing ci' on this line do?",
      options: [
        "Comments out the line with a #.",
        "Deletes cd ~/programs inside the single quotes and switches to Insert Mode ready to type.",
        "Copies the entire file.",
        "Saves the file and reloads ~/.zshrc."
      ],
      answer: 1,
      explain: "ci' = Change Inside single quotes. Combining a verb (c/d/y) with a target (i', i\", w) eliminates mouse highlighting."
    },
    {
      id: "d-py-1",
      track: "phase2",
      type: "mcq",
      label: "Read Python f-String",
      snippet: `host = "127.0.0.1"
port = 8888
print(f"http://{host}:{port}")`,
      question: "What does the letter 'f' before the quotes do in Python?",
      options: [
        "Opens a file on disk.",
        "Marks a formatted string (f-string) so Python replaces {host} and {port} with their variable values.",
        "Converts the string to a float.",
        "Forces uppercase output."
      ],
      answer: 1,
      explain: "An f-string evaluates variables inside {curly braces} → prints http://127.0.0.1:8888."
    },
    {
      id: "d-py-2",
      track: "phase2",
      type: "mcq",
      label: "Read Base64 Python Code",
      snippet: `import base64, json
raw = "eyJ1c2VyIjogImFsZXgiLCAicm9sZSI6ICJ1c2VyIn0="
data = json.loads(base64.b64decode(raw).decode())
print(data["role"])`,
      question: "What does this Python script print?",
      options: ["alex", "user", "admin", "It crashes because Base64 needs a password."],
      answer: 1,
      explain: "Base64 is encoding, not encryption. Decoding yields {\"user\": \"alex\", \"role\": \"user\"} → prints 'user'."
    },
    {
      id: "d-web-1",
      track: "phase2",
      type: "mcq",
      label: "Read Frontend JavaScript",
      snippet: `// Line 1: el.textContent = userInput;
// Line 2: el.innerHTML = userInput;`,
      question: "Why is Line 1 (.textContent) safer than Line 2 (.innerHTML) for user input?",
      options: [
        ".textContent runs faster on Wi-Fi.",
        ".textContent inserts plain text only and never executes <script> or HTML tags (prevents XSS).",
        ".innerHTML only works in Python.",
        ".textContent encrypts browser cookies."
      ],
      answer: 1,
      explain: "Writing untrusted input into .innerHTML allows HTML/JS injection (XSS). .textContent always renders plain text."
    },
    {
      id: "d-web-2",
      track: "phase2",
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
      explain: "Parameterized '?' queries with a tuple (user_input,) pass data separately from SQL syntax."
    },
    {
      id: "d-net-1",
      track: "phase3",
      type: "mcq",
      label: "Read Packet Capture (tcpdump)",
      snippet: `11:04:01.210 IP 10.0.0.12.51902 > 10.0.0.5.22: Flags [S], seq 88120
11:04:01.212 IP 10.0.0.5.22 > 10.0.0.12.51902: Flags [R.], seq 0, ack 88121`,
      question: "What did host 10.0.0.5 just tell the scanner about port 22 (SSH)?",
      options: [
        "Port 22 is OPEN.",
        "Port 22 is CLOSED (replied with TCP RST / Reset).",
        "A firewall silently DROPPED the packet.",
        "Port 22 is running HTTPS."
      ],
      answer: 1,
      explain: "Flags [S] is SYN. Flags [R.] is RST-ACK (Reset) — port is closed."
    },
    {
      id: "d-net-3",
      track: "phase3",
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
      id: "d-sec-1",
      track: "phase3",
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
      explain: "1-second sequential incrementing IDs returning 200 OK is classic IDOR enumeration."
    },
    {
      id: "d-dfir-1",
      track: "phase3",
      type: "mcq",
      label: "Forensics — File Integrity Check",
      snippet: `❯ shasum -a 256 script.py
8f4b2e...  script.py`,
      question: "If even a single character inside script.py is secretly modified later, what happens to its SHA-256 hash?",
      options: [
        "Only the last digit changes.",
        "The entire 64-character hash changes completely, proving the file was altered.",
        "The hash stays identical if the file size matches.",
        "shasum deletes the file."
      ],
      answer: 1,
      explain: "Cryptographic hashes (SHA-256) act as tamper-evident fingerprints — changing even 1 bit completely changes the output hash."
    },
    {
      id: "d-hw-1",
      track: "phase4",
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
      id: "d-hw-3",
      track: "phase4",
      type: "mcq",
      label: "Offline Knowledge & Local AI",
      snippet: `Goal: Access full Wikipedia, medical docs, and an AI coding helper on a home server with ZERO internet.`,
      question: "Which free open-source pair gives you both offline encyclopedias and local AI?",
      options: [
        "Kiwix (.zim archives) + Ollama (local open-weight models)",
        "Chrome + Google Docs",
        "AirDrop + Bluetooth",
        "nmap + ping"
      ],
      answer: 0,
      explain: "Kiwix serves compressed .zim archives (Wikipedia, WikiMed, Python docs) offline, and Ollama runs quantized AI models locally with zero internet."
    }
  ],

  // ==================== CLEAN ORGANIZED CHEAT SHEETS ====================
  reference: [
    // File Types
    { cat: "filetypes", key: ".html  ·  .css  ·  .js", title: "Frontend Web Files", desc: "HTML = page skeleton · CSS = visual style · JS = browser interactivity & API calls.", tip: "Every web app (Reseller, Blackbook, Blackbox) starts with index.html." },
    { cat: "filetypes", key: ".json", title: "Structured Data File", desc: "Plain-text key/value data ({}) and lists ([]). Used for APIs, configs, and backups.", tip: "manifest.json configures your iPhone Home Screen icon & app name." },
    { cat: "filetypes", key: ".py  ·  .sh", title: "Python & Shell Scripts", desc: ".py = Python programs & backend servers · .sh = terminal automation scripts.", tip: "Run with: python3 script.py" },
    { cat: "filetypes", key: ".sql  ·  .db / .sqlite", title: "Database Files", desc: ".sql = table setup/queries text · .db/.sqlite = actual local database binary file.", tip: "Blackbook stores local bills in bills.db; Supabase uses cloud Postgres." },
    { cat: "filetypes", key: ".env  ·  .gitignore", title: "Secrets & Git Rules", desc: ".env holds private keys/passwords · .gitignore tells Git which files to NEVER upload.", tip: "ALWAYS keep .env inside .gitignore!" },
    { cat: "filetypes", key: ".log  ·  .pcap  ·  .md  ·  .zim", title: "Logs, Packets, Notes & Offline Docs", desc: ".log = server history · .pcap = Wireshark packet capture · .md = Markdown docs · .zim = Kiwix offline archive.", tip: "Open .pcap in Wireshark; read .log with tail, grep, or Python." },

    // Terminal
    { cat: "terminal", key: "pwd", title: "Where Am I?", desc: "Prints the exact folder path you are currently standing in.", tip: "Finder equivalent: folder name at the top of the window." },
    { cat: "terminal", key: "ls  /  ls -la", title: "Look Inside Folder", desc: "ls lists files in front of you. ls -la shows details + hidden dot-files.", tip: "Always run ls after cd so you see what's inside." },
    { cat: "terminal", key: "cd <dir> · cd .. · cd ~ · cd -", title: "Move Forward / Back / Home", desc: "cd Labs = INTO Labs · cd .. = BACK UP 1 folder (space required!) · cd ~ = Home · cd - = previous folder.", tip: "Most common mistake: forgetting the space in 'cd ..'." },
    { cat: "terminal", key: "cat <file>", title: "Read a File on Screen", desc: "Prints all the text inside a file directly onto your screen.", tip: "Finder equivalent: opening a .txt note to read it." },
    { cat: "terminal", key: "head -n 5 · tail -n 5 · tail -f", title: "Top / Bottom / Live Log", desc: "head = first 5 lines · tail = last 5 lines · tail -f = watch live log updates.", tip: "Press Ctrl+C to stop tail -f." },
    { cat: "terminal", key: "mkdir · touch · cp · mv · rm · clear", title: "Create, Copy, Rename, Delete", desc: "mkdir = new folder · touch = blank file · cp = copy · mv = move/rename · rm = delete (no Trash!) · clear = wipe screen.", tip: "Type 'open .' on Mac to open your current Terminal folder in Finder." },
    { cat: "terminal", key: 'grep -E "401|403|500" access.log', title: "Search Inside Files", desc: "Prints only lines matching your search word(s). Use | for OR with -E.", tip: "Pipe any command into grep: lsof -i | grep LISTEN" },
    { cat: "terminal", key: 'curl -i "http://127.0.0.1:8888/echo?test=1"', title: "Fetch Raw Web Response", desc: "Prints HTTP status, response headers, and body. Always quote URLs with '?' in zsh!", tip: "Add -X POST -H 'Content-Type: application/json' -d '{...}' for POST." },
    { cat: "terminal", key: "lsof -nP -iTCP -sTCP:LISTEN · shasum -a 256", title: "Open Ports & File Hashes", desc: "lsof shows programs listening on your Mac · shasum fingerprints any file to verify integrity.", tip: "Verify local personal apps bind 127.0.0.1, NOT *." },

    // Vim, LazyVim & Ghostty (Keyboard-First Goal)
    { cat: "vim", key: "i  ·  Esc  ·  :w  ·  :wq  ·  :q!", title: "Vim Modes & Save / Escape", desc: "i = Insert Mode (type) · Esc = Normal Mode (commands) · :w = save · :wq = save & quit · :q! = quit without saving.", tip: "Classic escape hatch: if typing acts weird, press Esc then :q! + Enter." },
    { cat: "vim", key: "h j k l  ·  w / b  ·  0 / $  ·  gg / G", title: "Vim Mouse-Free Movement", desc: "h/j/k/l = left/down/up/right · w/b = next/prev word · 0/$ = line start/end · gg/G = top/bottom of file.", tip: "Practice these first inside Zed's Vim Mode while keeping full error highlights!" },
    { cat: "vim", key: 'dd  ·  yy / p  ·  u  ·  ci" / ci\'', title: "Vim Verb + Target Edits", desc: "dd = delete line · yy/p = copy/paste line · u = undo · ci\" or ci' = replace everything inside quotes.", tip: "Eliminates mouse dragging and saves hand/wrist strain on repetitive edits." },
    { cat: "vim", key: "Cmd+D  ·  Cmd+Shift+D  ·  Cmd+W  ·  Cmd+Shift+,", title: "Ghostty Splits & Live Reload", desc: "Cmd+D = split side-by-side · Cmd+Shift+D = split top/bottom · Cmd+W = close pane · Cmd+Shift+, = reload config.", tip: "Run 'lab' in your left Ghostty pane and 'ports' or 'curl' in the right pane." },
    { cat: "vim", key: "source ~/.zshrc  ·  Ctrl+C  ·  zed <file>  ·  nano <file>", title: "Shell Reload & Editor Bridge", desc: "source reloads ~/.zshrc · Ctrl+C cancels stuck prompts · zed opens GUI IDE · nano does fast terminal edits.", tip: "Roadmap: Ghostty + nano -> Zed Vim Mode -> Neovim + LazyVim (Space opens shortcut menu)." },

    // Python
    { cat: "python", key: 'name = "josh" · port = 8888', title: "Variables & Types", desc: 'Strings ("text"), ints (8888), floats (12.5), booleans (True/False).', tip: "Strings use quotes; numbers do not." },
    { cat: "python", key: 'url = f"http://{host}:{port}"', title: "f-Strings (Formatted Strings)", desc: "Put 'f' before quotes to insert variables inside {curly braces}.", tip: "Cleaner and easier to read than gluing strings with '+'." },
    { cat: "python", key: "ports = [22, 80, 443] · for p in ports:", title: "Lists & For Loops", desc: "Lists use [brackets]. Loops end with ':' and indent 4 spaces underneath.", tip: "range(101, 106) generates 101, 102, 103, 104, 105." },
    { cat: "python", key: 'user = {"role": "admin"} · user.get("role")', title: "Dictionaries (Key/Value)", desc: "Uses {curly braces} just like JSON. .get() reads keys safely without crashing.", tip: "Nested lookup: data.get('user', {}).get('role')." },
    { cat: "python", key: 'with open("access.log") as f: for line in f:', title: "Read Files Line-by-Line", desc: "Opens and auto-closes files cleanly. Use line.strip().split() to split columns.", tip: "Uses tiny RAM even on gigabyte log files." },
    { cat: "python", key: "json.loads(text) · base64.b64decode(s).decode()", title: "JSON & Base64", desc: "Convert raw JSON text into a Python dict, or decode Base64 tokens.", tip: "Remember: import json, base64 at the top." },
    { cat: "python", key: "urllib.request.urlopen(url, timeout=3)", title: "HTTP Requests (Built-In)", desc: "Fetch web APIs using Python's standard library (zero pip installs).", tip: "Always pass timeout=3 so hung servers don't freeze your script." },
    { cat: "python", key: 's.connect_ex(("127.0.0.1", 8888)) == 0', title: "TCP Port Check (Socket)", desc: "Returns 0 if the TCP port accepted the handshake (open).", tip: "Call s.settimeout(0.5) first and s.close() after." },

    // HTML / CSS / JS
    { cat: "webcode", key: '<form action="/login" method="POST">', title: "HTML Forms & Inputs", desc: "action = target URL · method = GET/POST · <input name='...'> = fields sent.", tip: "Always inspect <input type='hidden'> — hidden in UI is NOT hidden from users." },
    { cat: "webcode", key: "#id · .class · display: none", title: "CSS Selectors & Visibility", desc: "# matches an id, . matches a class. CSS only controls visuals.", tip: "Hiding a button with CSS never protects the backend endpoint behind it." },
    { cat: "webcode", key: 'const / let · fetch("/api/items")', title: "JavaScript Variables & API Calls", desc: "const = fixed, let = changeable. fetch() calls backend APIs from the browser.", tip: "Watch DevTools → Network → Fetch/XHR to inspect every API call live." },
    { cat: "webcode", key: "el.textContent vs el.innerHTML", title: "Safe vs Unsafe DOM Writes", desc: "textContent renders plain text safely; innerHTML executes HTML/JS (XSS risk).", tip: "Also inspect document.cookie and localStorage in DevTools → Application." },

    // SQL
    { cat: "sql", key: "SELECT id, name FROM items WHERE id = 101;", title: "SQL SELECT & WHERE", desc: "Reads specific columns from a table matching a condition.", tip: "Use LIKE '%text%' for partial text matches." },
    { cat: "sql", key: "INSERT INTO · UPDATE · DELETE FROM", title: "SQL Write Commands", desc: "INSERT adds rows · UPDATE edits rows · DELETE removes rows.", tip: "Never run UPDATE or DELETE without a WHERE filter!" },
    { cat: "sql", key: 'cur.execute("... WHERE id = ?", (val,))', title: "Parameterized SQL (Defense)", desc: "Passes user input strictly as data via '?' — blocks SQL injection completely.", tip: "Keep the trailing comma in (val,) for a 1-item Python tuple." },

    // Ports & HTTP
    { cat: "ports", key: "22 (SSH) · 53 (DNS) · 80 (HTTP) · 443 (HTTPS)", title: "Core Internet Ports", desc: "SSH shell, DNS lookup, plain-text web, TLS-encrypted web.", tip: "Port 80 is readable in Wireshark; 443 is encrypted with TLS." },
    { cat: "ports", key: "21 (FTP) · 445 (SMB) · 3389 (RDP) · 3306/5432", title: "Internal / High-Risk Ports", desc: "FTP, Windows file share, Remote Desktop, MySQL/Postgres databases.", tip: "Defense: keep 445, 3389, and DB ports off the public internet." },
    { cat: "ports", key: "200 · 302 · 401 · 403 · 404 · 500", title: "HTTP Status Codes", desc: "200 OK · 302 Redirect · 401 Login needed · 403 Denied · 404 Missing · 500 Crash.", tip: "401 vs 403 and unexpected 500s are key audit & debug signals." },

    // Wireshark
    { cat: "wireshark", key: 'http · http.request.method == "POST"', title: "HTTP Packet Filters", desc: "Show plain HTTP traffic or isolate only POST requests (logins/writes).", tip: "Right-click any packet → Follow → HTTP Stream." },
    { cat: "wireshark", key: "http.response.code >= 400 · tcp.port == 8888", title: "Errors & Port Filters", desc: "Spot 4xx/5xx errors or isolate your local lab port.", tip: "Combine filters with && (AND) or || (OR)." },
    { cat: "wireshark", key: "dns · tcp.flags.syn == 1 && tcp.flags.ack == 0", title: "DNS & Scan Detection", desc: "List every queried domain, or every new TCP SYN connection attempt.", tip: "Hundreds of SYNs from one IP across many ports = port scan." },

    // Hardware & Offline
    { cat: "hardware", key: "315 / 390 / 433 MHz · Rolling Code", title: "Sub-GHz Garage & Fobs", desc: "Modern openers use Rolling Codes (Security+ 2.0) to reject replayed signals.", tip: "Retire old fixed DIP-switch garage openers." },
    { cat: "hardware", key: "915 MHz (US) · LoRa / Meshtastic", title: "Off-Grid Mesh Comms", desc: "License-free ISM band for AES-256 encrypted text/GPS with zero cell towers.", tip: "Great companion radio for a Raspberry Pi cyberdeck." },
    { cat: "hardware", key: "Kiwix (.zim) · Ollama (Local AI)", title: "Grid-Down Knowledge & AI", desc: "Kiwix serves offline Wikipedia/medical/Python docs; Ollama runs local AI models offline.", tip: "Use compact 3B–4B models on 8 GB RAM Macs; 8B–14B on 16–32 GB servers." },
    { cat: "hardware", key: "Shear Line · 3\" Strike Screws · WPA3", title: "Physical & Wi-Fi Hardening", desc: "Spool/serrated pins + Grade-1 deadbolts + 3\" stud screws + WPA3 (WPS off).", tip: "Always pair physical security with network hardening." }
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
        "After completing a lab, write a 3-line summary in your Learn notes: What failed on the server, what log clue it leaves, and the server-side code check that fixes it."
      ],
      cmd: "open -a 'Burp Suite'"
    },
    {
      id: "lab-5-forensics-audit",
      title: "Lab 5 · Mac Self-Forensics & Persistence Audit (DFIR)",
      goal: "Practice real Blue Team triage on your own Mac: verify file hashes, open ports, and startup items.",
      offenseSteps: [
        "Generate a SHA-256 baseline hash: shasum -a 256 ~/Blackbox/Tools/log_analyzer.py",
        "Audit your Mac's active TCP listeners: lsof -nP -iTCP -sTCP:LISTEN"
      ],
      defenseSteps: [
        "Inspect ~/Library/LaunchAgents and verify you recognize every single .plist entry.",
        "Check FileVault status (fdesetup status) and log your audit findings in ~/Blackbox/Reports/."
      ],
      cmd: "ls -la ~/Library/LaunchAgents && lsof -nP -iTCP -sTCP:LISTEN"
    }
  ]
};
