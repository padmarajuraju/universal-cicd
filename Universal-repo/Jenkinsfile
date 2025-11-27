pipeline {
  agent any
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Backend Build') {
      steps { sh 'cd packages/backend && pnpm install --no-frozen-lockfile && pnpm build' }
    }
    stage('Frontend Build') {
      steps { sh 'cd packages/frontend && pnpm install --no-frozen-lockfile && pnpm build' }
    }
    stage('Deploy') {
      steps { sh 'docker compose up -d --build' }
    }
  }
}
