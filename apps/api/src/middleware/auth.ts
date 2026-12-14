import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
export type AuthRequest = Request & { user?: { id:string; tenantId:string; role:string } };
export function authenticate(req:AuthRequest,res:Response,next:NextFunction){
  const header=req.headers.authorization;
  if(!header?.startsWith('Bearer ')) return res.status(401).json({error:{code:'UNAUTHENTICATED',message:'Bearer token required'}});
  try { req.user=jwt.verify(header.slice(7),process.env.JWT_SECRET || 'local-dev-only-change-me') as AuthRequest['user']; next(); }
  catch { return res.status(401).json({error:{code:'INVALID_TOKEN',message:'Token is invalid or expired'}}); }
}
export function requireRole(...roles:string[]){return (req:AuthRequest,res:Response,next:NextFunction)=>{if(!req.user || !roles.includes(req.user.role)) return res.status(403).json({error:{code:'FORBIDDEN',message:'Insufficient permissions'}}); next();};}
