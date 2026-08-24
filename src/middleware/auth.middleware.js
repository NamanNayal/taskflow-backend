import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js'; 
import { AppError } from '../utils/AppError.js'; 

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid token', 'UNAUTHORIZED', 401);
    }

    const token = authHeader.split(' ')[1];
    
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new AppError('Token expired or invalid', 'UNAUTHORIZED', 401);
    }
    const orgId = req.headers['x-org-id'];
    if (!orgId) {
      throw new AppError('Missing x-org-id header', 'BAD_REQUEST', 400);
    }

    const membership = await prisma.orgMember.findUnique({
      where: {
        user_id_org_id: {
          user_id: decoded.sub,
          org_id: orgId
        }
      },
      include: { user: true }
    });

    if (!membership) {
      throw new AppError('Access denied to this organization', 'FORBIDDEN', 403);
    }


    req.user = membership.user;
    req.org_id = membership.org_id;
    req.org_role = membership.role;

    next();
  } catch (error) {
    next(error); 
  }
};

export const requireRole = (requiredRole) => {
  return (req, res, next) => {
    try {
      if (req.org_role !== requiredRole) {
        throw new AppError(
          `Requires ${requiredRole} privileges`, 
          'FORBIDDEN', 
          403, 
          { current_role: req.org_role }
        );
      }
      next(); 
    } catch (error) {
      next(error); 
    }
  };
};