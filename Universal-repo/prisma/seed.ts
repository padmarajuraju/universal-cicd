import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main(){
  const templates = [
    {
      key: 'github_actions_minimal',
      name: 'GitHub Actions - Minimal',
      platform: 'github_actions',
      description: 'Minimal workflow: build, test, docker build & push',
      content: `name: CI
on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build
        run: |
          {{buildCmd}}
      {{#if testCmd}}
      - name: Test
        run: |
          {{testCmd}}
      {{/if}}
      - name: Build and push
        run: |
          docker build -t {{registryPrefix}}{{imageName}} .
          docker push {{registryPrefix}}{{imageName}}`
    },
    // same other templates: jenkins_declarative, gitlab_basic, argo_k8s_plain (use previous contents)
  ];

  for (const t of templates){
    await prisma.template.upsert({
      where: { key: t.key },
      update: { content: t.content, description: t.description, name: t.name },
      create: t
    });
  }
  console.log('Seeded templates');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
