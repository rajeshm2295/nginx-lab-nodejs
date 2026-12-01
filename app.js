const http = require('http');
const os = require('os');
const version = process.env.VERSION || 'v1-BLUE';

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(`Hello DevOps from ${version} | Container ID: ${os.hostname()}\n`);
}).listen(3000, '0.0.0.0');
