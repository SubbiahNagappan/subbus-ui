#!/usr/bin/env bash
set -e

# Required:
#   AWS_REGION   e.g. us-east-1
#   AWS_ACCOUNT_ID   your 12-digit account ID (aws sts get-caller-identity)
: "${AWS_REGION:?Set AWS_REGION, e.g. export AWS_REGION=us-east-1}"

REPO_NAME="subbus-ui-storybook"

echo "📦 Creating ECR repository: $REPO_NAME"
aws ecr create-repository \
  --repository-name "$REPO_NAME" \
  --region "$AWS_REGION" \
  --image-scanning-configuration scanOnPush=true \
  || echo "   (repo may already exist — continuing)"

ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "✅ ECR repo URI: $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO_NAME"
echo "   Save this — you'll use it as IMAGE_REGISTRY."
