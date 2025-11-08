pipeline {
    agent any
    
    environment {
        DOCKER_REGISTRY = 'index.docker.io/v1/'
        IMAGE_NAME = 'rohanjoshua99/node-bluegreen'
        IMAGE_TAG = "${BUILD_NUMBER}"
        DOCKER_CREDENTIALS = 'dockerhub-credentials'
    }
    
    stages {
        stage('Checkout Source') {
            steps {
                echo '========== Checking out source code =========='
                git branch: 'main', 
                    url: 'https://github.com/yourusername/bluegreen-node.git'
            }
        }
        
        stage('Build Docker Image') {
            steps {
                echo '========== Building Docker image =========='
                script {
                    sh 'docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .'
                    sh 'docker build -t ${IMAGE_NAME}:latest .'
                }
            }
        }
        
        stage('Test Docker Image') {
            steps {
                echo '========== Testing Docker image =========='
                script {
                    sh '''
                        # Run container temporarily for testing
                        docker run -d --name test-${BUILD_ID} -p 9999:3000 ${IMAGE_NAME}:${IMAGE_TAG}
                        sleep 5
                        
                        # Test health endpoint
                        curl -f http://localhost:9999/health || exit 1
                        
                        # Test main endpoint
                        curl http://localhost:9999/ | grep -q "Blue-Green Deployment" || exit 1
                        
                        # Cleanup
                        docker stop test-${BUILD_ID}
                        docker rm test-${BUILD_ID}
                    '''
                }
            }
        }
        
        stage('Push to Docker Hub') {
            steps {
                echo '========== Pushing image to Docker Hub =========='
                script {
                    withCredentials([usernamePassword(
                        credentialsId: env.DOCKER_CREDENTIALS,
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )]) {
                        sh '''
                            echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin
                            docker push ${IMAGE_NAME}:${IMAGE_TAG}
                            docker push ${IMAGE_NAME}:latest
                            docker logout
                        '''
                    }
                }
            }
        }
        
        stage('Deploy Blue-Green') {
            steps {
                echo '========== Starting Blue-Green deployment =========='
                script {
                    sh '''
                        # Pull latest image
                        docker pull ${IMAGE_NAME}:latest
                        
                        # Run deployment script
                        bash scripts/deploy_blue_green.sh ${IMAGE_NAME}:latest
                    '''
                }
            }
        }
        
        stage('Verify Deployment') {
            steps {
                echo '========== Verifying deployment =========='
                script {
                    sh '''
                        # Test multiple times to ensure stability
                        for i in {1..5}; do
                            curl -f http://localhost/health || exit 1
                            sleep 2
                        done
                        
                        echo "✓ All verification tests passed"
                    '''
                }
            }
        }
    }
    
    post {
        success {
            echo '✓ Pipeline completed successfully!'
        }
        failure {
            echo '✗ Pipeline failed!'
            script {
                sh 'docker-compose logs || true'
            }
        }
        always {
            cleanWs()
        }
    }
}
