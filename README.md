# ProxyCheck — Real-Time Bulk Proxy Validator

A fast, beautiful proxy checker with a Node.js backend that performs **real TCP connection tests**.

## Features
- Real TCP socket checks (not simulated)
- WebSocket streaming — results appear live as they come in
- Configurable thread count (5 / 10 / 20 / 50 / 100)
- Configurable timeout per proxy
- Filter by ALL / LIVE / DEAD / PENDING
- Search by IP
- Export live proxies to .txt
- Color-coded ping times (fast / medium / slow)

## Requirements
- Node.js v16 or higher (https://nodejs.org)

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open your browser
# http://localhost:3000
```

## Usage
1. Open http://localhost:3000 in your browser
2. Paste proxies in `ip:port` format — one per line
3. Or click **Load Sample Proxies** to load the included list
4. Adjust **Threads** and **Timeout** as needed
5. Click **Start Checking**
6. Watch results stream in real time
7. Click **Export Live Proxies** to save working proxies

## How it works
The Node.js backend opens a raw TCP socket to each `ip:port`.
If the connection succeeds → **LIVE** (with measured ping in ms)
If the connection times out or is refused → **DEAD**

> Note: This tests TCP connectivity only (port is open/reachable).
> It does not verify that the proxy actually forwards HTTP/HTTPS traffic.

## Project Structure
```
proxycheck/
├── src/
│   └── server.js        # Express + WebSocket backend
├── public/
│   ├── index.html       # Frontend UI
│   └── proxies.txt      # Sample proxy list
├── proxies.txt          # Proxy list (root copy)
├── package.json
└── README.md
```

## Changing the port
Set the `PORT` environment variable:
```bash
PORT=8080 npm start
```
