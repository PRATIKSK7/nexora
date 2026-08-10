import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error('Global Error Handler:', err);

  if (err.code === 'P2002') {
    res.status(409).json({ error: 'Conflict: A record with this unique field already exists.' });
    return;
  }

  if (
    err.name === 'ValidationError' || 
    err.name === 'PrismaClientValidationError' ||
    err.code === 'P2003' || 
    err.message?.includes('Insufficient stock') || 
    err.message?.includes('already')
  ) {
    // Strip Prisma-specific formatting to return a clean message
    const cleanMessage = err.message?.split('\n').pop() || err.message || 'Bad Request: Invalid data provided.';
    res.status(400).json({ error: cleanMessage });
    return;
  }

  if (err.message?.toLowerCase().includes('not found')) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err.status) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: 'Internal Server Error' });
};
