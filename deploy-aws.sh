#!/bin/bash

# Healthcare Platform - AWS Deployment Script
# This script helps deploy the application to AWS

set -e

echo "========================================="
echo "Healthcare Platform - AWS Deployment"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}ERROR: AWS CLI is not installed${NC}"
    echo "Please install AWS CLI: https://aws.amazon.com/cli/"
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}ERROR: Docker is not installed${NC}"
    echo "Please install Docker: https://www.docker.com/get-started"
    exit 1
fi

# Configuration
echo -e "${YELLOW}Configuration:${NC}"
read -p "Enter AWS Region (default: us-east-1): " AWS_REGION
AWS_REGION=${AWS_REGION:-us-east-1}

read -p "Enter AWS Account ID: " AWS_ACCOUNT_ID
if [ -z "$AWS_ACCOUNT_ID" ]; then
    echo -e "${RED}ERROR: AWS Account ID is required${NC}"
    exit 1
fi

read -p "Enter ECR Repository Name (default: healthcare-platform): " REPO_NAME
REPO_NAME=${REPO_NAME:-healthcare-platform}

echo ""
echo -e "${GREEN}Using configuration:${NC}"
echo "  AWS Region: $AWS_REGION"
echo "  AWS Account ID: $AWS_ACCOUNT_ID"
echo "  Repository Name: $REPO_NAME"
echo ""

# Confirm before proceeding
read -p "Do you want to continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 0
fi

# Step 1: Create ECR Repositories
echo ""
echo -e "${YELLOW}Step 1: Creating ECR Repositories...${NC}"

aws ecr create-repository \
    --repository-name ${REPO_NAME}/backend \
    --region ${AWS_REGION} \
    --image-scanning-configuration scanOnPush=true \
    2>/dev/null || echo "Backend repository already exists"

aws ecr create-repository \
    --repository-name ${REPO_NAME}/frontend \
    --region ${AWS_REGION} \
    --image-scanning-configuration scanOnPush=true \
    2>/dev/null || echo "Frontend repository already exists"

echo -e "${GREEN}✓ ECR Repositories ready${NC}"

# Step 2: Login to ECR
echo ""
echo -e "${YELLOW}Step 2: Logging in to ECR...${NC}"

aws ecr get-login-password --region ${AWS_REGION} | \
    docker login --username AWS --password-stdin \
    ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com

echo -e "${GREEN}✓ Logged in to ECR${NC}"

# Step 3: Build Docker images
echo ""
echo -e "${YELLOW}Step 3: Building Docker images...${NC}"

echo "Building backend image..."
docker build -t ${REPO_NAME}/backend:latest \
    -f backend/Dockerfile.prod ./backend

echo "Building frontend image..."
docker build -t ${REPO_NAME}/frontend:latest \
    -f frontend/Dockerfile.prod ./frontend

echo -e "${GREEN}✓ Docker images built${NC}"

# Step 4: Tag images
echo ""
echo -e "${YELLOW}Step 4: Tagging images...${NC}"

docker tag ${REPO_NAME}/backend:latest \
    ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/backend:latest

docker tag ${REPO_NAME}/frontend:latest \
    ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/frontend:latest

echo -e "${GREEN}✓ Images tagged${NC}"

# Step 5: Push to ECR
echo ""
echo -e "${YELLOW}Step 5: Pushing images to ECR...${NC}"

echo "Pushing backend image..."
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/backend:latest

echo "Pushing frontend image..."
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/frontend:latest

echo -e "${GREEN}✓ Images pushed to ECR${NC}"

# Step 6: Display next steps
echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}Deployment to ECR Complete!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""
echo "1. Set up RDS PostgreSQL database:"
echo "   aws rds create-db-instance \\"
echo "     --db-instance-identifier healthcare-platform-db \\"
echo "     --db-instance-class db.t3.micro \\"
echo "     --engine postgres \\"
echo "     --master-username healthcareapp \\"
echo "     --master-user-password YOUR_PASSWORD \\"
echo "     --allocated-storage 20"
echo ""
echo "2. Create ECS cluster:"
echo "   aws ecs create-cluster --cluster-name healthcare-platform-cluster"
echo ""
echo "3. Create task definition using the JSON file"
echo "   aws ecs register-task-definition --cli-input-json file://ecs-task-definition.json"
echo ""
echo "4. Create ECS service"
echo "   See AWS_DEPLOYMENT.md for detailed instructions"
echo ""
echo "Your images are now in ECR:"
echo "  Backend: ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/backend:latest"
echo "  Frontend: ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}/frontend:latest"
echo ""
echo "For complete deployment guide, see: AWS_DEPLOYMENT.md"
