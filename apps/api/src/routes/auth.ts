import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const secret = () => process.env.JWT_SECRET || 'local-dev-only-change-me';
const tokenFor = (user: { id: string; tenantId: string; role: string }) => jwt.sign(
  { id: user.id, tenantId: user.tenantId, role: user.role }, secret(), { expiresIn: '7d' }
);
const safeUser = (user: any) => ({ id: user.id, name: user.name, email: user.email, role: user.role, tenant: { id: user.tenant.id, name: user.tenant.name, slug: user.tenant.slug } });

router.post('/register', async (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(160).transform(v => v.toLowerCase()),
    password: z.string().min(8).max(72),
    organization: z.string().trim().min(2).max(100)
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Please check your details.' } });
  const { name, email, password, organization } = parsed.data;
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists. Please sign in.' } });
    const slug = `${organization.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 35) || 'workspace'}-${Math.random().toString(36).slice(2, 7)}`;
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await prisma.$transaction(async tx => {
      const tenant = await tx.tenant.create({ data: { name: organization, slug } });
      const user = await tx.user.create({ data: { tenantId: tenant.id, name, email, passwordHash, role: 'OWNER' }, include: { tenant: true } });
      await tx.auditLog.create({ data: { tenantId: tenant.id, actorId: user.id, action: 'ACCOUNT_REGISTERED', resource: 'USER' } });
      return user;
    });
    return res.status(201).json({ data: { token: tokenFor(result), user: safeUser(result) } });
  } catch (error: any) {
    if (error?.code === 'P2002') return res.status(409).json({ error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists.' } });
    return res.status(500).json({ error: { code: 'REGISTER_FAILED', message: 'Could not create your account. Please try again.' } });
  }
});

router.post('/login', async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email().transform(v => v.toLowerCase()), password: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter a valid email and password.' } });
  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, include: { tenant: true } });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' } });
    return res.json({ data: { token: tokenFor(user), user: safeUser(user) } });
  } catch {
    return res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Service is temporarily unavailable. Please try again.' } });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res) => {
  const user = await prisma.user.findFirst({ where: { id: req.user!.id, tenantId: req.user!.tenantId }, include: { tenant: true } });
  if (!user) return res.status(401).json({ error: { code: 'USER_NOT_FOUND', message: 'Please sign in again.' } });
  return res.json({ data: { user: safeUser(user) } });
});

export default router;
