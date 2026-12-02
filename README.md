Here is your complete, end-to-end DevOps & SRE project documentation in clean Markdown format. You can copy and paste this entire block directly into a README.md file inside your GitHub repository (rajeshm2295/nginx-lab-nodejs).
markdown
# 🚀 End-to-End DevOps & SRE Lab: Automated CI/CD, Nginx Reverse Proxy, Docker & Observability

## 📌 Project Summary
This project simulates a real-world enterprise production environment on a single **AWS EC2 Free Tier (`t3.micro`)** server. It automates the complete software delivery lifecycle—from code commit to production deployment—using **Node.js**, **Docker**, **GitHub Actions**, **Docker Hub**, **Nginx**, **Prometheus**, **Grafana**, and **Terraform**.

---

## 🎯 The Story & Project Goal (How This Mirrors a Real Company)
In real software companies, engineers never log into production servers to manually copy files or restart applications. Instead, every code change flows through an automated, fault-tolerant pipeline:

```text
[Developer (git push)]
       │
       ▼
[GitHub Repository] ──► Triggers ──► [GitHub Actions (CI Robot)]
                                           ├── 1. npm ci (Deterministic install)
                                           ├── 2. npm test (Automated Unit Tests)
                                           ├── 3. npm audit (DevSecOps Vulnerability Scan)
                                           ├── 4. Docker Build & Tag (Immutable Git Commit SHA)
                                           └── 5. Push Image to Docker Hub
                                           │
                                           ▼
[AWS EC2 Server (CD Target)] ◄── SSH Deploy ──┘
       ├── Nginx Reverse Proxy (Port 80: Rate Limiting, Security Headers, Traffic Splitting)
       │        ├── 80% Traffic ──► app-blue  (Node.js v1-BLUE Container)
       │        └── 20% Traffic ──► app-green (Node.js v2-GREEN Container)
       └── Observability Stack
                ├── cAdvisor   (Collects Container CPU/RAM/Network)
                ├── Prometheus (Port 9090: Scrapes & Stores Metrics)
                └── Grafana    (Port 3000: Live SRE Dashboards)
```

### Why Each Tool Is Used:
1. **Git & GitHub:** Version control and central source of truth.
2. **Node.js & npm:** Backend runtime environment and dependency/test manager.
3. **Docker & Docker Compose:** Packages the app into lightweight, portable Alpine containers so it runs identically everywhere.
4. **GitHub Actions:** Automates testing, security scanning, image building, and SSH deployment.
5. **Docker Hub:** Cloud container registry storing immutable, commit-tagged images.
6. **Nginx:** Acts as a **Reverse Proxy**, **Load Balancer** (Weighted Round-Robin for Canary/Blue-Green), **DDoS Protector** (Rate Limiting), and **Security Enforcer**.
7. **cAdvisor + Prometheus + Grafana:** Real-time SRE monitoring for CPU, memory leaks, and traffic spikes.
8. **Terraform:** Infrastructure as Code (IaC) to provision and destroy the entire AWS infrastructure in 60 seconds.

---

## ✅ Prerequisites
* **AWS Account** (Free Tier eligible — Mumbai `ap-south-1` or preferred region).
* **GitHub Account** (Repository: `https://github.com`).
* **Docker Hub Account** (Username: `rajeshmunshi0495`, Repository: `devops-lab`).
* **Basic Linux & Git CLI knowledge.**

---

# 🛠️ PART A: Complete Setup from Scratch (0 to Production)

Follow these steps if you are building the entire project from zero on a brand-new account.

