# Healthcare Platform - AWS Deployment Guide

This guide covers deploying the Healthcare Platform to AWS using various deployment strategies.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Deployment Options](#deployment-options)
3. [Option 1: AWS ECS with Fargate (Recommended)](#option-1-aws-ecs-with-fargate-recommended)
4. [Option 2: AWS EC2 with Docker](#option-2-aws-ec2-with-docker)
5. [Option 3: AWS Elastic Beanstalk](#option-3-aws-elastic-beanstalk)
6. [Database Setup](#database-setup)
7. [Environment Variables](#environment-variables)
8. [Post-Deployment](#post-deployment)

## Prerequisites

Before deploying to AWS, ensure you have:

- AWS Account with appropriate permissions
- AWS CLI installed and configured (`aws configure`)
- Docker installed locally
- AWS ECR access for container registry
- Domain name (optional, but recommended)

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /

# Configure AWS CLI
aws configure
# Enter: AWS Access Key ID
# Enter: AWS Secret Access Key
# Enter: Default region (e.g., us-east-1)
# Enter: Default output format (json)
```

## Deployment Options

### Comparison

| Option | Complexity | Cost | Scalability | Maintenance |
|--------|-----------|------|-------------|-------------|
| **ECS Fargate** | Medium | $$ | Excellent | Low |
| **EC2 + Docker** | Low | $ | Good | Medium |
| **Elastic Beanstalk** | Low | $$ | Good | Low |

## Option 1: AWS ECS with Fargate (Recommended)

ECS with Fargate provides serverless container orchestration with automatic scaling.

### Step 1: Create ECR Repositories

```bash
# Create repository for backend
aws ecr create-repository \
    --repository-name healthcare-platform/backend \
    --region us-east-1

# Create repository for frontend
aws ecr create-repository \
    --repository-name healthcare-platform/frontend \
    --region us-east-1

# Get login credentials
aws ecr get-login-password --region us-east-1 | \
    docker login --username AWS --password-stdin \
    <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
```

### Step 2: Build and Push Docker Images

```bash
# Build production images
docker build -t healthcare-backend:latest -f backend/Dockerfile.prod ./backend
docker build -t healthcare-frontend:latest -f frontend/Dockerfile.prod ./frontend

# Tag images
docker tag healthcare-backend:latest \
    <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/backend:latest

docker tag healthcare-frontend:latest \
    <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/frontend:latest

# Push to ECR
docker push <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/backend:latest
docker push <YOUR_AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/frontend:latest
```

### Step 3: Create RDS Database

```bash
# Create RDS PostgreSQL instance
aws rds create-db-instance \
    --db-instance-identifier healthcare-platform-db \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --master-username healthcareapp \
    --master-user-password <YOUR_SECURE_PASSWORD> \
    --allocated-storage 20 \
    --vpc-security-group-ids <YOUR_SECURITY_GROUP_ID> \
    --availability-zone us-east-1a \
    --backup-retention-period 7 \
    --port 5432
```

### Step 4: Create ECS Cluster

```bash
# Create ECS cluster
aws ecs create-cluster \
    --cluster-name healthcare-platform-cluster \
    --region us-east-1
```

### Step 5: Create Task Definitions

Create a file `ecs-task-definition.json`:

```json
{
  "family": "healthcare-platform",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::<ACCOUNT_ID>:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/backend:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "RAILS_ENV",
          "value": "production"
        },
        {
          "name": "DATABASE_URL",
          "value": "postgresql://username:password@rds-endpoint:5432/healthcare_production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/healthcare-platform",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "backend"
        }
      }
    },
    {
      "name": "frontend",
      "image": "<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/healthcare-platform/frontend:latest",
      "portMappings": [
        {
          "containerPort": 80,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "VITE_API_URL",
          "value": "https://api.yourdomain.com"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/healthcare-platform",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "frontend"
        }
      }
    }
  ]
}
```

Register the task definition:

```bash
aws ecs register-task-definition \
    --cli-input-json file://ecs-task-definition.json
```

### Step 6: Create Application Load Balancer

```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
    --name healthcare-platform-alb \
    --subnets <SUBNET_ID_1> <SUBNET_ID_2> \
    --security-groups <SECURITY_GROUP_ID> \
    --scheme internet-facing \
    --type application

# Create target groups
aws elbv2 create-target-group \
    --name healthcare-backend-tg \
    --protocol HTTP \
    --port 3000 \
    --vpc-id <VPC_ID> \
    --target-type ip

aws elbv2 create-target-group \
    --name healthcare-frontend-tg \
    --protocol HTTP \
    --port 80 \
    --vpc-id <VPC_ID> \
    --target-type ip
```

### Step 7: Create ECS Service

```bash
aws ecs create-service \
    --cluster healthcare-platform-cluster \
    --service-name healthcare-platform-service \
    --task-definition healthcare-platform \
    --desired-count 2 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_IDS>],securityGroups=[<SECURITY_GROUP_ID>],assignPublicIp=ENABLED}" \
    --load-balancers "targetGroupArn=<TARGET_GROUP_ARN>,containerName=frontend,containerPort=80"
```

## Option 2: AWS EC2 with Docker

Simpler deployment using a single EC2 instance with Docker Compose.

### Step 1: Launch EC2 Instance

```bash
# Launch Ubuntu EC2 instance (t3.medium or larger recommended)
aws ec2 run-instances \
    --image-id ami-0c55b159cbfafe1f0 \
    --instance-type t3.medium \
    --key-name <YOUR_KEY_PAIR> \
    --security-group-ids <SECURITY_GROUP_ID> \
    --subnet-id <SUBNET_ID> \
    --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=healthcare-platform}]'
