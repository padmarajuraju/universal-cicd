import Handlebars from 'handlebars';
import fs from 'fs/promises';
import path from 'path';

type Payload = {
  projectName: string;
  language: string;
  buildCmd: string;
  testCmd?: string;
  registry?: string;
  imageName?: string;
  templateKey?: string;
};

async function loadTemplate(filename: string) {
  const p = path.join(__dirname, 'templates', filename);
  return await fs.readFile(p, 'utf8');
}

export async function generateAll(payload: Payload) {
  const ctx = { ...payload, registryPrefix: payload.registry ? `${payload.registry}/` : '' };
  const outputs: any[] = [];

  const jenkinsTpl = await loadTemplate('jenkins.hbs');
  outputs.push({ platform:'jenkins', filename:'Jenkinsfile', content: Handlebars.compile(jenkinsTpl)(ctx) });

  const ghaTpl = await loadTemplate('github_actions.hbs');
  outputs.push({ platform:'github_actions', filename:'.github/workflows/ci.yml', content: Handlebars.compile(ghaTpl)(ctx) });

  const gitlabTpl = await loadTemplate('gitlab.hbs');
  outputs.push({ platform:'gitlab', filename:'.gitlab-ci.yml', content: Handlebars.compile(gitlabTpl)(ctx) });

  const argoTpl = await loadTemplate('argo.hbs');
  outputs.push({ platform:'argo', filename:'k8s/deployment.yaml', content: Handlebars.compile(argoTpl)(ctx) });

  return outputs;
}
