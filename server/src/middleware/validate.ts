import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError, ZodObject } from 'zod';
import { ValidationError } from '../utils/errors';

export const validate = (schema: ZodSchema) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      // Check if schema expects nested structure (has 'body', 'query', or 'params' keys)
      const schemaShape = schema instanceof ZodObject ? schema.shape : null;
      const hasBodyKey = schemaShape && 'body' in schemaShape;
      const hasQueryKey = schemaShape && 'query' in schemaShape;
      const hasParamsKey = schemaShape && 'params' in schemaShape;
      const hasNestedStructure = hasBodyKey || hasQueryKey || hasParamsKey;
      
      let parsed;
      if (hasNestedStructure) {
        // Schema expects { body?: {...}, params?: {...}, query?: {...} }
        const toValidate: Record<string, unknown> = {};
        if (hasBodyKey) toValidate.body = req.body;
        if (hasQueryKey) toValidate.query = req.query;
        if (hasParamsKey) toValidate.params = req.params;
        
        parsed = await schema.parseAsync(toValidate);
        
        if (parsed.body) req.body = parsed.body;
        if (parsed.query) req.query = parsed.query;
        if (parsed.params) req.params = parsed.params;
      } else {
        // Schema expects flat structure - validate body directly
        parsed = await schema.parseAsync(req.body);
        req.body = parsed;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        }));
        next(new ValidationError('Validation failed', details));
      } else {
        next(error);
      }
    }
  };
};
