// Blackbox v1.2 — Lean Terminal Reps (with real practice FS) + Python Typing Reps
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
      content: [
        'HOST = "127.0.0.1"',
        "PORT = 8888",
        '# Endpoints: /, /echo, /status?code=403, /cookie-demo, /items'
      ].join("\n")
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
      content: [
        "from collections import Counter",
        "from pathlib import Path",
        'LOG_PATH = Path.home() / "Blackbox" / "Labs" / "access.log"'
      ].join("\n")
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

  const TERM_REPS = [
    {
      id: "tr-1",
      goal: "Print your current working directory path.",
      hint: "pwd",
      check: (cmd) => /^pwd$/i.test(cmd)
    },
    {
      id: "tr-2",
      goal: "List ALL files in the current folder, including hidden dot-files (like .env.example).",
      hint: "ls -la",
      check: (cmd) => /^ls\s+(-[a-z]*a[a-z]*|-l\s+-a|-a\s+-l)(\s+.*)?$/i.test(cmd)
    },
    {
      id: "tr-3",
      goal: "Change directory into the Labs folder.",
      hint: "cd Labs",
      check: (cmd, cwd) => cwd === "~/Blackbox/Labs" || /^cd\s+(\~\/Blackbox\/)?Labs\/?$/.test(cmd)
    },
    {
      id: "tr-4",
      goal: "Display the last 3 lines of access.log using tail.",
      hint: "tail -n 3 access.log",
      check: (cmd) => /^tail\s+(-n\s*3|-3)\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-5",
      goal: "Search access.log for every line containing 404 using grep.",
      hint: "grep 404 access.log",
      check: (cmd) => /^grep\s+["']?404["']?\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-6",
      goal: "Use grep -E to find all 401, 403, or 500 error lines in access.log.",
      hint: 'grep -E "401|403|500" access.log',
      check: (cmd) => /^grep\s+-E\s+["']?.*401.*403.*500.*["']?\s+.*access\.log$/.test(cmd)
    },
    {
      id: "tr-7",
      goal: "Fetch raw HTTP headers AND body from http://127.0.0.1:8888/cookie-demo using curl.",
      hint: "curl -i http://127.0.0.1:8888/cookie-demo",
      check: (cmd) => /^curl\s+-[iv]+\s+["']?http:\/\/127\.0\.0\.1:8888\/cookie-demo["']?$/.test(cmd)
    },
    {
      id: "tr-8",
      goal: 'Send a quoted curl -i request with a query string to http://127.0.0.1:8888/echo?test=1 (safe for macOS zsh!).',
      hint: 'curl -i "http://127.0.0.1:8888/echo?test=1"',
      check: (cmd) => /^curl\s+-[iv]+\s+["']http:\/\/127\.0\.0\.1:8888\/echo\?test=1["']$/.test(cmd)
    },
    {
      id: "tr-9",
      goal: "Run an nmap service/version scan on localhost (127.0.0.1) for port 8888 only.",
      hint: "nmap -sV -p 8888 127.0.0.1",
      check: (cmd) => /^nmap\s+((-sV\s+-p\s*8888)|(-p\s*8888\s+-sV))\s+(127\.0\.0\.1|localhost)$/.test(cmd)
    },
    {
      id: "tr-10",
      goal: "Blue Team check: list all listening TCP ports on your Mac using lsof.",
      hint: "lsof -nP -iTCP -sTCP:LISTEN",
      check: (cmd) => /^lsof\s+-nP\s+-iTCP\s+-sTCP:LISTEN$/.test(cmd)
    },
    {
      id: "tr-11",
      goal: "Run your Python Blue Team log analyzer script in ~/Blackbox/Tools/log_analyzer.py.",
      hint: "python3 ~/Blackbox/Tools/log_analyzer.py",
      check: (cmd) => /^python3\s+(~\/Blackbox\/Tools\/|Tools\/|\.\.\/Tools\/)?log_analyzer\.py$/.test(cmd)
    },
    {
      id: "tr-12",
      goal: "Capture local loopback (lo0) packets on port 8888 into lab2.pcap using sudo tcpdump.",
      hint: "sudo tcpdump -i lo0 -w lab2.pcap port 8888",
      check: (cmd) => /^sudo\s+tcpdump\s+-i\s+lo0\s+.*-w\s+\S+\.pcap\s+port\s+8888$/.test(cmd)
    }
  ];

  const PYTHON_REPS = [
    {
      id: "py-1",
      topic: "Variables & F-Strings",
      context: 'host = "127.0.0.1"\nport = 8888',
      goal: 'Write a 1-line f-string building url as "http://127.0.0.1:8888" using host and port.',
      hint: 'url = f"http://{host}:{port}"',
      accepted: [
        'url = f"http://{host}:{port}"',
        "url = f'http://{host}:{port}'"
      ],
      explain: 'f-strings let you inject variables cleanly into URLs, headers, and log messages without messy "+" concatenation.'
    },
    {
      id: "py-2",
      topic: "Lists & Loops",
      context: "ports = [22, 80, 443, 8888]",
      goal: "Write the for-loop header line to iterate over each port in ports.",
      hint: "for port in ports:",
      accepted: ["for port in ports:", "for p in ports:"],
      explain: "Every Python loop ends with a colon (:) and indents the body 4 spaces underneath."
    },
    {
      id: "py-3",
      topic: "Dictionaries (JSON Data)",
      context: 'resp = {"status": 200, "owner": "alex", "role": "user"}',
      goal: 'Access the "role" value safely using .get() and store it in variable role.',
      hint: 'role = resp.get("role")',
      accepted: [
        'role = resp.get("role")',
        "role = resp.get('role')",
        'role = resp["role"]',
        "role = resp['role']"
      ],
      explain: 'resp.get("role") returns None instead of crashing with KeyError if a web API omits a field.'
    },
    {
      id: "py-4",
      topic: "Splitting Log Lines",
      context: 'line = "2026-12-29 11:10:15 127.0.0.1 GET /admin 403"',
      goal: "Split line on whitespace into a list named parts.",
      hint: "parts = line.split()",
      accepted: ["parts = line.split()", 'parts = line.split(" ")', "parts = line.split(' ')"],
      explain: "line.split() breaks a raw log line into indexed pieces: parts[2] is the IP, parts[5] is the status code."
    },
    {
      id: "py-5",
      topic: "Filtering Errors",
      context: 'status = "403"',
      goal: 'Write the if statement checking whether status starts with "4" or "5".',
      hint: 'if status.startswith(("4", "5")):',
      accepted: [
        'if status.startswith(("4", "5")):',
        "if status.startswith(('4', '5')):",
        'if status.startswith("4") or status.startswith("5"):',
        "if status.startswith('4') or status.startswith('5'):"
      ],
      explain: 'startswith() accepts a tuple of prefixes — super handy for catching all 4xx and 5xx HTTP errors in one check.'
    },
    {
      id: "py-6",
      topic: "Reading a Log File Safely",
      context: 'path = "access.log"',
      goal: "Write the 'with open(...)' header line to open path for reading as variable f.",
      hint: 'with open(path, "r") as f:',
      accepted: [
        'with open(path, "r") as f:',
        "with open(path, 'r') as f:",
        "with open(path) as f:",
        'with open("access.log", "r") as f:',
        'with open("access.log") as f:'
      ],
      explain: "Using 'with open(...) as f:' guarantees Python closes the file cleanly even if an error happens."
    },
    {
      id: "py-7",
      topic: "Counting IPs with Counter",
      context: "from collections import Counter\nip_counts = Counter()\nip = '127.0.0.1'",
      goal: "Increment the count for ip in ip_counts by 1.",
      hint: "ip_counts[ip] += 1",
      accepted: ["ip_counts[ip] += 1", "ip_counts[ip] = ip_counts[ip] + 1"],
      explain: "Counter starts every missing key at 0 automatically — perfect for counting requests or 404 bursts per IP."
    },
    {
      id: "py-8",
      topic: "Decoding Base64 Tokens",
      context: 'import base64\nraw = "eyJyb2xlIjogInVzZXIifQ=="',
      goal: "Decode raw from Base64 into a UTF-8 string stored in text.",
      hint: "text = base64.b64decode(raw).decode()",
      accepted: [
        "text = base64.b64decode(raw).decode()",
        'text = base64.b64decode(raw).decode("utf-8")',
        "text = base64.b64decode(raw).decode('utf-8')"
      ],
      explain: "b64decode() returns raw bytes, so adding .decode() turns it into a readable Python string."
    },
    {
      id: "py-9",
      topic: "Parsing JSON Responses",
      context: 'import json\nbody = \'{"ok": true, "count": 3}\'',
      goal: "Parse the JSON string body into a Python dict named data.",
      hint: "data = json.loads(body)",
      accepted: ["data = json.loads(body)"],
      explain: "json.loads() ('load string') converts raw HTTP JSON text into a Python dict you can inspect."
    },
    {
      id: "py-10",
      topic: "TCP Port Check (Socket)",
      context: "import socket\ns = socket.socket()\ns.settimeout(0.5)",
      goal: 'Call connect_ex on ("127.0.0.1", 8888) and save the return code in res.',
      hint: 'res = s.connect_ex(("127.0.0.1", 8888))',
      accepted: [
        'res = s.connect_ex(("127.0.0.1", 8888))',
        "res = s.connect_ex(('127.0.0.1', 8888))"
      ],
      explain: "connect_ex takes a (host, port) tuple and returns 0 when the TCP handshake succeeds (port open)."
    },
    {
      id: "py-11",
      topic: "Safe Parameterized SQL",
      context: 'q = "coffee"\n# cur is an active sqlite3 cursor',
      goal: 'Run cur.execute safely using "?" to select * from items where name = q.',
      hint: 'cur.execute("SELECT * FROM items WHERE name = ?", (q,))',
      accepted: [
        'cur.execute("SELECT * FROM items WHERE name = ?", (q,))',
        "cur.execute('SELECT * FROM items WHERE name = ?', (q,))"
      ],
      explain: "Notice the trailing comma in (q,) — that makes it a 1-item tuple so sqlite3 binds q strictly as data, blocking SQL injection."
    },
    {
      id: "py-12",
      topic: "Making an HTTP Request (Stdlib)",
      context: 'import urllib.request\nurl = "http://127.0.0.1:8888/items"',
      goal: "Open url with a 3-second timeout using a 'with' statement as variable resp.",
      hint: "with urllib.request.urlopen(url, timeout=3) as resp:",
      accepted: [
        "with urllib.request.urlopen(url, timeout=3) as resp:",
        "with urllib.request.urlopen(url) as resp:"
      ],
      explain: "Always pass timeout=3 (or 5) in security scripts so a firewalled/hung server never freezes your script."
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

  let MODE = "terminal"; // "terminal" | "python"
  let CWD = "~/Blackbox";
  let TERM_IDX = 0;
  let PY_IDX = 0;
  let HISTORY_LINES = [
    { cls: "t-muted", text: "Blackbox Practice Shell — virtual ~/Blackbox workspace (no server needed)." },
    { cls: "t-muted", text: 'Type real macOS/Linux commands or "help" to see supported commands.' }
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
      out = "Supported practice commands:\n  pwd, ls, ls -la, cd <dir>, cat <file>, tail -n <N> <file>,\n  grep [-E] <pattern> <file>, curl -i <url>, nmap -sV -p 8888 127.0.0.1,\n  lsof -nP -iTCP -sTCP:LISTEN, python3 ~/Blackbox/Tools/log_analyzer.py,\n  sudo tcpdump -i lo0 -w lab2.pcap port 8888, clear";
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
            const flag = child?.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--";
            return `${flag}  jdalman  staff  ${n}`;
          }).join("\n") || "(empty)";
        } else {
          out = list.join("   ") || "(empty)";
        }
      }
    } else if (bin === "cd") {
      const next = resolvePath(parts[1] || "~");
      if (FS[next] && FS[next].type === "dir") {
        CWD = next;
      } else {
        out = `cd: no such file or directory: ${parts[1] || ""}`;
      }
    } else if (bin === "cat") {
      const fKey = resolvePath(parts[1] || "");
      const node = FS[fKey];
      out = node?.type === "file" ? node.content : `cat: ${parts[1] || ""}: No such file`;
    } else if (bin === "tail") {
      let n = 10;
      let fileArg = parts[parts.length - 1];
      const nIdx = parts.indexOf("-n");
      if (nIdx !== -1 && parts[nIdx + 1]) n = Math.max(1, parseInt(parts[nIdx + 1], 10) || 10);
      else if (parts[1] && /^-\d+$/.test(parts[1])) n = parseInt(parts[1].slice(1), 10);
      const node = FS[resolvePath(fileArg)];
      out = node?.type === "file"
        ? node.content.split("\n").slice(-n).join("\n")
        : `tail: ${fileArg}: No such file`;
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
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\nContent-Type: application/json\nSet-Cookie: lab_session=demo123; Path=/; HttpOnly; SameSite=Lax\n\n{"message": "Inspect the Set-Cookie header in curl -i or Wireshark."}';
      } else if (cmd.includes("/echo")) {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\nContent-Type: application/json\n\n{"method": "GET", "path": "/echo", "query": {"test": ["1"]}}';
      } else if (cmd.includes("/items")) {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\nContent-Type: application/json\n\n{"items": [{"id": 101, "name": "Field Notebook"}, {"id": 102, "name": "Network Cable"}]}';
      } else {
        out = 'HTTP/1.1 200 OK\nServer: BlackboxLab/1.0\nContent-Type: application/json\n\n{"service": "Blackbox Local HTTP & Log Lab", "bind": "127.0.0.1:8888"}';
      }
    } else if (bin === "nmap") {
      out = "Starting Nmap 7.95 against 127.0.0.1\nPORT     STATE SERVICE VERSION\n8888/tcp open  http    BlackboxLab/1.0 Python/3.14\nNmap done: 1 IP address (1 host up) scanned in 0.24 seconds";
    } else if (bin === "lsof") {
      out = "COMMAND   PID    USER   TYPE NODE NAME\npython3  4122 jdalman   IPv4 TCP 127.0.0.1:8796 (LISTEN)\npython3  4810 jdalman   IPv4 TCP 127.0.0.1:8888 (LISTEN)";
    } else if (bin === "python3" && cmd.includes("log_analyzer.py")) {
      out = "=== Blackbox Log Summary (8 requests) ===\nRequests by IP: {'127.0.0.1': 8}\nStatus Codes:   {'200': 3, '403': 1, '404': 2, '401': 1, '500': 1}\nRecent 4xx/5xx Events (5 total):\n  ! 2026-12-29 11:10:15 127.0.0.1 GET /status?code=403 403\n  ! 2026-12-29 11:10:31 127.0.0.1 GET /status?code=500 500";
    } else if (bin === "sudo" && parts[1] === "tcpdump") {
      out = "tcpdump: listening on lo0, link-type NULL (BSD loopback), snapshot length 524288 bytes\n42 packets captured → saved to lab2.pcap";
    } else {
      out = `zsh: command not found in practice shell: ${bin} (type 'help' for supported commands)`;
    }

    if (out) HISTORY_LINES.push({ cls: "t-out", text: out });

    // Check active rep completion
    const rep = TERM_REPS[TERM_IDX];
    if (rep && rep.check(cmd, CWD)) {
      PROG.termDone[rep.id] = true;
      saveProgress();
      HISTORY_LINES.push({ cls: "t-ok", text: `✓ Rep ${TERM_IDX + 1} complete! Tap "Next Rep" or keep exploring.` });
    }

    if (HISTORY_LINES.length > 40) HISTORY_LINES = HISTORY_LINES.slice(-40);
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

    const headerHtml = `
      <div class="row-between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;">
        <div class="pill-group" role="group" aria-label="Reps Mode">
          <button class="pill-btn ${MODE === "terminal" ? "active" : ""}" id="btnModeTerminal" type="button">Terminal Reps (${termCount}/${TERM_REPS.length})</button>
          <button class="pill-btn ${MODE === "python" ? "active" : ""}" id="btnModePython" type="button">Python Reps (${pyCount}/${PYTHON_REPS.length})</button>
        </div>
        <button class="btn btn-sm" id="btnNextRep" type="button">Next Rep →</button>
      </div>`;

    if (MODE === "terminal") {
      const rep = TERM_REPS[TERM_IDX % TERM_REPS.length];
      const done = Boolean(PROG.termDone[rep.id]);
      box.innerHTML = `
        ${headerHtml}
        <div class="card-soft" style="margin-bottom:10px;">
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="badge badge-accent mono">Rep ${TERM_IDX + 1} / ${TERM_REPS.length}</span>
            <div class="row" style="gap:6px;">
              ${done ? `<span class="badge badge-good">✓ Done</span>` : ""}
              <button class="btn btn-xs" id="btnTermHint" type="button">Hint</button>
            </div>
          </div>
          <div style="font-weight:800;font-size:0.9rem;margin-top:6px;">${esc(rep.goal)}</div>
          <div id="termHintBox" style="display:none;margin-top:6px;font-size:0.78rem;color:var(--muted);">
            Try: <code class="mono">${esc(rep.hint)}</code>
          </div>
        </div>

        <div class="sim-terminal">
          <div class="sim-output" id="simOutput">
            ${HISTORY_LINES.map((l) => `<div class="${l.cls}">${esc(l.text)}</div>`).join("")}
          </div>
          <form id="simTermForm" class="sim-input-row">
            <span class="terminal-prompt">${esc(CWD)} %</span>
            <input type="text" id="simTermInput" class="terminal-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type command (e.g. ls -la)..." />
            <button class="btn btn-xs btn-primary" type="submit">Run</button>
          </form>
        </div>

        <div class="sym-bar" id="termSymBar" aria-label="Quick terminal symbols">
          ${["~", "/", "-", "|", '"', "?", "127.0.0.1:8888", "access.log"].map((sym) =>
            `<button class="sym-key" type="button" data-ins="${esc(sym)}">${esc(sym)}</button>`
          ).join("")}
        </div>`;

      const outEl = $("simOutput");
      if (outEl) outEl.scrollTop = outEl.scrollHeight;

      $("btnTermHint")?.addEventListener("click", () => {
        const hb = $("termHintBox");
        if (hb) hb.style.display = hb.style.display === "none" ? "block" : "none";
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
      const rep = PYTHON_REPS[PY_IDX % PYTHON_REPS.length];
      const done = Boolean(PROG.pyDone[rep.id]);
      box.innerHTML = `
        ${headerHtml}
        <div class="drill-card">
          <div class="row-between" style="flex-wrap:wrap;">
            <div class="row" style="gap:6px;">
              <span class="badge badge-accent">${esc(rep.topic)}</span>
              ${done ? `<span class="badge badge-good">✓ Done</span>` : ""}
            </div>
            <span class="badge mono">Python Rep ${PY_IDX + 1} / ${PYTHON_REPS.length}</span>
          </div>

          <div class="code-box" style="margin-top:10px;">
            <div class="code-head"><span>Given Python Context</span></div>
            <pre><code>${esc(rep.context)}</code></pre>
          </div>

          <div class="drill-q">${esc(rep.goal)}</div>

          <form id="pyRepForm">
            <div class="terminal-input-wrap">
              <span class="terminal-prompt">&gt;&gt;&gt;</span>
              <input type="text" id="pyRepInput" class="terminal-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the Python line..." />
            </div>
            <div class="sym-bar" id="pySymBar" style="margin-top:8px;">
              ${["(", ")", "[", "]", "{", "}", ":", '"', "=", "_", "f\"\"", "=="].map((sym) =>
                `<button class="sym-key" type="button" data-ins="${esc(sym)}">${esc(sym)}</button>`
              ).join("")}
            </div>
            <div class="row" style="margin-top:10px;gap:8px;">
              <button class="btn btn-primary btn-sm" type="submit">Check Line</button>
              <button class="btn btn-sm" id="btnPyHint" type="button">Show Answer</button>
            </div>
          </form>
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
        }
        $("pyRepFeedback").innerHTML = `
          <div class="drill-feedback ${ok ? "ok" : "bad"}">
            <strong>${ok ? "✓ Clean Python!" : "✗ Not quite — check quotes, colons, or parens"}</strong>
            ${!ok ? `<div style="margin-top:4px;">Expected: <code class="mono">${esc(rep.hint)}</code></div>` : ""}
            <div style="margin-top:6px;">${esc(rep.explain)}</div>
          </div>`;
      });

      $("btnPyHint")?.addEventListener("click", () => {
        $("pyRepFeedback").innerHTML = `
          <div class="drill-feedback">
            <strong>Answer:</strong> <code class="mono">${esc(rep.hint)}</code>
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
    $("btnNextRep")?.addEventListener("click", () => {
      if (MODE === "terminal") TERM_IDX = (TERM_IDX + 1) % TERM_REPS.length;
      else PY_IDX = (PY_IDX + 1) % PYTHON_REPS.length;
      renderReps();
    });
  }

  window.addEventListener("DOMContentLoaded", renderReps);
})();
