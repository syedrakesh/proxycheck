const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const net = require('net');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Active checking jobs per client
const jobs = new Map();

/**
 * Real proxy check: attempt a TCP connection to ip:port
 * Returns { alive: bool, ping: number|null }
 */
function checkProxy(ip, port, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = new net.Socket();
    let settled = false;

    const done = (alive) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      const ping = alive ? Date.now() - start : null;
      resolve({ alive, ping });
    };

    socket.setTimeout(timeoutMs);
    socket.on('connect', () => done(true));
    socket.on('timeout', () => done(false));
    socket.on('error', () => done(false));

    try {
      socket.connect(parseInt(port, 10), ip);
    } catch {
      done(false);
    }
  });
}

/**
 * Run a pool of concurrent workers over a proxy list,
 * streaming results back via WebSocket.
 */
async function runCheck(ws, proxies, threads, timeout) {
  const clientId = ws._clientId;
  let index = 0;
  let active = 0;
  let stopped = false;

  jobs.set(clientId, { stop: () => { stopped = true; } });

  const send = (data) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  };

  send({ type: 'started', total: proxies.length });

  return new Promise((resolve) => {
    const trySpawn = () => {
      while (active < threads && index < proxies.length && !stopped) {
        const proxy = proxies[index++];
        active++;

        send({ type: 'checking', id: proxy.id });

        checkProxy(proxy.ip, proxy.port, timeout).then(({ alive, ping }) => {
          active--;

          if (!stopped) {
            send({
              type: 'result',
              id: proxy.id,
              ip: proxy.ip,
              port: proxy.port,
              alive,
              ping
            });
          }

          trySpawn();

          if (active === 0 && (index >= proxies.length || stopped)) {
            send({ type: stopped ? 'stopped' : 'done' });
            jobs.delete(clientId);
            resolve();
          }
        });
      }

      if (active === 0 && (index >= proxies.length || stopped)) {
        send({ type: stopped ? 'stopped' : 'done' });
        jobs.delete(clientId);
        resolve();
      }
    };

    trySpawn();
  });
}

let clientIdCounter = 0;

wss.on('connection', (ws) => {
  ws._clientId = ++clientIdCounter;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === 'start') {
      const proxies = (msg.proxies || []).map((line, i) => {
        const [ip, port] = line.trim().split(':');
        return { id: i + 1, ip, port: port || '80' };
      }).filter(p => p.ip);

      const threads = Math.min(Math.max(parseInt(msg.threads) || 10, 1), 100);
      const timeout = Math.min(Math.max(parseInt(msg.timeout) || 5000, 500), 15000);

      runCheck(ws, proxies, threads, timeout);
    }

    if (msg.type === 'stop') {
      const job = jobs.get(ws._clientId);
      if (job) job.stop();
    }
  });

  ws.on('close', () => {
    const job = jobs.get(ws._clientId);
    if (job) job.stop();
    jobs.delete(ws._clientId);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════╗`);
  console.log(`  ║   PROXYCHECK running on :${PORT}    ║`);
  console.log(`  ║   Open http://localhost:${PORT}     ║`);
  console.log(`  ╚══════════════════════════════════╝\n`);
});
