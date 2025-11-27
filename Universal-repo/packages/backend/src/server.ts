import Fastify from 'fastify';
import cors from '@fastify/cors';
import authRoutes from './routes/auth';
import templatesRoutes from './routes/templates';
import projectsRoutes from './routes/projects';
import generateRoute from './routes/generate';

export async function startServer() {
  const server = Fastify({ logger: true });
  await server.register(cors, { origin: true });
  await server.register(authRoutes, { prefix: '/api/auth' });
  await server.register(templatesRoutes, { prefix: '/api/templates' });
  await server.register(projectsRoutes, { prefix: '/api/projects' });
  await server.register(generateRoute, { prefix: '/api' });
  const port = +process.env.PORT || 4000;
  await server.listen({ port, host: '0.0.0.0' });
  server.log.info(`Server running at ${port}`);
}
