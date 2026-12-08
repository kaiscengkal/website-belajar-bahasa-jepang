import { Request, Response, NextFunction } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles, userRoles } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profile?: typeof profiles.$inferSelect;
  roles?: string[];
}

const INITIAL_ADMIN_EMAILS = new Set(
  [
    'arinnatoko@gmail.com',
    ...(process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : []),
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

export async function getOrCreateProfile(decoded: DecodedIdToken) {
  const email = (decoded.email || `${decoded.uid}@user.local`).toLowerCase();
  const fullName = decoded.name || email.split('@')[0] || 'Pembelajar';
  const avatarUrl = decoded.picture || null;

  try {
    const [profile] = await db
      .insert(profiles)
      .values({
        uid: decoded.uid,
        email,
        fullName,
        avatarUrl,
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: {
          email,
          avatarUrl,
          updatedAt: new Date(),
        },
      })
      .returning();

    // Ensure student role exists
    await db
      .insert(userRoles)
      .values({ userId: profile.id, role: 'student' })
      .onConflictDoNothing();

    // Grant admin role automatically to designated initial owner email(s)
    if (INITIAL_ADMIN_EMAILS.has(email)) {
      await db
        .insert(userRoles)
        .values({ userId: profile.id, role: 'admin' })
        .onConflictDoNothing();
    }

    const roleRows = await db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, profile.id));

    return {
      profile,
      roles: roleRows.map((r) => r.role),
    };
  } catch (error) {
    console.error('Failed to sync profile:', error);
    throw new Error('Gagal menyinkronkan profil pengguna.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk kembali.' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const { profile, roles } = await getOrCreateProfile(decodedToken);
    req.profile = profile;
    req.roles = roles;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Token autentikasi tidak valid atau kedaluwarsa.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const { profile, roles } = await getOrCreateProfile(decodedToken);
    req.profile = profile;
    req.roles = roles;
  } catch {
    // Proceed anonymously if optional token is invalid
  }
  next();
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.roles || !req.roles.includes('admin')) {
    return res.status(403).json({ error: 'Akses ditolak. Diperlukan hak akses Admin.' });
  }
  next();
};
