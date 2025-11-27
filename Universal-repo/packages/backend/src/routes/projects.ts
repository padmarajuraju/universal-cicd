import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../db/prisma';
import jwt from 'jsonwebtoken';

function getUserIdFromReq(req: any){
  const auth = (req.headers.authorization || '').replace('Bearer ', '');
  if (!auth) return null;
  try { const payload: any = jwt.verify(auth, process.env.JWT_SECRET || 'secret'); return payload.userId; } catch { return null; }
}

const plugin: FastifyPluginAsync = async (server) => {
  server.get('/', async (req, res) => {
    const userId = getUserIdFromReq(req);
    if (!userId) return res.status(401).send({ error: 'unauth' });
    return prisma.project.findMany({ where: { userId }});
  });

  server.post('/', async (req, res) => {
    const userId = getUserIdFromReq(req);
    if (!userId) return res.status(401).send({ error: 'unauth' });
    const { name, metadata } = req.body as any;
    const project = await prisma.project.create({ data: { name, metadata: metadata || {}, userId }});
    return project;
  });
};

export default plugin;
