#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Oracle Cloud VM — Instagram Service Setup Script
# Run this once after SSH-ing into your Always Free ARM instance
# Usage: bash oracle-setup.sh
# ─────────────────────────────────────────────────────────────────────────────
set -e

echo "==> [1/6] System update"
sudo apt-get update -y && sudo apt-get upgrade -y

echo "==> [2/6] Install Node.js 20 LTS"
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

echo "==> [3/6] Install PM2 globally"
sudo npm install -g pm2

echo "==> [4/6] Create log directory"
sudo mkdir -p /var/log/instagram-service
sudo chown -R ubuntu:ubuntu /var/log/instagram-service

echo "==> [5/6] Clone / update code"
if [ -d "/opt/instagram-service" ]; then
    echo "  Directory exists — pulling latest"
    cd /opt/instagram-service
    git pull
else
    echo "  Cloning from GitHub..."
    sudo git clone https://github.com/Xlibero/Viralhighlight.git /opt/viralhighlight
    sudo ln -s /opt/viralhighlight/instagram-service /opt/instagram-service
    sudo chown -R ubuntu:ubuntu /opt/viralhighlight
fi

echo "==> [6/6] Install dependencies"
cd /opt/instagram-service
npm install --omit=dev

echo ""
echo "✅ Setup complete!"
echo ""
echo "NEXT STEPS:"
echo "  1. Create /opt/instagram-service/.env with your cookies:"
echo "     nano /opt/instagram-service/.env"
echo ""
echo "  2. Paste this content (fill in your values):"
echo "     INSTAGRAM_SESSION_ID=your_sessionid_here"
echo "     INSTAGRAM_CSRF_TOKEN=your_csrftoken_here"
echo "     ALLOWED_ORIGIN=https://viralhighlight.com"
echo "     API_SECRET=your_secret_here   # optional but recommended"
echo "     PORT=3001"
echo ""
echo "  3. Start the service:"
echo "     cd /opt/instagram-service && pm2 start ecosystem.config.js"
echo "     pm2 save && pm2 startup"
echo ""
echo "  4. Open firewall port (run in Oracle Cloud Console):"
echo "     Networking → VCN → Security Lists → Add Ingress Rule:"
echo "     Source: 0.0.0.0/0 | Protocol: TCP | Port: 3001"
echo ""
echo "  5. Also open Ubuntu's firewall:"
echo "     sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 3001 -j ACCEPT"
echo "     sudo netfilter-persistent save"
