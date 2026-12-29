// Blackbox v1.3 — Ordered Basic -> Advanced Terminal Reps & Python Reps (with Quick Teach + Prev/Jump/Next)
(() => {
  const STORAGE_KEY = "blackbox_reps_v1";
  const $ = (id) => document.getElementById(id);

  // Virtual ~/Blackbox filesystem mirroring Joshua's real Mac workspace
  const FS = {
    "~": { type: "dir", children: ["Blackbox"] },
    "~/Blackbox": { type: "dir", children: ["Labs", "Tools", "PCAPs", "Notes", "Reports", ".env.example"] },
    "~/Blackbox/.env.example": {
      type: "file",
      content: "BIND_HOST=127.0.0.1\nLAB_PORT=8888\n# Never commit real secrets"
    },
    "~/Blackbox/Labs": { type: "dir", children: ["http_lab_server.py", "access.log"] },
    "~/Blackbox/Labs/http_lab_server.py": {
      type: "file",
      content: 'HOST = "127.0.0.1"\nPORT = 8888\n# Endpoints: /, /echo, /status?code=403, /cookie-demo, /items'
    },
    "~/Blackbox/Labs/access.log": {
      type: "file",
      content: [
        '2026-12-29 11:10:01 127.0.0.1 GET / 200 "curl/8.7.1"',
        '2026-12-29 11:10:04 127.0.0.1 GET /items 200 "curl/8.7.1"',
        '2026-12-29 11:10:09 127.0.0.1 GET /cookie-demo 200 "curl/8.7.1"',
        '2026-12-29 11:10:15 127.0.0.1 GET /status?code=403 403 "curl/8.7.1"',
        '2026-12-29 11:10:21 127.0.0.1 GET /admin-test 404 "curl/8.7.1"',
        '2026-12-29 11:10:22 127.0.0.1 GET /backup.zip 404 "curl/8.7.1"',
        '2026-12-29 11:10:25 127.0.0.1 GET /status?code=401 401 "python-urllib/3.14"',
        '2026-12-29 11:10:31 127.0.0.1 GET /status?code=500 500 "curl/8.7.1"'
      ].join("\n")
    },
    "~/Blackbox/Tools": { type: "dir", children: ["log_analyzer.py"] },
    "~/Blackbox/Tools/log_analyzer.py": {
      type: "file",
      content: 'from collections import Counter\nfrom pathlib import Path\nLOG_PATH = Path.home() / "Blackbox" / "Labs" / "access.log"'
    },
    "~/Blackbox/PCAPs": { type: "dir", children: ["lab2.pcap"] },
    "~/Blackbox/PCAPs/lab2.pcap": {
      type: "file",
      content: "[binary pcap: 42 packets captured on lo0 port 8888 — open with Wireshark or tshark]"
    },
    "~/Blackbox/Notes": { type: "dir", children: ["ports.txt"] },
    "~/Blackbox/Notes/ports.txt": {
      type: "file",
      content: "22/tcp SSH\n53/udp DNS\n80/tcp HTTP\n443/tcp HTTPS\n8888/tcp Blackbox Local Lab"
    },
    "~/Blackbox/Reports": { type: "dir", children: [] }
  };

  // Ordered strictly Basic -> Core -> Applied
  const TERM_REPS = [
    {
      id: "tr-1",
      level: "Basic",
      title: "Where Am I? (pwd)",
      teach: "pwd stands for 'Print Working Directory' — it shows the full folder path you are currently inside.",
      goal: "Print your current working directory.",
      pattern: "p _ _",
      hint: "pwd",
      check: (cmd) => /^pwd$/i.test(cmd)
    },
    {
      id: "tr-2",
      level: "Basic",
      title: "List Hidden Files (ls -la)",
      teach: "ls lists files. Adding -l shows details (permissions/sizes) and -a reveals hidden files starting with a dot (like .env.example).",
      goal: "List ALL files in the current folder including hidden dot-files.",
      pattern: "ls -_ _",
      hint: "ls -la",
      check: (cmd) => /^ls\s+(-[a-z]*a[a-z]*|-l\s+-a|-a\s+-l)(\s+.*)?$/i.test(cmd)
    },
    {
      id: "tr-3",
      level: "Basic",
      title: "Go Forward Into a Folder (cd)",
      teach: "cd means 'Change Directory' — always put a SPACE after cd. Example: cd Labs walks forward into the Labs folder.",
      goal: "Move forward into the Labs folder.",
      pattern: "cd ____",
      hint: "cd Labs",
      check: (cmd, cwd) => cwd === "~/Blackbox/Labs" || /^cd\s+(~\/Blackbox\/)?Labs\/?$/.test(cmd)
    },
    {
      id: "tr-3b",
      level: "Basic",
      title: "Go Back Up 1 Folder (cd ..)",
      teach: "Two dots (..) means 'the parent folder above me'. Put a SPACE between cd and .. to walk 1 folder backwards (NOT Home — Home is cd ~).",
      goal: "Move backwards up 1 folder using cd ..",
      pattern: "cd __",
      hint: "cd ..",
      check: (cmd) => /^cd\s+\.\.\/?$/.test(cmd)
    },
    {
      id: "tr-3c",
      level: "Basic",
      title: "Read a File on Screen (cat)",
      teach: "cat prints the text inside a file right onto your terminal screen (like opening a .txt note so you can read it). Format: cat <path/to/file>.",
      goal: "Read the text inside Notes/ports.txt using cat.",
      pattern: "cat Notes/_____.txt",
      hint: "cat Notes/ports.txt",
      check: (cmd) => /^cat\s+(~\/Blackbox\/)?(Notes\/)?ports\.txt$/.test(cmd)
    },
    {
      id: "tr-4",
      level: "Basic",
      title: "Read End of a Log (tail)",
      teach: "When a file is long, tail prints just the bottom lines. -n 3 means 'show the last 3 lines'.",
      goal: "Display the last 3 lines of Labs/access.log (or access.log if you're inside Labs).",
      pattern: "tail -n 3 Labs/access.log",
      hint: "tail -n 3 Labs/access.log",
      check: (cmd) => /^tail\s+(-n\s*3|-3)\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-5",
      level: "Core",
      title: "Filter a Log (grep)",
      teach: "grep searches a file and prints only matching lines. Format: grep <word> <filename>.",
      goal: "Search access.log for every line containing 404.",
      pattern: "grep ___ access.log",
      hint: "grep 404 access.log",
      check: (cmd) => /^grep\s+["']?404["']?\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-6",
      level: "Core",
      title: "Match Multiple Errors (grep -E)",
      teach: "grep -E lets you use '|' (OR) inside quotes to match several status codes at once.",
      goal: "Find all 401, 403, or 500 lines in access.log using grep -E.",
      pattern: 'grep -E "___|___|___" access.log',
      hint: 'grep -E "401|403|500" access.log',
      check: (cmd) => /^grep\s+-E\s+["']?.*401.*403.*500.*["']?\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-7",
      level: "Core",
      title: "Raw HTTP Headers (curl -i)",
      teach: "curl fetches a URL from your terminal. Adding -i prints the HTTP status code and response headers above the body.",
      goal: "Fetch raw headers + body from http://127.0.0.1:8888/cookie-demo.",
      pattern: "curl -i http://127.0.0.1:8888/___________",
      hint: "curl -i http://127.0.0.1:8888/cookie-demo",
      check: (cmd) => /^curl\s+-[iv]+\s+["']?http:\/\/127\.0\.0\.1:8888\/cookie-demo["']?$/.test(cmd)
    },
    {
      id: "tr-8",
      level: "Core",
      title: "Quoting '?' in macOS zsh",
      teach: 'In macOS zsh, "?" is a wildcard character. Always wrap URLs with a query string (?test=1) in double quotes.',
      goal: 'Fetch http://127.0.0.1:8888/echo?test=1 with curl -i (properly quoted!).',
      pattern: 'curl -i "http://127.0.0.1:8888/____?____=_"',
      hint: 'curl -i "http://127.0.0.1:8888/echo?test=1"',
      check: (cmd) => /^curl\s+-[iv]+\s+["']http:\/\/127\.0\.0\.1:8888\/echo\?test=1["']$/.test(cmd)
    },
    {
      id: "tr-9",
      level: "Applied",
      title: "Service Version Scan (nmap)",
      teach: "nmap -sV detects the exact software version running on open ports, and -p <port> limits the scan to one port.",
      goal: "Run nmap -sV against 127.0.0.1 on port 8888 only.",
      pattern: "nmap -sV -p ____ 127.0.0.1",
      hint: "nmap -sV -p 8888 127.0.0.1",
      check: (cmd) => /^nmap\s+((-sV\s+-p\s*8888)|(-p\s*8888\s+-sV))\s+(127\.0\.0\.1|localhost)$/.test(cmd)
    },
    {
      id: "tr-10",
      level: "Applied",
      title: "Check Mac Open Ports (lsof)",
      teach: "Blue Team check: lsof -nP -iTCP -sTCP:LISTEN lists every program listening on TCP ports on your Mac.",
      goal: "List all listening TCP ports on your Mac using lsof.",
      pattern: "lsof -nP -iTCP -sTCP:______",
      hint: "lsof -nP -iTCP -sTCP:LISTEN",
      check: (cmd) => /^lsof\s+-nP\s+-iTCP\s+-sTCP:LISTEN$/.test(cmd)
    },
    {
      id: "tr-11",
      level: "Applied",
      title: "Run Your Python Tool",
      teach: "Run any Python file by typing python3 followed by its path.",
      goal: "Run your Blue Team log analyzer at ~/Blackbox/Tools/log_analyzer.py.",
      pattern: "python3 ~/Blackbox/Tools/______________.py",
      hint: "python3 ~/Blackbox/Tools/log_analyzer.py",
      check: (cmd) => /^python3\s+(~\/Blackbox\/Tools\/|Tools\/|\.\.\/Tools\/)?log_analyzer\.py$/.test(cmd)
    },
    {
      id: "tr-12",
      level: "Applied",
      title: "Capture Local Packets (tcpdump)",
      teach: "sudo tcpdump -i lo0 captures loopback packets on macOS; -w <file.pcap> saves them for Wireshark; port 8888 filters to your lab.",
      goal: "Capture lo0 port 8888 packets into lab2.pcap.",
      pattern: "sudo tcpdump -i lo0 -w ____.pcap port ____",
      hint: "sudo tcpdump -i lo0 -w lab2.pcap port 8888",
      check: (cmd) => /^sudo\s+tcpdump\s+-i\s+lo0\s+.*-w\s+\S+\.pcap\s+port\s+8888$/.test(cmd)
    }
  ];

  // Ordered strictly Basic (zero prior knowledge) -> Core -> Applied
  const PYTHON_REPS = [
    {
      id: "py-0a",
      level: "Basic",
      topic: "1. Storing Text (Variables & Strings)",
      teach: 'In Python, a string is text wrapped in quotes ("like this"). You save it to a variable using =, like name = "josh".',
      context: "# No setup needed — write your first variable!",
      goal: 'Create a variable named host set to the string "127.0.0.1".',
      pattern: 'host = "_________"',
      hint: 'host = "127.0.0.1"',
      accepted: ['host = "127.0.0.1"', "host = '127.0.0.1'"],
      explain: 'Strings always need quotes (" " or \' \'). Numbers like port = 8888 do NOT use quotes.'
    },
    {
      id: "py-0b",
      level: "Basic",
      topic: "2. Storing a Number (Integer)",
      teach: "Whole numbers (integers) are written WITHOUT quotes so Python knows it can do math or use them as port numbers.",
      context: 'host = "127.0.0.1"',
      goal: "Create a variable named port set to the number 8888 (no quotes!).",
      pattern: "port = ____",
      hint: "port = 8888",
      accepted: ["port = 8888"],
      explain: "8888 is an integer (int). If you put quotes around \"8888\", it becomes text instead of a number."
    },
    {
      id: "py-1",
      level: "Basic",
      topic: "3. f-Strings (Formatted Strings)",
      teach: 'The "f" in an f-string stands for FORMATTED. Putting f right before quotes lets you drop variables directly inside {curly braces}: e.g., f"hi {name}".',
      context: 'host = "127.0.0.1"\nport = 8888',
      goal: 'Use an f-string to set url to "http://127.0.0.1:8888" using {host} and {port}.',
      pattern: 'url = f"http://{____}:{____}"',
      hint: 'url = f"http://{host}:{port}"',
      accepted: ['url = f"http://{host}:{port}"', "url = f'http://{host}:{port}'"],
      explain: 'Python sees the leading f and replaces {host} with 127.0.0.1 and {port} with 8888 → "http://127.0.0.1:8888".'
    },
    {
      id: "py-2",
      level: "Basic",
      topic: "4. Lists & For-Loops",
      teach: "A list uses [square brackets]. A for-loop steps through each item one by one: 'for item in my_list:' (don't forget the colon ':' at the end!).",
      context: "ports = [22, 80, 443, 8888]",
      goal: "Write the for-loop header line to step through each port in ports.",
      pattern: "for ____ in _____:",
      hint: "for port in ports:",
      accepted: ["for port in ports:", "for p in ports:"],
      explain: "Every Python loop ends with a colon (:) and the indented lines beneath it run once per item in the list."
    },
    {
      id: "py-3",
      level: "Core",
      topic: "5. Dictionaries (Reading JSON Data)",
      teach: 'A dictionary (dict) maps keys to values inside {curly braces}, just like web JSON. Use resp.get("key") to safely pull a value without crashing.',
      context: 'resp = {"status": 200, "owner": "alex", "role": "user"}',
      goal: 'Read the "role" value using .get() and save it into variable role.',
      pattern: 'role = resp.get("____")',
      hint: 'role = resp.get("role")',
      accepted: [
        'role = resp.get("role")',
        "role = resp.get('role')",
        'role = resp["role"]',
        "role = resp['role']"
      ],
      explain: 'resp.get("role") returns "user" — and returns None instead of crashing if an API skips that field.'
    },
    {
      id: "py-4",
      level: "Core",
      topic: "6. Splitting a Log Line",
      teach: "Calling .split() on a string chops it into a list of words separated by spaces so you can grab the IP or status code by position.",
      context: 'line = "2026-12-29 11:10:15 127.0.0.1 GET /admin 403"',
      goal: "Split line on spaces and save the resulting list into parts.",
      pattern: "parts = line._____()",
      hint: "parts = line.split()",
      accepted: ["parts = line.split()", 'parts = line.split(" ")', "parts = line.split(' ')"],
      explain: "Now parts[2] is '127.0.0.1' and parts[5] is '403' — that's how log analyzers parse thousands of lines fast."
    },
    {
      id: "py-5",
      level: "Core",
      topic: "7. Filtering 4xx & 5xx Errors (if)",
      teach: 'if statements check a condition and end with a colon (:). .startswith(("4", "5")) checks whether text starts with 4 OR 5.',
      context: 'status = "403"',
      goal: 'Write the if line checking if status starts with "4" or "5".',
      pattern: 'if status.startswith(("4", "5")):',
      hint: 'if status.startswith(("4", "5")):',
      accepted: [
        'if status.startswith(("4", "5")):',
        "if status.startswith(('4', '5')):",
        'if status.startswith("4") or status.startswith("5"):',
        "if status.startswith('4') or status.startswith('5'):"
      ],
      explain: 'Passing a tuple ("4", "5") to startswith() catches all client (4xx) and server (5xx) HTTP errors cleanly.'
    },
    {
      id: "py-6",
      level: "Core",
      topic: "8. Reading a File Safely (with open)",
      teach: "Using 'with open(path) as f:' opens a file and automatically closes it when done. Always ends with a colon (:).",
      context: 'path = "access.log"',
      goal: "Write the 'with open(...)' line to open path as variable f.",
      pattern: "with open(____) as _:",
      hint: 'with open(path, "r") as f:',
      accepted: [
        'with open(path, "r") as f:',
        "with open(path, 'r') as f:",
        "with open(path) as f:",
        'with open("access.log", "r") as f:',
        'with open("access.log") as f:'
      ],
      explain: "Inside the indented block, 'for line in f:' reads one line at a time without wasting RAM."
    },
    {
      id: "py-7",
      level: "Applied",
      topic: "9. Counting IPs (Counter)",
      teach: "Counter() acts like a tally sheet where every new IP starts at 0. Use += 1 to add 1 to its count.",
      context: "from collections import Counter\nip_counts = Counter()\nip = '127.0.0.1'",
      goal: "Add 1 to ip_counts for ip.",
      pattern: "ip_counts[__] += _",
      hint: "ip_counts[ip] += 1",
      accepted: ["ip_counts[ip] += 1", "ip_counts[ip] = ip_counts[ip] + 1"],
      explain: "Great for Blue Team scripts that detect when one IP triggers a sudden spike of 404s or 401s."
    },
    {
      id: "py-8",
      level: "Applied",
      topic: "10. Decoding Base64 Tokens",
      teach: "base64.b64decode(raw) turns Base64 into raw bytes, and .decode() converts those bytes into readable UTF-8 text.",
      context: 'import base64\nraw = "eyJyb2xlIjogInVzZXIifQ=="',
      goal: "Decode raw from Base64 into a readable string stored in text.",
      pattern: "text = base64.b64decode(___).decode()",
      hint: "text = base64.b64decode(raw).decode()",
      accepted: [
        "text = base64.b64decode(raw).decode()",
        'text = base64.b64decode(raw).decode("utf-8")',
        "text = base64.b64decode(raw).decode('utf-8')"
      ],
      explain: "Base64 is encoding, not encryption — you'll see it constantly in cookies, JWTs, and Basic Auth headers."
    },
    {
      id: "py-9",
      level: "Applied",
      topic: "11. TCP Port Probe (socket)",
      teach: 's.connect_ex((host, port)) tries a TCP handshake (note the double parentheses — it takes a tuple!). Returns 0 when OPEN.',
      context: "import socket\ns = socket.socket()\ns.settimeout(0.5)",
      goal: 'Check ("127.0.0.1", 8888) with s.connect_ex and store the result in res.',
      pattern: 'res = s.connect_ex(("127.0.0.1", ____))',
      hint: 'res = s.connect_ex(("127.0.0.1", 8888))',
      accepted: [
        'res = s.connect_ex(("127.0.0.1", 8888))',
        "res = s.connect_ex(('127.0.0.1', 8888))"
      ],
      explain: "If res == 0, the port completed the 3-way handshake and is OPEN."
    },
    {
      id: "py-10",
      level: "Applied",
      topic: "12. Safe Parameterized SQL",
      teach: 'Never use f-strings in SQL! Put "?" where the value goes and pass a 1-item tuple (q,) as the second argument.',
      context: 'q = "coffee"\n# cur is an active sqlite3 cursor',
      goal: 'Run cur.execute safely using "?" to select * from items where name = q.',
      pattern: 'cur.execute("SELECT * FROM items WHERE name = ?", (_,))',
      hint: 'cur.execute("SELECT * FROM items WHERE name = ?", (q,))',
      accepted: [
        'cur.execute("SELECT * FROM items WHERE name = ?", (q,))',
        "cur.execute('SELECT * FROM items WHERE name = ?', (q,))"
      ],
      explain: "The trailing comma in (q,) makes it a 1-item tuple so SQLite binds q strictly as data, blocking SQL injection."
    }
  ];

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { termDone: {}, pyDone: {} };
    } catch {
      return { termDone: {}, pyDone: {} };
    }
  }
  let PROG = loadProgress();
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(PROG)); } catch {}
  }

  let MODE = "terminal";
  let PREV_CWD = "~/Blackbox";
  let CWD = "~/Blackbox";
  let TERM_IDX = 0;
  let PY_IDX = 0;
  let HISTORY_LINES = [
    { cls: "t-muted", text: "Blackbox Practice Shell — virtual ~/Blackbox workspace (no server needed)." },
    { cls: "t-muted", text: 'Read the Quick Teach above, then type the command below (or "help").' }
  ];

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolvePath(target) {
    if (!target || target === "~") return "~";
    let p = target.replace(/\/+$/, "");
    if (p.startsWith("~/")) return p;
    if (p === "..") {
      if (CWD === "~") return "~";
      const parts = CWD.split("/");
      parts.pop();
      return parts.join("/") || "~";
    }
    if (p.startsWith("../")) {
      const base = CWD.split("/");
      base.pop();
      return (base.join("/") || "~") + "/" + p.slice(3);
    }
    if (p === ".") return CWD;
    return `${CWD}/${p}`;
  }

  function execCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    HISTORY_LINES.push({ cls: "t-cmd", text: `jdalman@blackbox ${CWD} % ${cmd}` });

    if (cmd === "clear") {
      HISTORY_LINES = [];
      renderReps();
      return;
    }

    let out = "";
    const parts = cmd.split(/\s+/);
    const bin = parts[0];

    if (bin === "help") {
      out = "Supported commands:\n  pwd, ls, ls -la, cd <dir>, cat <file>, tail -n <N> <file>,\n  grep [-E] <pattern> <file>, curl -i <url>, nmap -sV -p 8888 127.0.0.1,\n  lsof -nP -iTCP -sTCP:LISTEN, python3 ~/Blackbox/Tools/log_analyzer.py,\n  sudo tcpdump -i lo0 -w lab2.pcap port 8888, clear";
    } else if (bin === "pwd") {
      out = CWD.replace("~", "/Users/jdalman");
    } else if (bin === "ls") {
      const showAll = parts.some((p) => p.startsWith("-") && p.includes("a"));
      const longFmt = parts.some((p) => p.startsWith("-") && p.includes("l"));
      const argPath = parts.slice(1).find((p) => !p.startsWith("-"));
      const dirKey = argPath ? resolvePath(argPath) : CWD;
      const node = FS[dirKey];
      if (!node || node.type !== "dir") {
        out = `ls: ${argPath || dirKey}: No such file or directory`;
      } else {
        const list = node.children.filter((n) => showAll || !n.startsWith("."));
        if (longFmt) {
          out = list.map((n) => {
            const child = FS[`${dirKey}/${n}`];
            return `${child?.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"}  jdalman  staff  ${n}`;
          }).join("\n") || "(empty)";
        } else {
          out = list.join("   ") || "(empty)";
        }
      }
    } else if (bin === "cd..") {
      out = "zsh: command not found: cd..\n(Tip: put a SPACE between cd and the two dots -> cd ..)";
    } else if (bin === "cd") {
      if (parts[1] === "-") {
        const tmp = CWD;
        CWD = PREV_CWD;
        PREV_CWD = tmp;
        out = CWD.replace("~", "/Users/jdalman");
      } else {
        const next = resolvePath(parts[1] || "~");
        if (FS[next] && FS[next].type === "dir") {
          PREV_CWD = CWD;
          CWD = next;
        } else {
          out = `cd: no such file or directory: ${parts[1] || ""}`;
        }
      }
    } else if (bin === "cat") {
      const node = FS[resolvePath(parts[1] || "")];
      out = node?.type === "file" ? node.content : `cat: ${parts[1] || ""}: No such file`;
    } else if (bin === "tail") {
      let n = 10;
      const fileArg = parts[parts.length - 1];
      const nIdx = parts.indexOf("-n");
      if (nIdx !== -1 && parts[nIdx + 1]) n = Math.max(1, parseInt(parts[nIdx + 1], 10) || 10);
      else if (parts[1] && /^-\d+$/.test(parts[1])) n = parseInt(parts[1].slice(1), 10);
      const node = FS[resolvePath(fileArg)];
      out = node?.type === "file" ? node.content.split("\n").slice(-n).join("\n") : `tail: ${fileArg}: No such file`;
    } else if (bin === "grep") {
      const isExt = parts.includes("-E");
      const cleanArgs = parts.slice(1).filter((p) => p !== "-E" && p !== "-i");
      const patRaw = (cleanArgs[0] || "").replace(/^["']|["']$/g, "");
      const fileArg = cleanArgs[1] || "";
      const node = FS[resolvePath(fileArg)];
      if (!node || node.type !== "file") {
        out = `grep: ${fileArg || "(missing file)"}: No such file`;
      } else {
        try {
          const re = new RegExp(isExt ? patRaw : patRaw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
          const hits = node.content.split("\n").filter((l) => re.test(l));
          out = hits.length ? hits.join("\n") : "(no matches)";
        } catch {
          out = "grep: invalid pattern";
        }
      }
    } else if (bin === "curl") {
      if (cmd.includes("?") && !/["'][^"']*\?[^"']*["']/.test(cmd)) {
        out = `zsh: no matches found: ${parts[parts.length - 1]}\n(Tip: wrap URLs containing ? in quotes!)`;
      } else if (cmd.includes("/cookie-demo")) {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\nSet-Cookie: lab_session=demo123; Path=/; HttpOnly; SameSite=Lax\n\n{"message": "Inspect Set-Cookie."}';
      } else if (cmd.includes("/echo")) {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\n\n{"method": "GET", "path": "/echo", "query": {"test": ["1"]}}';
      } else {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\n\n{"service": "Blackbox Local HTTP Lab", "bind": "127.0.0.1:8888"}';
      }
    } else if (bin === "nmap") {
      out = "PORT     STATE SERVICE VERSION\n8888/tcp open  http    BlackboxLab/1.0 Python/3.14";
    } else if (bin === "lsof") {
      out = "COMMAND   PID    USER   TYPE NODE NAME\npython3  4122 jdalman   IPv4 TCP 127.0.0.1:8796 (LISTEN)\npython3  4810 jdalman   IPv4 TCP 127.0.0.1:8888 (LISTEN)";
    } else if (bin === "python3" && cmd.includes("log_analyzer.py")) {
      out = "=== Blackbox Log Summary (8 requests) ===\nRequests by IP: {'127.0.0.1': 8}\nStatus Codes:   {'200': 3, '403': 1, '404': 2, '401': 1, '500': 1}";
    } else if (bin === "sudo" && parts[1] === "tcpdump") {
      out = "tcpdump: listening on lo0, snapshot length 524288 bytes\n42 packets captured → saved to lab2.pcap";
    } else {
      out = `zsh: command not found in practice shell: ${bin} (type 'help' for supported commands)`;
    }

    if (out) HISTORY_LINES.push({ cls: "t-out", text: out });

    // Check current rep ONLY and auto-advance cleanly if it's newly completed
    const rep = TERM_REPS[TERM_IDX];
    if (rep && rep.check(cmd, CWD)) {
      PROG.termDone[rep.id] = true;
      saveProgress();
      if (typeof window.BLACKBOX_CREDIT === "function") window.BLACKBOX_CREDIT(1, "Terminal Rep");
      const finishedNum = TERM_IDX + 1;
      if (TERM_IDX < TERM_REPS.length - 1) {
        TERM_IDX += 1;
        HISTORY_LINES.push({ cls: "t-ok", text: `✓ Rep ${finishedNum} (${rep.title}) complete (+1 Daily Goal)! Moved to Rep ${TERM_IDX + 1}.` });
      } else {
        HISTORY_LINES.push({ cls: "t-ok", text: `✓ Rep ${finishedNum} complete (+1 Daily Goal)! You finished all Terminal Reps.` });
      }
    }

    if (HISTORY_LINES.length > 36) HISTORY_LINES = HISTORY_LINES.slice(-36);
    renderReps();
  }

  function normPy(s) {
    return String(s || "").trim().replace(/\s+/g, " ");
  }

  function renderReps() {
    const box = $("repsStage");
    if (!box) return;
    const termCount = TERM_REPS.filter((r) => PROG.termDone[r.id]).length;
    const pyCount = PYTHON_REPS.filter((r) => PROG.pyDone[r.id]).length;
    const list = MODE === "terminal" ? TERM_REPS : PYTHON_REPS;
    const curIdx = MODE === "terminal" ? TERM_IDX : PY_IDX;
    const doneMap = MODE === "terminal" ? PROG.termDone : PROG.pyDone;

    const navHtml = `
      <div class="row-between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <div class="pill-group" role="group" aria-label="Reps Mode">
          <button class="pill-btn ${MODE === "terminal" ? "active" : ""}" id="btnModeTerminal" type="button">Terminal (${termCount}/${TERM_REPS.length})</button>
          <button class="pill-btn ${MODE === "python" ? "active" : ""}" id="btnModePython" type="button">Python (${pyCount}/${PYTHON_REPS.length})</button>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-sm" id="btnPrevRep" type="button">← Prev</button>
          <select id="repJumpSelect" class="rep-select" aria-label="Jump to Rep">
            ${list.map((r, i) => `
              <option value="${i}" ${i === curIdx ? "selected" : ""}>
                ${doneMap[r.id] ? "✓ " : ""}${i + 1}. [${r.level}] ${esc(r.title || r.topic)}
              </option>`).join("")}
          </select>
          <button class="btn btn-sm btn-primary" id="btnNextRep" type="button">Next →</button>
        </div>
      </div>`;

    if (MODE === "terminal") {
      const rep = TERM_REPS[TERM_IDX];
      const done = Boolean(PROG.termDone[rep.id]);
      box.innerHTML = `
        ${navHtml}
        <div class="card-soft" style="margin-bottom:10px;">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row" style="gap:6px;">
              <span class="badge badge-accent mono">Rep ${TERM_IDX + 1} / ${TERM_REPS.length} · ${esc(rep.level)}</span>
              ${done ? `<span class="badge badge-good">✓ Done</span>` : ""}
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-xs" id="btnTermPattern" type="button">Pattern Hint</button>
              <button class="btn btn-xs" id="btnTermAnswer" type="button">Show Answer</button>
            </div>
          </div>
          <div style="font-weight:800;font-size:0.92rem;margin-top:7px;">${esc(rep.goal)}</div>
          <div class="teach-callout"><strong>Quick Teach:</strong> ${esc(rep.teach)}</div>
          <div id="termPatternBox" style="display:none;margin-top:6px;font-size:0.8rem;">
            Pattern: <code class="mono">${esc(rep.pattern)}</code>
          </div>
          <div id="termAnswerBox" style="display:none;margin-top:6px;font-size:0.8rem;">
            Exact command: <code class="mono">${esc(rep.hint)}</code>
          </div>
        </div>

        <div class="sim-terminal">
          <div class="sim-output" id="simOutput">
            ${HISTORY_LINES.map((l) => `<div class="${l.cls}">${esc(l.text)}</div>`).join("")}
          </div>
          <form id="simTermForm" class="sim-input-row">
            <span class="terminal-prompt">${esc(CWD)} %</span>
            <input type="text" id="simTermInput" class="terminal-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type command here..." />
            <button class="btn btn-xs btn-primary" type="submit">Run</button>
          </form>
        </div>

        <div class="sym-bar" id="termSymBar" aria-label="Quick terminal symbols">
          ${["..", "~", "/", "-", "|", '"', "?", "Labs/access.log"].map((sym) =>
            `<button class="sym-key" type="button" data-ins="${esc(sym)}">${esc(sym)}</button>`
          ).join("")}
        </div>`;

      const outEl = $("simOutput");
      if (outEl) outEl.scrollTop = outEl.scrollHeight;

      $("btnTermPattern")?.addEventListener("click", () => {
        const b = $("termPatternBox");
        if (b) b.style.display = b.style.display === "none" ? "block" : "none";
      });
      $("btnTermAnswer")?.addEventListener("click", () => {
        const b = $("termAnswerBox");
        if (b) b.style.display = b.style.display === "none" ? "block" : "none";
      });
      $("simTermForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = $("simTermInput");
        const val = inp?.value || "";
        if (inp) inp.value = "";
        execCommand(val);
      });
      $("termSymBar")?.addEventListener("click", (e) => {
        const k = e.target.closest("[data-ins]");
        const inp = $("simTermInput");
        if (!k || !inp) return;
        inp.value += k.dataset.ins;
        inp.focus();
      });
    } else {
      const rep = PYTHON_REPS[PY_IDX];
      const done = Boolean(PROG.pyDone[rep.id]);
      box.innerHTML = `
        ${navHtml}
        <div class="drill-card">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row" style="gap:6px;">
              <span class="badge badge-accent">${esc(rep.level)} · ${esc(rep.topic)}</span>
              ${done ? `<span class="badge badge-good">✓ Done</span>` : ""}
            </div>
            <span class="badge mono">${PY_IDX + 1} / ${PYTHON_REPS.length}</span>
          </div>

          <div class="teach-callout"><strong>Quick Teach:</strong> ${esc(rep.teach)}</div>

          <div class="code-box" style="margin-top:10px;">
            <div class="code-head"><span>Starting Code</span></div>
            <pre><code>${esc(rep.context)}</code></pre>
          </div>

          <div class="drill-q">${esc(rep.goal)}</div>

          <form id="pyRepForm">
            <div class="terminal-input-wrap">
              <span class="terminal-prompt">&gt;&gt;&gt;</span>
              <input type="text" id="pyRepInput" class="terminal-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the 1 line of Python..." />
            </div>
            <div class="sym-bar" id="pySymBar" style="margin-top:8px;">
              ${["(", ")", "[", "]", "{", "}", ":", '"', "=", "_", 'f""', "=="].map((sym) =>
                `<button class="sym-key" type="button" data-ins="${esc(sym)}">${esc(sym)}</button>`
              ).join("")}
            </div>
            <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" type="submit">Check Line</button>
              <button class="btn btn-sm" id="btnPyPattern" type="button">Pattern Hint</button>
              <button class="btn btn-sm" id="btnPyAnswer" type="button">Show Answer</button>
            </div>
          </form>
          <div id="pyPatternBox" style="display:none;margin-top:8px;font-size:0.82rem;color:var(--muted);">
            Fill in the blanks: <code class="mono">${esc(rep.pattern)}</code>
          </div>
          <div id="pyRepFeedback"></div>
        </div>`;

      $("pyRepForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = normPy($("pyRepInput")?.value);
        if (!val) return;
        const ok = rep.accepted.some((a) => normPy(a) === val);
        if (ok) {
          PROG.pyDone[rep.id] = true;
          saveProgress();
          if (typeof window.BLACKBOX_CREDIT === "function") window.BLACKBOX_CREDIT(1, "Python Rep");
        }
        $("pyRepFeedback").innerHTML = `
          <div class="drill-feedback ${ok ? "ok" : "bad"}">
            <strong>${ok ? "✓ Nailed it! (+1 Daily Goal)" : "✗ Close — check quotes, colons (:), or parentheses"}</strong>
            ${!ok ? `<div style="margin-top:4px;">Pattern: <code class="mono">${esc(rep.pattern)}</code></div>` : ""}
            <div style="margin-top:6px;">${esc(rep.explain)}</div>
          </div>`;
      });

      $("btnPyPattern")?.addEventListener("click", () => {
        const b = $("pyPatternBox");
        if (b) b.style.display = b.style.display === "none" ? "block" : "none";
      });

      $("btnPyAnswer")?.addEventListener("click", () => {
        $("pyRepFeedback").innerHTML = `
          <div class="drill-feedback">
            <strong>Exact Line:</strong> <code class="mono">${esc(rep.hint)}</code>
            <div style="margin-top:6px;">${esc(rep.explain)}</div>
          </div>`;
      });

      $("pySymBar")?.addEventListener("click", (e) => {
        const k = e.target.closest("[data-ins]");
        const inp = $("pyRepInput");
        if (!k || !inp) return;
        inp.value += k.dataset.ins;
        inp.focus();
      });
    }

    $("btnModeTerminal")?.addEventListener("click", () => { MODE = "terminal"; renderReps(); });
    $("btnModePython")?.addEventListener("click", () => { MODE = "python"; renderReps(); });
    $("btnPrevRep")?.addEventListener("click", () => {
      if (MODE === "terminal") TERM_IDX = (TERM_IDX - 1 + TERM_REPS.length) % TERM_REPS.length;
      else PY_IDX = (PY_IDX - 1 + PYTHON_REPS.length) % PYTHON_REPS.length;
      renderReps();
    });
    $("btnNextRep")?.addEventListener("click", () => {
      if (MODE === "terminal") TERM_IDX = (TERM_IDX + 1) % TERM_REPS.length;
      else PY_IDX = (PY_IDX + 1) % PYTHON_REPS.length;
      renderReps();
    });
    $("repJumpSelect")?.addEventListener("change", (e) => {
      const idx = Number(e.target.value);
      if (MODE === "terminal") TERM_IDX = idx;
      else PY_IDX = idx;
      renderReps();
    });
  }

  window.addEventListener("DOMContentLoaded", renderReps);
})();
