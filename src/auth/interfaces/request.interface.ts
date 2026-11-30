import { Request } from 'express';
import { Payload } from '../providers/tokens.provider.js';

export interface AuthenticatedRequest extends Request {
  user: Payload;
}