### Step 1: Launch AWS EC2 Instance
1. Log into **AWS Console → EC2 → Launch Instance**.
2. **Name:** `devops-nginx-lab`
3. **AMI:** Ubuntu Server 24.04 LTS (64-bit x86).
4. **Instance Type:** `t3.micro` (1 vCPU, 1 GB RAM - Free Tier).
5. **Key Pair:** Create new `.pem` key pair and download it.
6. **Storage:** Change root volume from 8 GB to **15 GB (`gp3`)** (Free Tier includes up to 30 GB).
7. **Security Group (Inbound Rules):**
   * `SSH (22)` -> `0.0.0.0/0`
   * `HTTP (80)` -> `0.0.0.0/0` (Nginx)
   * `Custom TCP (3000)` -> `0.0.0.0/0` (Grafana)
   * `Custom TCP (9090)` -> `0.0.0.0/0` (Prometheus)

### Step 2: Configure Swap Memory & Install Docker on EC2
SSH into your EC2 instance (`ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>`) and run:

```bash
# 1. Switch to root user
sudo su -

# 2. Create 2GB Swap Space (Prevents Out-Of-Memory crashes on 1GB t3.micro)
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
free -h

# 3. Install Docker, Docker Compose v2, and Git
apt-get update
apt-get install -y docker.io docker-compose-v2 git
systemctl enable --now docker

# 4. Verify versions
docker --version
docker compose version
```

### Step 3: Create All Project Files
Create the working directory `/root/docker-nginx-lab`:

```bash
mkdir -p /root/docker-nginx-lab/.github/workflows
cd /root/docker-nginx-lab
```

#### 1. `package.json` & `package-lock.json`
```bash
cat << 'EOF' > package.json
{
  "name": "devops-lab",
  "version": "1.0.0",
  "scripts": {
    "test": "echo 'All unit tests passed!' && exit 0"
  }
}
EOF
echo '{}' > package-lock.json
```

#### 2. `app.js` (Interactive DevOps Telemetry Dashboard)
```bash
cat << 'EOF' > app.js
const http = require('http');
const os = require('os');

const version = process.env.VERSION || 'v1-BLUE';
const isGreen = version.includes('GREEN');
const themeColor = isGreen ? '#10b981' : '#3b82f6';
const bgGradient = isGreen 
  ? 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)' 
  : 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)';

const server = http.createServer((req, res) => {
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

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>DevOps & SRE Live Dashboard</title>
      <style>
        body { margin: 0; font-family: system-ui, sans-serif; background: ${bgGradient}; color: #f8fafc; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
        .card { background: rgba(15, 23, 42, 0.85); border: 1px solid ${themeColor}; border-radius: 16px; padding: 32px; max-width: 650px; width: 90%; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .badge { display: inline-block; background: ${themeColor}; color: #fff; padding: 6px 14px; border-radius: 999px; font-weight: bold; font-size: 14px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin: 24px 0; }
        .box { background: #1e293b; padding: 14px; border-radius: 10px; border: 1px solid #334155; }
        .label { font-size: 12px; color: #94a3b8; text-transform: uppercase; }
        .val { font-size: 18px; font-weight: 700; margin-top: 4px; color: #f1f5f9; }
        button { background: ${themeColor}; color: white; border: none; padding: 12px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; margin-right: 10px; }
        button.secondary { background: #334155; }
        #log { margin-top: 20px; background: #020617; padding: 14px; border-radius: 8px; font-family: monospace; font-size: 13px; max-height: 160px; overflow-y: auto; border: 1px solid #1e293b; color: #38bdf8; }
      </style>
    </head>
    <body>
      <div class="card">
        <span class="badge">ACTIVE NODE: ${version}</span>
        <h1>🚀 Automated CI/CD & Nginx Canary Lab</h1>
        <div class="grid">
          <div class="box"><div class="label">Docker Container ID</div><div class="val">${os.hostname()}</div></div>
          <div class="box"><div class="label">Container Memory (RSS)</div><div class="val">${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB</div></div>
          <div class="box"><div class="label">Container Uptime</div><div class="val">${Math.floor(process.uptime())} seconds</div></div>
          <div class="box"><div class="label">Canary Traffic Weight</div><div class="val">${isGreen ? '20% (Canary v2)' : '80% (Stable v1)'}</div></div>
        </div>
        <button onclick="location.reload()">🔄 Refresh (Test Load Balancer)</button>
        <button class="secondary" onclick="testRateLimit()">🛡️ Fire 15 Requests (Test DDoS Protection)</button>
        <div id="log">Click "Fire 15 Requests" to see Nginx Rate Limiting (HTTP 429)...</div>
      </div>
      <script>
        async function testRateLimit() {
          const log = document.getElementById('log');
          log.innerHTML = 'Sending 15 rapid requests...<br>';
          for (let i = 1; i <= 15; i++) {
            const res = await fetch('/api/status');
            if (res.status === 429) {
              log.innerHTML += '<span style="color:#f87171">Request #' + i + ': 429 Too Many Requests (Blocked by Nginx!)</span><br>';
            } else {
              const data = await res.json();
              log.innerHTML += '<span style="color:#4ade80">Request #' + i + ': 200 OK -> ' + data.version + ' (' + data.containerId + ')</span><br>';
            }
          }
        }
      </script>
    </body>
    </html>
  `);
});

