const http = require('http');
const os = require('os');

const version = process.env.VERSION || 'v1-BLUE';
const isGreen = version.includes('GREEN');
const themeColor = isGreen ? '#10b981' : '#3b82f6';
const bgGradient = isGreen 
  ? 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)' 
  : 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)';

const server = http.createServer((req, res) => {
  // JSON API endpoint for health checks and load testing
  if (req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      version,
      containerId: os.hostname(),
      uptimeSeconds: Math.floor(process.uptime()),
      memoryMB: (process.memoryUsage().rss / 1024 / 1024).toFixed(2),
      timestamp: new Date().toISOString()
    }));
  }

  // Serve full interactive HTML dashboard
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>DevOps & SRE Live Dashboard</title>
      <style>
        body {
          margin: 0; font-family: system-ui, -apple-system, sans-serif;
          background: ${bgGradient}; color: #f8fafc;
          display: flex; justify-content: center; align-items: center; min-height: 100vh;
        }
        .card {
          background: rgba(15, 23, 42, 0.85); border: 1px solid ${themeColor};
          border-radius: 16px; padding: 32px; max-width: 650px; width: 90%;
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        }
        .badge {
          display: inline-block; background: ${themeColor}; color: #fff;
          padding: 6px 14px; border-radius: 999px; font-weight: bold; font-size: 14px;
        }
        h1 { margin: 16px 0 8px; font-size: 26px; }
        p.sub { color: #94a3b8; margin-bottom: 24px; line-height: 1.5; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 24px; }
        .box { background: #1e293b; padding: 14px; border-radius: 10px; border: 1px solid #334155; }
        .label { font-size: 12px; color: #94a3b8; text-transform: uppercase; }
        .val { font-size: 18px; font-weight: 700; margin-top: 4px; color: #f1f5f9; }
        .actions { display: flex; gap: 12px; flex-wrap: wrap; }
        button {
          background: ${themeColor}; color: white; border: none; padding: 12px 18px;
          border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;
        }
        button.secondary { background: #334155; }
        button:hover { opacity: 0.9; }
        #log {
          margin-top: 20px; background: #020617; padding: 14px; border-radius: 8px;
          font-family: monospace; font-size: 13px; max-height: 160px; overflow-y: auto;
          border: 1px solid #1e293b; color: #38bdf8;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <span class="badge">ACTIVE NODE: ${version}</span>
        <h1>🚀 Automated CI/CD & Nginx Canary Lab</h1>
        <p class="sub">
          Traffic routed via <strong>Nginx Reverse Proxy</strong> (80% Blue / 20% Green) to a containerized <strong>Node.js</strong> backend deployed automatically by <strong>GitHub Actions</strong>.
        </p>

        <div class="grid">
          <div class="box">
            <div class="label">Docker Container ID</div>
            <div class="val">${os.hostname()}</div>
          </div>
          <div class="box">
            <div class="label">Container Memory (RSS)</div>
            <div class="val">${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB</div>
          </div>
          <div class="box">
            <div class="label">Container Uptime</div>
            <div class="val">${Math.floor(process.uptime())} seconds</div>
          </div>
          <div class="box">
            <div class="label">Canary Traffic Weight</div>
            <div class="val">${isGreen ? '20% (Canary v2)' : '80% (Stable v1)'}</div>
          </div>
        </div>

        <div class="actions">
          <button onclick="location.reload()">🔄 Refresh (Test Load Balancer)</button>
          <button class="secondary" onclick="testRateLimit()">🛡️ Fire 15 Requests (Test DDoS Protection)</button>
        </div>

        <div id="log">Click "Fire 15 Requests" to see Nginx Rate Limiting (HTTP 429) in action...</div>
      </div>

      <script>
        async function testRateLimit() {
          const log = document.getElementById('log');
          log.innerHTML = 'Sending 15 rapid requests to Nginx...<br>';
          for (let i = 1; i <= 15; i++) {
            try {
              const res = await fetch('/api/status');
              if (res.status === 429) {
                log.innerHTML += '<span style="color:#f87171">Request #' + i + ': 429 Too Many Requests (Blocked by Nginx!)</span><br>';
              } else {
                const data = await res.json();
                log.innerHTML += '<span style="color:#4ade80">Request #' + i + ': 200 OK -> ' + data.version + ' (' + data.containerId + ')</span><br>';
              }
            } catch (e) {
              log.innerHTML += 'Request #' + i + ': Network Error<br>';
            }
          }
        }
      </script>
    </body>
    </html>
  `);
});

server.listen(3000, '0.0.0.0', () => {
  console.log('DevOps Dashboard running on port 3000');
});
