pipeline {
    agent any

    environment {
        AWS_REGION  = 'us-east-1'
        ECR_REPO    = 'subbus-ui-storybook'
        EKS_CLUSTER = 'subbus-ui-cluster'
        PATH        = "/usr/local/bin:${env.PATH}" // Ensures Bun, AWS CLI, and kubectl are found
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Init Environment') {
            steps {
                script {
                    // Safe execution for dynamic environment variables
                    env.ACCOUNT_ID = sh(script: 'aws sts get-caller-identity --query Account --output text', returnStdout: true).trim()
                    env.SHORT_COMMIT = env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'latest'
                    env.IMAGE_URI   = "${env.ACCOUNT_ID}.dkr.ecr.${env.AWS_REGION}.amazonaws.com/${env.ECR_REPO}"
                    env.IMAGE_TAG   = "${env.BUILD_NUMBER}-${env.SHORT_COMMIT}"
                }
            }
        }

        stage('Install deps') {
            steps {
                sh '''
                    export PATH=/usr/local/bin:$PATH
                    bun install --frozen-lockfile
                '''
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
                sh "docker build -t ${env.IMAGE_URI}:${env.IMAGE_TAG} -t ${env.IMAGE_URI}:latest ."
            }
        }

        stage('Push to ECR') {
            steps {
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                        docker login --username AWS --password-stdin ${env.ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
                    docker push ${env.IMAGE_URI}:${env.IMAGE_TAG}
                    docker push ${env.IMAGE_URI}:latest
                """
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh """
                    aws eks update-kubeconfig --name ${EKS_CLUSTER} --region ${AWS_REGION}
                    kubectl apply -f k8s/deployment.yaml
                    kubectl set image deployment/storybook storybook=${env.IMAGE_URI}:${env.IMAGE_TAG}
                    kubectl rollout status deployment/storybook --timeout=120s
                """
            }
        }
    }

    post {
        success {
            echo "✅ Deployed ${env.IMAGE_URI}:${env.IMAGE_TAG} to EKS cluster ${EKS_CLUSTER}"
        }
        failure {
            echo "❌ Pipeline failed — check the stage logs above."
        }
        always {
            sh 'docker image prune -f || true'
        }
    }
}