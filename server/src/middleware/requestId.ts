import { Request, Response, NextFunction } from 'express';
import { nanoid } from 'nanoid';

export interface RequestWithId extends Request {
  id: string;
}

export const requestIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  (req as RequestWithId).id = nanoid();
  res.setHeader('X-Request-Id', (req as RequestWithId).id);
  next();
};