```

### Step 2: SSH into EC2 and Install Docker

```bash
# SSH into instance
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>

# Install Docker
sudo apt-get update
sudo apt-get install -y docker.io docker-compose
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Step 3: Clone Repository and Deploy

```bash
# Clone repository
git clone https://github.com/your-org/healthcare-platform.git
cd healthcare-platform

# Create production environment file
cat > .env.production << EOF
RAILS_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/healthcare_production
SECRET_KEY_BASE=$(openssl rand -hex 64)
RAILS_MASTER_KEY=<YOUR_MASTER_KEY>
VITE_API_URL=http://<EC2_PUBLIC_IP>:3000
VITE_GRAPHQL_ENDPOINT=http://<EC2_PUBLIC_IP>:3000/graphql
EOF

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Setup database
docker-compose exec backend bundle exec rake db:create db:migrate db:seed
```

### Step 4: Configure Nginx Reverse Proxy

```bash
sudo apt-get install -y nginx

# Create Nginx configuration
sudo cat > /etc/nginx/sites-available/healthcare-platform << 'EOF'
server {
    listen 80;
    server_name <YOUR_DOMAIN_OR_IP>;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # GraphQL
    location /graphql {
        proxy_pass http://localhost:3000/graphql;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/healthcare-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Option 3: AWS Elastic Beanstalk

Simplest deployment with automatic scaling and load balancing.

### Step 1: Install EB CLI

```bash
pip install awsebcli
```

### Step 2: Initialize Elastic Beanstalk

```bash
cd healthcare-platform

# Initialize EB
eb init -p docker healthcare-platform --region us-east-1

# Create environment
eb create healthcare-platform-prod \
    --instance-type t3.medium \
    --envvars RAILS_ENV=production,DATABASE_URL=<RDS_URL>
```

### Step 3: Deploy

```bash
# Deploy application
eb deploy

