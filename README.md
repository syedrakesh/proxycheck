# 🔍 ProxyCheck

![Node.js](https://img.shields.io/badge/Node.js-16%2B-brightgreen?style=flat-square&logo=node.js)
![WebSocket](https://img.shields.io/badge/WebSocket-enabled-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Status](https://img.shields.io/badge/status-active-success?style=flat-square)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)

A fast, real-time bulk proxy validator with a sleek dark UI. Checks hundreds of proxies simultaneously using real TCP socket connections — not simulated.

---

## 📸 Screenshots

### Dashboard
![Dashboard](screenshots/screenshot-dashboard.png)

### Live Results
![Results](screenshots/screenshot-results.png)

---

## ✨ Features

- ⚡ **Real TCP checks** — actual socket connections, not simulation
- 🔄 **Live streaming** — results appear instantly via WebSocket
- 🧵 **Configurable threads** — 5 / 10 / 20 / 50 / 100 concurrent workers
- ⏱ **Custom timeout** — set per-proxy timeout (500ms–15s)
- 🎨 **Color-coded ping** — green (fast) / amber (medium) / red (slow)
- 🔎 **Filter & search** — filter by ALL / LIVE / DEAD / PENDING, search by IP
- 💾 **Export live proxies** — download working proxies as `.txt`
- 🌑 **Dark UI** — easy on the eyes for long sessions
- 🔁 **Auto port fallback** — if port 3000 is busy, tries 3001, 3002...

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v16 or higher

### Installation
```bash
# Clone the repo
git clone https://github.com/syedrakesh/proxycheck.git

# Navigate into the project
cd proxycheck

# Install dependencies
npm install

# Start the server
npm start
```

Then open your browser at:
```
http://localhost:3000
```

---

## 🛠 Usage

1. **Paste proxies** in `ip:port` format — one per line
2. Or click **Load Sample Proxies** to use the included list
3. Set **Threads** (more = faster, more CPU)
4. Set **Timeout** in milliseconds
5. Click **▶ Start Checking**
6. Watch results stream in real time
7. Click **⬇ Export Live Proxies** to save working ones

### Proxy format
```
195.26.224.135:80
197.221.240.247:3128
39.109.113.97:4090
```

---

## ⚙️ Configuration

| Setting | Default | Range | Description |
|---------|---------|-------|-------------|
| Threads | 10 | 1–100 | Concurrent connections |
| Timeout | 5000ms | 500–15000ms | Per-proxy timeout |
| Port | 3000 | any | Set via `PORT` env var |

### Custom port
```bash
PORT=8080 npm start
```

---

## 🏗 Project Structure
```
proxycheck/
├── src/
│   └── server.js        # Express + WebSocket backend
├── public/
│   ├── index.html       # Frontend UI
│   └── proxies.txt      # Sample proxy list (300 proxies)
├── screenshots/         # App screenshots
├── proxies.txt          # Proxy list (root copy)
├── package.json
└── README.md
```

---

## 🔬 How It Works
```
Browser ──WebSocket──► Node.js Server
                            │
                    For each proxy:
                            │
                     TCP Socket connect(ip, port)
                            │
                   ┌────────┴────────┐
                connect OK        timeout/refused
                   │                  │
                 LIVE ✅            DEAD ❌
                (ping ms)
                   │
              Stream result back to browser
```

The server opens a raw TCP socket to each `ip:port`. If the connection succeeds within the timeout window, the proxy is marked **LIVE** with the measured response time. Otherwise it's **DEAD**.

> **Note:** This tests TCP connectivity only (port is open/reachable). It does not verify that the proxy correctly forwards HTTP/HTTPS traffic.

---

## 🚢 Deployment

### Railway (recommended — free)
1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. New Project → Deploy from GitHub repo
4. Done — live URL in ~60 seconds

### Render (free tier)
- Build command: `npm install`
- Start command: `npm start`

### Manual (VPS/server)
```bash
git clone https://github.com/syedrakesh/proxycheck.git
cd proxycheck
npm install
PORT=80 npm start
```

---

## 🤝 Contributing

Pull requests are welcome!
```bash
# Fork the repo, then:
git checkout -b feature/your-feature
git commit -m "feat: add your feature"
git push origin feature/your-feature
# Open a Pull Request
```

---

## 📄 License

MIT — feel free to use, modify, and distribute.

---

<p align="center">Built with Node.js + WebSockets · Dark UI · Real TCP checking</p>