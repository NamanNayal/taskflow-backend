import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../config/db.js'; 
import { AppError } from '../utils/AppError.js'; 

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const BCRYPT_COST = 12;

export const registerUser = async ({ email, password, name, org_name }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already in use', 'EMAIL_IN_USE', 409);
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_COST);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, name, password: hashedPassword }
    });

    const org = await tx.organization.create({
      data: { name: org_name }
    });

    await tx.orgMember.create({
      data: {
        user_id: user.id,
        org_id: org.id,
        role: 'ORG_ADMIN'
      }
    });

    return { user, org };
  });


  const { password: _, ...safeUser } = result.user;
  
  return { 
    user: safeUser, 
    organization: result.org 
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid credentials', 'UNAUTHORIZED', 401);
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new AppError('Invalid credentials', 'UNAUTHORIZED', 401);
  }

  const tokens = await generateTokens(user.id);
  
  const memberships = await prisma.orgMember.findMany({
    where: { user_id: user.id },
    select: { 
      org_id: true, 
      role: true, 
      org: { select: { name: true } } 
    }
  });

  return {
    ...tokens,
    user: { id: user.id, email: user.email, name: user.name },
    organizations: memberships
  };
};

export const refreshToken = async (providedToken) => {
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: providedToken }
  });

  if (!storedToken) {
    throw new AppError('Invalid refresh token', 'UNAUTHORIZED', 401);
  }

  if (new Date() > storedToken.expires_at) {
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    throw new AppError('Refresh token expired', 'TOKEN_EXPIRED', 401);
  }

  await prisma.refreshToken.delete({ where: { id: storedToken.id } });
  
  return generateTokens(storedToken.user_id);
};

export const logoutUser = async (token) => {
  await prisma.refreshToken.deleteMany({
    where: { token }
  });
};

const generateTokens = async (userId) => {
  const accessToken = jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '15m' });
  const refreshTokenString = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  
  await prisma.refreshToken.create({
    data: {
      token: refreshTokenString,
      user_id: userId,
      expires_at: expiresAt
    }
  });

  return { access_token: accessToken, refresh_token: refreshTokenString };
};

export const logoutAllDevices = async (userId) => {
  await prisma.refreshToken.deleteMany({
    where: { user_id: userId }
  });
  return { message: 'Logged out from all devices successfully' };
};