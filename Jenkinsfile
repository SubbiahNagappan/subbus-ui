pipeline {
    agent any

    environment {
        AWS_REGION      = 'us-east-1'
        ECR_REPO        = 'subbus-ui-storybook'
        EKS_CLUSTER     = 'subbus-ui-cluster'
        ACCOUNT_ID      = sh(script: "aws sts get-caller-identity --query Account --output text", returnStdout: true).trim()
        IMAGE_URI       = "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}"
        IMAGE_TAG       = "${env.BUILD_NUMBER}-${GIT_COMMIT.take(7)}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install deps') {
            steps {
                sh 'bun install --frozen-lockfile'
            }
        }

        stage('Lint & type-check') {
            steps {
                sh 'bun run lint'
                sh 'bun run type-check'
            }
        }

        stage('Build Storybook') {
            steps {
                sh 'bun run build-storybook'
            }
        }

        stage('Docker build') {
            steps {
                sh "docker build -t ${IMAGE_URI}:${IMAGE_TAG} -t ${IMAGE_URI}:latest ."
            }
        }

        stage('Push to ECR') {
            steps {
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                        docker login --username AWS --password-stdin ${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
                    docker push ${IMAGE_URI}:${IMAGE_TAG}
                    docker push ${IMAGE_URI}:latest
                """
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh """
                    aws eks update-kubeconfig --name ${EKS_CLUSTER} --region ${AWS_REGION}
                    kubectl set image deployment/storybook storybook=${IMAGE_URI}:${IMAGE_TAG} --record
                    kubectl rollout status deployment/storybook --timeout=120s
                """
            }
        }
    }

    post {
        success {
            echo "✅ Deployed ${IMAGE_URI}:${IMAGE_TAG} to EKS cluster ${EKS_CLUSTER}"
        }
        failure {
            echo "❌ Pipeline failed — check the stage logs above."
        }
        always {
            sh 'docker image prune -f || true'
        }
    }
}
