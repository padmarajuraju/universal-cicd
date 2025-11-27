import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../db/prisma';
import { generateAll } from '../generator';
import jwt from 'jsonwebtoken';

function getUserId(req: any){
  const auth = (req.headers.authorization || '').replace('Bearer ', '');
  if (!auth) return null;
  try { const payload: any = jwt.verify(auth, process.env.JWT_SECRET || 'secret'); return payload.userId; } catch { return null; }
}

const plugin: FastifyPluginAsync = async (server) => {
  server.post('/generate', async (req, res) => {
    const body = req.body as any;
    const artifacts = await generateAll(body);
    const userId = getUserId(req);
    if (userId && body.projectId) {
      await prisma.savedPipeline.create({
        data: { projectId: body.projectId, userId, templateKey: body.templateKey || 'ad-hoc', content: JSON.stringify(artifacts) }
      });
    }
    return { artifacts };
  });
};

export default plugin;