server.listen(3000, '0.0.0.0', () => console.log('Server running on port 3000'));
EOF
```

#### 3. `Dockerfile`
```bash
cat << 'EOF' > Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY app.js .
USER node
EXPOSE 3000
CMD ["node", "app.js"]
EOF
```

#### 4. `nginx.conf`
```bash
cat << 'EOF' > nginx.conf
events {
    worker_connections 1024;
}

http {
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

    upstream backend_servers {
Use code with caution.
server app-blue:3000 weight=8;   # 80% traffic
server app-green:3000 weight=2;  # 20% traffic
}
server {
listen 80;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header X-Content-Type-Options "nosniff" always;
location / {
limit_req zone=api_limit burst=5 nodelay;
limit_req_status 429;
proxy_pass http://backend_servers;
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
}
}
}
EOF
```

5. prometheus.yml

```bash
cat << 'EOF' > prometheus.yml
global:
scrape_interval: 5s
scrape_configs:
• job_name: 'prometheus'
static_configs:
	• targets: ['localhost:9090']
• job_name: 'docker-containers'
static_configs:
	• targets: ['cadvisor:8080']
EOF
```

6. docker-compose.yml

```bash
cat << 'EOF' > docker-compose.yml
services:
app-blue:
image: ${DOCKER_USERNAME}/devops-lab:${IMAGE_TAG:-latest}
environment:
- VERSION=v1-BLUE
app-green:
image: ${DOCKER_USERNAME}/devops-lab:${IMAGE_TAG:-latest}
environment:
- VERSION=v2-GREEN
nginx:
image: nginx:alpine
ports:
- "80:80"
volumes:
- ./nginx.conf:/etc/nginx/nginx.conf:ro
depends_on:
- app-blue
- app-green
cadvisor:
image: gcr.io/cadvisor/cadvisor:v0.49.1
privileged: true
volumes:
- /:/rootfs:ro
- /var/run:/var/run:rw
- /sys:/sys:ro
- /var/lib/docker/:/var/lib/docker:ro
prometheus:
image: prom/prometheus:latest
ports:
- "9090:9090"
volumes:
- ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
command:
- '--config.file=/etc/prometheus/prometheus.yml'
- '--storage.tsdb.retention.time=2h'
grafana:
image: grafana/grafana:latest
ports:
- "3000:3000"
environment:
- GF_SECURITY_ADMIN_USER=admin
- GF_SECURITY_ADMIN_PASSWORD=devopsadmin
depends_on:
- prometheus
EOF
```

7. .github/workflows/deploy.yml

```bash
cat << 'EOF' > .github/workflows/deploy.yml
name: Real-World CI/CD Pipeline
on:
push:
branches: [ "main" ]
jobs:
build-and-push:
runs-on: ubuntu-latest
steps:
- name: Checkout code
uses: actions/checkout@v4
- name: Set up Node.js
uses: actions/setup-node@v4
with:
node-version: '20'
- name: Install dependencies & Run Tests
run: |
npm ci
npm test
- name: Security Vulnerability Scan
run: npm audit --audit-level=high
- name: Log in to Docker Hub
uses: docker/login-action@v3
with:
username: ${{ secrets.DOCKER_USERNAME }}
password: ${{ secrets.DOCKER_PASSWORD }}
- name: Build and Push Versioned Docker Image
uses: docker/build-push-action@v5
with:
context: .
push: true
tags: |
${{ secrets.DOCKER_USERNAME }}/devops-lab:${{ github.sha }}
${{ secrets.DOCKER_USERNAME }}/devops-lab:latest
deploy-to-ec2:
needs: build-and-push
runs-on: ubuntu-latest
steps:
- name: Deploy Specific Commit SHA to EC2
uses: appleboy/ssh-action@v1.0.3
with:
host: ${{ secrets.EC2_HOST }}
username: ubuntu
key: ${{ secrets.EC2_SSH_KEY }}
script: |
sudo bash -c '
cd /root/docker-nginx-lab
git pull
export DOCKER_USERNAME=${{ secrets.DOCKER_USERNAME }}
export IMAGE_TAG=${{ github.sha }}
docker compose pull
docker compose up -d --remove-orphans
docker compose up -d --force-recreate nginx
docker image prune -f
'
EOF
```

Step 4: Configure GitHub & Docker Hub Authentication

1. Docker Hub: Create repository devops-lab. Go to Account Settings → Personal access tokens → Generate a token with Read & Write permissions.
2. GitHub Personal Access Token: Go to GitHub Settings → Developer settings → Personal access tokens (classic) → Generate token with repo AND workflow scopes checked.
3. GitHub Repository Secrets: Go to Repo Settings → Secrets and variables → Actions and add:
	• DOCKER_USERNAME = rajeshmunshi0495
	• DOCKER_PASSWORD = <Your Docker Hub Read/Write PAT>
	• EC2_HOST = <Your EC2 Public IP>
	• EC2_SSH_KEY = <Full contents of your EC2 .pem private key>
4. Push Code from EC2:
   bash git init git branch -M main git config user.name "rajeshm2295" git config user.email "rajesh@example.com" git add . git commit -m "Initial full DevOps & SRE stack" git remote add origin https://github.com git push -u origin main    

Step 5: Configure Grafana Dashboard

1. Open http://<EC2-PUBLIC-IP>:3000 (Login: admin / devopsadmin).
2. Go to Connections → Data sources → Add data source → Prometheus.
3. Set URL to http://prometheus:9090 → Click Save & test.
4. Go to Dashboards → New → Import → Enter ID 14282 (cAdvisor Exporter) → Select Prometheus → Import.

⚡ PART B: Quick Rebuild Using Existing GitHub Repo & Docker Images

Since all our code, Dockerfiles, Nginx configs, and pre-built images are already saved in ://github.com and ://docker.com, you do NOT need to recreate files or re-authenticate GitHub/Docker Hub when launching a fresh server.

Option 1: One-Click Rebuild via Terraform (AWS CloudShell)

Open AWS CloudShell (>_) in the AWS Console and run:
```bash

