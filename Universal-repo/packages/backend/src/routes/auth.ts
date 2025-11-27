import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../db/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import fetch from 'node-fetch';

const plugin: FastifyPluginAsync = async (server) => {
  server.post('/register', async (req, res) => {
    const { email, password, name } = req.body as any;
    if (!email || !password) return res.status(400).send({ error: 'email+password required' });
    const existing = await prisma.user.findUnique({ where: { email }});
    if (existing) return res.status(400).send({ error: 'user exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, password: hash, name }});
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    return { token, user: { id: user.id, email: user.email, name: user.name } };
  });

  server.post('/login', async (req, res) => {
    const { email, password } = req.body as any;
    const user = await prisma.user.findUnique({ where: { email }});
    if (!user || !user.password) return res.status(401).send({ error: 'invalid' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).send({ error: 'invalid' });
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    return { token, user: { id: user.id, email: user.email, name: user.name } };
  });

  server.get('/github', async (req, res) => {
    const { code } = req.query as any;
    if (!code) return res.status(400).send({ error: 'missing code' });
    const client_id = process.env.GITHUB_CLIENT_ID!;
    const client_secret = process.env.GITHUB_CLIENT_SECRET!;
    const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id, client_secret, code })
    });
    const tokenJson = await tokenResp.json();
    if (!tokenJson.access_token) return res.status(400).send({ error: 'oauth failed', details: tokenJson });
    const userResp = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}`, Accept: 'application/json' }
    });
    const ghUser = await userResp.json();
    const user = await prisma.user.upsert({
      where: { githubId: String(ghUser.id) },
      update: { name: ghUser.name || ghUser.login },
      create: { githubId: String(ghUser.id), name: ghUser.name || ghUser.login, email: ghUser.email }
    });
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    return { token, user: { id: user.id, name: user.name, email: user.email } };
  });

  server.get('/me', async (req, res) => {
    const auth = (req.headers.authorization || '').replace('Bearer ', '');
    if (!auth) return res.status(401).send({ error: 'unauth' });
    try {
      const payload: any = jwt.verify(auth, process.env.JWT_SECRET || 'secret');
      const user = await prisma.user.findUnique({ where: { id: payload.userId }});
      return { user };
    } catch {
      return res.status(401).send({ error: 'unauth' });
    }
  });
};

export default plugin;
