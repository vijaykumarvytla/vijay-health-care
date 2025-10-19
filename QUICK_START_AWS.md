# Quick Start - AWS Deployment Guide
## Vijay Health Care - Fastest Deployment Method

This guide will help you deploy **Vijay Health Care** to AWS EC2 in **15-20 minutes**.

---

## Prerequisites

Before you begin, make sure you have:

- [ ] AWS Account (create at https://aws.amazon.com)
- [ ] AWS CLI installed (`brew install awscli`)
- [ ] Docker installed (https://www.docker.com/products/docker-desktop/)
- [ ] SSH client (built-in on Mac/Linux)

### Quick Prerequisites Check

```bash
# Check AWS CLI
aws --version

# Check Docker
docker --version

# Configure AWS (if not done)
aws configure
# Enter:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region: us-east-1
# - Output format: json
```

---

## Step 1: Launch EC2 Instance (5 minutes)

### Using AWS Console (Easiest)

1. **Go to AWS Console**: https://console.aws.amazon.com/ec2
2. **Click "Launch Instance"**
3. **Configure Instance**:

   **Name**: `vijay-health-care-server`

   **AMI**: Ubuntu Server 22.04 LTS (Free tier eligible)

   **Instance Type**: `t3.medium` (or `t2.medium`)
   - 2 vCPUs, 4 GB RAM
   - Cost: ~$30/month

   **Key Pair**:
   - Click "Create new key pair"
   - Name: `vijay-health-care-key`
   - Type: RSA
   - Format: .pem
   - **Download and save the .pem file!**

   **Network Settings**:
   - Click "Edit"
   - Enable "Auto-assign Public IP"
   - Security Group: Create new
     - Name: `vijay-health-care-sg`
     - Add these rules:
       - SSH (22) - Your IP
       - HTTP (80) - Anywhere
       - Custom TCP (3000) - Anywhere (Backend API)
       - Custom TCP (5173) - Anywhere (Development - optional)

4. **Storage**:
   - 20 GB gp3 (default is fine)

5. **Click "Launch Instance"**

6. **Wait for instance to start** (1-2 minutes)

7. **Copy the Public IP address** from the EC2 dashboard

---

## Step 2: Connect to EC2 Instance (2 minutes)

### Set Key Permissions

```bash
# Navigate to where you downloaded the key
cd ~/Downloads  # or wherever you saved the .pem file

# Set proper permissions
chmod 400 vijay-health-care-key.pem

# Connect to EC2 (replace with your EC2 Public IP)
ssh -i vijay-health-care-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

**Example:**
```bash
ssh -i vijay-health-care-key.pem ubuntu@54.123.45.67
```

Type `yes` when asked about fingerprint.

---

## Step 3: Install Docker on EC2 (3 minutes)

Run these commands on your EC2 instance:

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add ubuntu user to docker group
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Log out and log back in for docker group to take effect
exit
```

### Reconnect to EC2

```bash
ssh -i vijay-health-care-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### Verify Docker Installation

```bash
docker --version
docker-compose --version
```

---

## Step 4: Upload Your Code to EC2 (3 minutes)

You have two options:

### Option A: Using Git (Recommended)

**On your local machine**, push your code to GitHub first:

```bash
cd /Users/laxmanvytla/healthcare-platform

# Initialize git if not already
git init

# Add all files
git add .

# Commit
git commit -m "Vijay Health Care - Ready for deployment"

# Add remote (create repo on GitHub first)
git remote add origin https://github.com/yourusername/vijay-health-care.git

# Push
git push -u origin main
```

**On EC2 instance**, clone the repository:

```bash
git clone https://github.com/yourusername/vijay-health-care.git
cd vijay-health-care
```

### Option B: Using SCP (Direct Upload)

**On your local machine**:

```bash
cd /Users/laxmanvytla

# Upload the entire project (this may take a few minutes)
scp -i ~/Downloads/vijay-health-care-key.pem -r healthcare-platform ubuntu@YOUR_EC2_PUBLIC_IP:~/vijay-health-care
```

---

## Step 5: Configure Environment Variables (2 minutes)

**On EC2 instance**:

```bash
cd ~/vijay-health-care

# Create production environment file
cat > .env.production << 'EOF'
# Database Configuration
DB_USER=healthcareapp
DB_PASSWORD=YOUR_STRONG_PASSWORD_HERE
DB_NAME=healthcare_production

# Rails Configuration
SECRET_KEY_BASE=GENERATE_THIS_BELOW
RAILS_MASTER_KEY=YOUR_RAILS_MASTER_KEY

# Frontend Configuration (UPDATE WITH YOUR EC2 IP!)
VITE_API_URL=http://YOUR_EC2_PUBLIC_IP:3000
VITE_GRAPHQL_ENDPOINT=http://YOUR_EC2_PUBLIC_IP:3000/graphql

# Port Configuration
BACKEND_PORT=3000
FRONTEND_PORT=80
EOF
```

### Generate Required Keys

```bash
# Generate SECRET_KEY_BASE
SECRET_KEY=$(openssl rand -hex 64)
echo "SECRET_KEY_BASE=$SECRET_KEY"

# Copy the output and update .env.production
nano .env.production
# Or use sed:
sed -i "s/SECRET_KEY_BASE=.*/SECRET_KEY_BASE=$SECRET_KEY/" .env.production
```

### Update with Your EC2 IP

```bash
# Get your EC2 public IP
EC2_IP=$(curl -s http://checkip.amazonaws.com)
echo "Your EC2 IP: $EC2_IP"

# Update VITE_API_URL
sed -i "s/YOUR_EC2_PUBLIC_IP/$EC2_IP/g" .env.production

# Set a strong database password
sed -i "s/YOUR_STRONG_PASSWORD_HERE/$(openssl rand -base64 32)/" .env.production
```

### Get RAILS_MASTER_KEY

If you have `backend/config/master.key` in your local project:

```bash
# On your local machine
cat /Users/laxmanvytla/healthcare-platform/backend/config/master.key
```

Copy that value and update `.env.production` on EC2.

Or generate a new one:

```bash
# On EC2
RAILS_KEY=$(openssl rand -hex 16)
sed -i "s/YOUR_RAILS_MASTER_KEY/$RAILS_KEY/" .env.production
```

---

## Step 6: Deploy with Docker Compose (3 minutes)

**On EC2 instance**:

```bash
cd ~/vijay-health-care

# Build and start services
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# This will:
# - Build backend and frontend Docker images
# - Start PostgreSQL database
# - Start backend (Rails API)
# - Start frontend (React app with Nginx)
```

### Monitor the Build Process

```bash
# Watch the logs (may take 5-10 minutes for first build)
docker-compose -f docker-compose.prod.yml logs -f

# Press Ctrl+C to exit logs (services keep running)
```

Wait for these messages:
- Backend: `Puma starting in cluster mode...`
- Frontend: `start worker processes`
- Database: `database system is ready to accept connections`

---

## Step 7: Setup Database (1 minute)

```bash
# Create database and run migrations
docker-compose -f docker-compose.prod.yml --env-file .env.production exec backend bundle exec rake db:create db:migrate

# Seed with demo data (optional but recommended)
docker-compose -f docker-compose.prod.yml --env-file .env.production exec backend bundle exec rake db:seed
```

---

## Step 8: Access Your Application! 🎉

Open your browser and navigate to:

**Frontend**: `http://YOUR_EC2_PUBLIC_IP`

**Backend API**: `http://YOUR_EC2_PUBLIC_IP:3000`

**GraphQL Playground**: `http://YOUR_EC2_PUBLIC_IP:3000/graphql`

### Demo Login Credentials

After seeding, you can login with:

- **Admin**: `admin@healthcare.com` / `admin123`
- **Doctor**: `doctor@healthcare.com` / `doctor123`
- **Nurse**: `nurse@healthcare.com` / `nurse123`
- **Pharmacist**: `pharmacist@healthcare.com` / `pharmacist123`
- **Lab Tech**: `labtech@healthcare.com` / `labtech123`
- **Receptionist**: `receptionist@healthcare.com` / `receptionist123`

---

## Common Commands

### Check Service Status

```bash
docker-compose -f docker-compose.prod.yml ps
```

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f db
```

### Restart Services

```bash
docker-compose -f docker-compose.prod.yml restart
```

### Stop Services

```bash
docker-compose -f docker-compose.prod.yml down
```

### Start Services Again

```bash
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d
```

### Access Rails Console

```bash
docker-compose -f docker-compose.prod.yml exec backend bundle exec rails console
```

### Run Migrations

```bash
docker-compose -f docker-compose.prod.yml exec backend bundle exec rake db:migrate
```

---

## Troubleshooting

### Frontend Can't Reach Backend

**Check environment variables:**
```bash
cat .env.production | grep VITE_API_URL
```

Should show your EC2 public IP.

**Rebuild frontend if needed:**
```bash
docker-compose -f docker-compose.prod.yml up -d --build frontend
```

### Database Connection Error

**Check database is running:**
```bash
docker-compose -f docker-compose.prod.yml ps db
```

**Check database logs:**
```bash
docker-compose -f docker-compose.prod.yml logs db
```

### Port Already in Use

**Kill processes on port 3000:**
```bash
sudo lsof -ti:3000 | xargs sudo kill -9
```

**Then restart:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Can't Access from Browser

**Check Security Group:**
1. Go to EC2 Console
2. Select your instance
3. Click "Security" tab
4. Check that ports 80 and 3000 are open

**Check services are running:**
```bash
docker-compose -f docker-compose.prod.yml ps
```

All should show "Up" status.

---

## Setup HTTPS (Optional)

### Install Certbot

```bash
sudo apt-get install certbot python3-certbot-nginx -y
```

### Get SSL Certificate

**You need a domain name first!**

```bash
# Point your domain to EC2 IP in DNS settings
# Then run:
sudo certbot certonly --standalone -d yourdomain.com

# Update .env.production
VITE_API_URL=https://yourdomain.com:3000
VITE_GRAPHQL_ENDPOINT=https://yourdomain.com:3000/graphql
```

---

## Cost Breakdown

### Monthly AWS Costs

| Resource | Specs | Cost |
|----------|-------|------|
| EC2 Instance | t3.medium | $30.37 |
| EBS Storage | 20 GB gp3 | $1.60 |
| Data Transfer | ~100 GB | $9.00 |
| **Total** | | **~$41/month** |

### Cost Optimization

**Use t3.small** (if low traffic):
- Cost: ~$15/month
- 2 GB RAM (may be tight)

**Reserved Instance** (1-year commitment):
- Save ~30-40%
- Cost: ~$25/month for t3.medium

**Stop instance when not in use**:
- Only pay for storage (~$2/month)
- Start when needed

---

## Backup & Maintenance

### Database Backup

```bash
# Create backup
docker-compose -f docker-compose.prod.yml exec db pg_dump -U healthcareapp healthcare_production > backup_$(date +%Y%m%d).sql

# Download backup to local machine
scp -i ~/Downloads/vijay-health-care-key.pem ubuntu@YOUR_EC2_IP:~/vijay-health-care/backup_*.sql ~/backups/
```

### Automated Daily Backups

```bash
# Create backup script
cat > ~/backup.sh << 'EOF'
#!/bin/bash
cd ~/vijay-health-care
docker-compose -f docker-compose.prod.yml exec -T db pg_dump -U healthcareapp healthcare_production > backup_$(date +%Y%m%d).sql
# Keep only last 7 days
find . -name "backup_*.sql" -mtime +7 -delete
EOF

chmod +x ~/backup.sh

# Add to crontab (runs daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * ~/backup.sh") | crontab -
```

### Update Application

```bash
# Pull latest code
cd ~/vijay-health-care
git pull

# Rebuild and restart
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# Run migrations if needed
docker-compose -f docker-compose.prod.yml exec backend bundle exec rake db:migrate
```

---

## Monitoring

### Check Disk Space

```bash
df -h
```

### Check Memory Usage

```bash
free -h
```

### Check Docker Resources

```bash
docker stats
```

### Enable CloudWatch Monitoring

In AWS Console:
1. Go to EC2 → Monitoring
2. Enable "Detailed Monitoring"
3. Set up alarms for CPU, Memory, Disk

---

## Next Steps

After deployment:

1. **Setup Domain** (optional)
   - Buy domain from Namecheap, GoDaddy, etc.
   - Point A record to EC2 IP
   - Update environment variables

2. **Enable HTTPS**
   - Use Let's Encrypt (free)
   - Follow SSL setup above

3. **Setup Backups**
   - Enable automated daily backups
   - Store backups in S3

4. **Add Monitoring**
   - CloudWatch alarms
   - Uptime monitoring (UptimeRobot, etc.)

5. **CI/CD** (optional)
   - GitHub Actions
   - Automated deployments

---

## Success Checklist

- [ ] EC2 instance launched
- [ ] Docker installed on EC2
- [ ] Code uploaded to EC2
- [ ] Environment variables configured
- [ ] Docker containers running
- [ ] Database created and migrated
- [ ] Demo data seeded
- [ ] Application accessible via browser
- [ ] All features tested and working
- [ ] Backups configured

---

## Support

**Application running at**: `http://YOUR_EC2_PUBLIC_IP`

**All features working?** YES! ✅
- Admin, Doctor, Nurse, Pharmacist, Lab Tech, Receptionist dashboards
- Vitals with date filtering
- Prescription system
- Inventory management
- All CRUD operations

**Questions?**
- AWS Documentation: https://docs.aws.amazon.com
- Docker Documentation: https://docs.docker.com

**Your Vijay Health Care platform is now live!** 🎉