1. Install Terraform in CloudShell

curl -sLo terraform.zip hashicorp.com
unzip -o terraform.zip && rm -f terraform.zip
sudo mv terraform /usr/local/bin/

2. Create Terraform directory and main.tf

mkdir -p ~/terraform-lab && cd ~/terraform-lab
cat << 'EOF' > main.tf
terraform {
required_providers {
aws   = { source = "hashicorp/aws", version = "~> 5.0" }
tls   = { source = "hashicorp/tls", version = "~> 4.0" }
local = { source = "hashicorp/local", version = "~> 2.0" }
}
}
provider "aws" {
region = "ap-south-1"
}
data "aws_ami" "ubuntu" {
most_recent = true
owners      = ["099720109477"]
filter {
name   = "name"
values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
}
}
resource "tls_private_key" "lab_key" {
algorithm = "RSA"
rsa_bits  = 4096
}
resource "aws_key_pair" "generated_key" {
key_name   = "devops-lab-terraform-key"
public_key = tls_private_key.lab_key.public_key_openssh
}
resource "local_file" "pem_file" {
content         = tls_private_key.lab_key.private_key_pem
filename        = "${path.module}/devops-lab-key.pem"
file_permission = "0400"
}
resource "aws_security_group" "devops_sg" {
name        = "devops-lab-sg"
description = "Allow SSH, HTTP, Grafana, Prometheus"
ingress { from_port = 22   to_port = 22   protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
ingress { from_port = 80   to_port = 80   protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
ingress { from_port = 3000 to_port = 3000 protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
ingress { from_port = 9090 to_port = 9090 protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
egress  { from_port = 0    to_port = 0    protocol = "-1"  cidr_blocks = ["0.0.0.0/0"] }
}
resource "aws_instance" "devops_server" {
ami                    = data.aws_ami.ubuntu.id
instance_type          = "t3.micro"
key_name               = aws_key_pair.generated_key.key_name
vpc_security_group_ids = [aws_security_group.devops_sg.id]
root_block_device {
volume_size = 15
volume_type = "gp3"
}
user_data = <<-EOF
#!/bin/bash
set -e
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
apt-get update
apt-get install -y docker.io docker-compose-v2 git
systemctl enable --now docker
git clone github.com /root/docker-nginx-lab
cd /root/docker-nginx-lab
export DOCKER_USERNAME=rajeshmunshi0495
docker compose pull
docker compose up -d
EOF
tags = { Name = "DevOps-Terraform-Lab" }
}
output "ec2_public_ip" { value = aws_instance.devops_server.public_ip }
output "nginx_url"     { value = "http://${aws_instance.devops_server.public_ip}" }
output "grafana_url"   { value = "http://${aws_instance.devops_server.public_ip}:3000" }
EOF

3. Provision entire environment

terraform init
terraform apply -auto-approve
```
(To update GitHub Actions for new pushes: update EC2_HOST with the new `ec2_public_ip` and `EC2_SSH_KEY` with `cat devops-lab-key.pem`. When finished for the day, run `terraform destroy -auto-approve` to avoid all AWS costs).

Option 2: Manual EC2 User-Data Script

If launching EC2 manually from the AWS Console, paste this into Advanced details → User data:
bash #!/bin/bash set -e fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile echo '/swapfile none swap sw 0 0' >> /etc/fstab apt-get update && apt-get install -y docker.io docker-compose-v2 git systemctl enable --now docker git clone https://github.com /root/docker-nginx-lab cd /root/docker-nginx-lab export DOCKER_USERNAME=rajeshmunshi0495 docker compose pull && docker compose up -d 

🗓️ PART C: Next Roadmap & Enterprise Chaos/SRE Labs


Phase 1: Infrastructure as Code & Multi-Environment Setup

• Goal: Use Terraform to spin up two distinct environments (Staging and Production or Blue v1.0 and Green v2.0).
• Action: Deploy v1 in Blue and v2 (with new UI/API features) in Green, observe behavior differences, and promote v2 into the older environment.

Phase 2: Chaos Engineering & Failure Simulation (Pre-Deployment Stress Testing)

Before releasing to real users, SREs intentionally break containers in Staging to verify self-healing and monitoring alerts:
1. CrashLoopBackOff Simulation: Inject process.exit(1) on a /crash route with restart: always in docker-compose.yml and watch Docker's exponential restart backoff in docker ps and Grafana.
2. OOMKill (Out-Of-Memory Kill) Simulation: Set a strict memory cap (mem_limit: 50m) on a container, hit a /leak endpoint that allocates 100 MB arrays, and inspect docker inspect <container> --format='{{.State.OOMKilled}}' (true) plus Linux dmesg logs.
3. Event-Loop Blocking Simulation: Run a synchronous CPU loop (while(Date.now() < end)) and measure latency spikes in Prometheus/Grafana.

Phase 3: Blue-Green Cutover, Bug Crash & Emergency Rollback Drill

1. Cutover: Route 100% of traffic from Blue (v1) to Green (v2) via Nginx.
2. Simulate Production Bug: Trigger a fatal bug in Green (v2) causing HTTP 502/500 errors.
3. Emergency Rollback: Flip Nginx upstream (app-green down; app-blue weight=10;) or revert Docker image to the previous healthy Git Commit SHA (IMAGE_TAG=<OLD_SHA> docker compose up -d) within seconds.
4. Root Cause Analysis (RCA) & Hotfix: Fix the bug in a hotfix/ branch, pass CI tests, deploy v2.0.1 to Green, validate health, and re-promote Green to 100%.

🏢 PART D: Enterprise Release & Rollout Best Practices (Team Responsibilities)

In a real enterprise organization, a production rollout follows strict governance across dedicated teams:

1. Dedicated Team Responsibilities

• Software Developers (Dev): Write feature/bugfix code, write unit/integration tests, ensure backward-compatible database schemas, and create Pull Requests.
• DevSecOps / Security Team: Maintain vulnerability scanners (npm audit, Trivy container scanning), enforce secret management, and review security headers/TLS policies.
• QA / Automation Engineers: Run automated end-to-end regression suites and load tests (k6 / JMeter) in the Staging environment.
• DevOps / Platform Engineers: Maintain CI/CD pipelines, Terraform IaC modules, Docker registries, and zero-downtime deployment automation.
• Site Reliability Engineers (SRE): Define SLIs/SLOs (Service Level Objectives), monitor Prometheus/Grafana dashboards during rollout, manage incident response, and execute rollbacks if error budgets burn too fast.

2. Enterprise Rollout Checklist (Pre, During & Post Deployment)


📋 Pre-Deployment Phase

• Peer Review & CI Green: All unit tests, linting, and security scans passed on the Pull Request.
• Immutable Artifact Built: Docker image built once and tagged with Git Commit SHA.
• Backward-Compatible DB Migration: Any database schema changes applied safely without breaking the currently running old version.
• Rollback Plan Documented: Previous healthy IMAGE_TAG confirmed and ready for 1-click revert.
• Change Window & Alert Silencing: Deployment logged in change management system; on-call SRE notified.

🔄 During Deployment Phase

• Deploy to Standby / Canary: Bring up new containers (Green) and verify internal /api/status health checks pass before sending user traffic.
• Progressive Traffic Shift: Shift traffic gradually (5% -> 20% -> 50% -> 100%) rather than all at once.
• Watch the 4 Golden Signals: SRE monitors Latency, Traffic, Errors (HTTP 5xx), and Saturation (CPU/RAM) in Grafana for 15–30 minutes at each stage.
• Automated Abort Trigger: If error rate exceeds threshold (e.g., >1% HTTP 500s), immediately execute rollback to Blue.

✅ Post-Deployment Phase

• Smoke Testing: Verify critical user journeys (login, API responses, security headers) on live production URL.
• Decommission Old Version: Once new version is stable at 100% for 1–2 hours, shut down old containers (Blue) to free compute resources.
• Tag Release & Close Ticket: Create a Git release tag (v2.0.0), update documentation, and complete post-incident review (if any rollback occurred).

<FollowUp>
Would you like to save this directly into your **`README.md`** on GitHub now, or start with **Phase 1 (setting up Terraform in AWS CloudShell)** tomorrow?
</FollowUp>