# Open in browser
eb open
```

## Database Setup

### PostgreSQL on RDS (Recommended for Production)

1. **Create RDS Instance**:
   - Engine: PostgreSQL 15
   - Instance class: db.t3.micro (for testing) or db.t3.small (production)
   - Storage: 20 GB (with auto-scaling)
   - Enable automated backups
   - Enable encryption

2. **Update Backend Configuration**:
   ```ruby
   # config/database.yml
   production:
     adapter: postgresql
     encoding: unicode
     pool: 5
     url: <%= ENV['DATABASE_URL'] %>
   ```

3. **Run Migrations**:
   ```bash
   docker-compose exec backend bundle exec rake db:migrate RAILS_ENV=production
   ```

## Environment Variables

### Backend (.env.production)

```env
RAILS_ENV=production
SECRET_KEY_BASE=<generate with: openssl rand -hex 64>
DATABASE_URL=postgresql://username:password@rds-endpoint:5432/healthcare_production
RAILS_MASTER_KEY=<your master key>
RAILS_LOG_TO_STDOUT=true
RAILS_SERVE_STATIC_FILES=true
```

### Frontend (.env.production)

```env
VITE_API_URL=https://api.yourdomain.com
VITE_GRAPHQL_ENDPOINT=https://api.yourdomain.com/graphql
```

## Security Checklist

- [ ] Use HTTPS (setup SSL/TLS certificates)
- [ ] Configure security groups to limit access
- [ ] Use AWS Secrets Manager for sensitive data
- [ ] Enable CloudWatch logging
- [ ] Setup WAF (Web Application Firewall)
- [ ] Enable VPC for network isolation
- [ ] Use IAM roles with least privilege
- [ ] Enable automated backups
- [ ] Setup monitoring and alerts

## SSL/TLS Setup

### Using AWS Certificate Manager

```bash
# Request certificate
aws acm request-certificate \
    --domain-name yourdomain.com \
    --validation-method DNS \
    --subject-alternative-names www.yourdomain.com

# Add certificate to load balancer
aws elbv2 add-listener \
    --load-balancer-arn <ALB_ARN> \
    --protocol HTTPS \
    --port 443 \
    --certificates CertificateArn=<CERTIFICATE_ARN> \
    --default-actions Type=forward,TargetGroupArn=<TARGET_GROUP_ARN>
```

## Post-Deployment

### 1. Run Database Migrations

```bash
# For ECS
aws ecs run-task \
    --cluster healthcare-platform-cluster \
    --task-definition healthcare-platform \
    --overrides '{"containerOverrides":[{"name":"backend","command":["bundle","exec","rake","db:migrate"]}]}'

# For EC2
docker-compose exec backend bundle exec rake db:migrate
```

### 2. Create Admin User

```bash
docker-compose exec backend bundle exec rails console
# In console:
User.create!(
  email: 'admin@healthcare.com',
  password: 'secure_password',
  role: 'admin',
  first_name: 'Admin',
  last_name: 'User'
)
```

### 3. Setup Monitoring

- Enable CloudWatch for logs and metrics
- Setup alarms for CPU, memory, and error rates
- Configure SNS for alerts

### 4. Configure Auto-Scaling

```bash
# For ECS
aws application-autoscaling register-scalable-target \
    --service-namespace ecs \
    --resource-id service/healthcare-platform-cluster/healthcare-platform-service \
    --scalable-dimension ecs:service:DesiredCount \
    --min-capacity 2 \
    --max-capacity 10
```

## Costs Estimation

### ECS Fargate (Recommended)
- 2 tasks (1 vCPU, 2GB RAM): ~$60/month
- ALB: ~$20/month
- RDS db.t3.micro: ~$15/month
- Data transfer: ~$10/month
**Total: ~$105/month**

### EC2 + Docker
- t3.medium instance: ~$30/month
- RDS db.t3.micro: ~$15/month
- Data transfer: ~$10/month
**Total: ~$55/month**

## Troubleshooting

### Check Logs

```bash
# ECS logs
aws logs tail /ecs/healthcare-platform --follow

# EC2 logs
docker-compose logs -f
```

### Common Issues

1. **Database Connection Failed**
   - Check security group allows traffic from ECS/EC2
   - Verify DATABASE_URL is correct
   - Check RDS is in same VPC

2. **Container Won't Start**
   - Check CloudWatch logs
   - Verify environment variables
   - Check container health

3. **502 Bad Gateway**
   - Backend not running or unhealthy
   - Check target group health
   - Verify security group rules

## Support

For deployment issues:
1. Check AWS CloudWatch logs
2. Review container health checks
3. Verify security group configurations
4. Check the main README.md for application details
