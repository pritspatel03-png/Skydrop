#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 ARM VM (Oracle Ampere). Safe to re-run.
#   ssh ubuntu@<vm-ip> 'bash -s' < deploy/server-setup.sh
# Prepares Docker, firewall, security hardening, swap and /opt/skydrop.
set -euo pipefail

if [ "$(id -u)" -eq 0 ]; then SUDO=""; else SUDO="sudo"; fi

echo "==> Docker Engine + compose plugin"
if ! command -v docker >/dev/null 2>&1; then
  $SUDO install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | $SUDO gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  $SUDO chmod a+r /etc/apt/keyrings/docker.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    | $SUDO tee /etc/apt/sources.list.d/docker.list >/dev/null
  $SUDO apt-get update
  $SUDO apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  $SUDO usermod -aG docker "${SUDO_USER:-$USER}" || true
fi

echo "==> Firewall: open 80/443 (Oracle Ubuntu images REJECT them in iptables by default)"
# Insert ACCEPT rules just before the default REJECT in the INPUT chain, then persist.
for port in 80 443; do
  if ! $SUDO iptables -C INPUT -p tcp --dport "$port" -j ACCEPT 2>/dev/null; then
    $SUDO iptables -I INPUT 6 -p tcp --dport "$port" -j ACCEPT
  fi
done
$SUDO apt-get install -y netfilter-persistent iptables-persistent
$SUDO netfilter-persistent save

echo "==> Unattended security upgrades"
$SUDO apt-get install -y unattended-upgrades
$SUDO dpkg-reconfigure -f noninteractive unattended-upgrades || true

echo "==> SSH: key-only login"
SSHD=/etc/ssh/sshd_config.d/99-skydrop.conf
echo -e "PasswordAuthentication no\nPermitRootLogin prohibit-password\nChallengeResponseAuthentication no" | $SUDO tee "$SSHD" >/dev/null
$SUDO systemctl reload ssh || $SUDO systemctl reload sshd || true

echo "==> fail2ban"
$SUDO apt-get install -y fail2ban
$SUDO systemctl enable --now fail2ban

echo "==> 2 GB swap"
if [ ! -f /swapfile ]; then
  $SUDO fallocate -l 2G /swapfile || $SUDO dd if=/dev/zero of=/swapfile bs=1M count=2048
  $SUDO chmod 600 /swapfile
  $SUDO mkswap /swapfile
  $SUDO swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | $SUDO tee -a /etc/fstab >/dev/null
fi

echo "==> /opt/skydrop (owned by ubuntu)"
$SUDO mkdir -p /opt/skydrop
$SUDO chown -R "${SUDO_USER:-$USER}:${SUDO_USER:-$USER}" /opt/skydrop

echo "==> Keep-alive cron: GET /health every 5 min (so Oracle never sees the VM idle)"
CRON='*/5 * * * * curl -fsS https://'"${API_DOMAIN:-skydrop-api.duckdns.org}"'/api/v1/health >/dev/null 2>&1'
( $SUDO crontab -l 2>/dev/null | grep -v 'api/v1/health' ; echo "$CRON" ) | $SUDO crontab -

echo "==> Done. Log out and back in once so the docker group applies."
