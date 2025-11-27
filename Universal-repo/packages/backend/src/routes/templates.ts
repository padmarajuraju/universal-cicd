import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../db/prisma';
const plugin: FastifyPluginAsync = async (server) => {
  server.get('/', async (req, res) => {
    return prisma.template.findMany({ orderBy: { createdAt: 'desc' }});
  });
  server.get('/:key', async (req, res) => {
    const { key } = req.params as any;
    return prisma.template.findUnique({ where: { key }});
  });
};
export default plugin;
