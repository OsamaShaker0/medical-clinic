import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Payload } from '../providers/tokens.provider.js';
import { AuthenticatedRequest } from '../interfaces/request.interface.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): Payload => {
    return context.switchToHttp().getRequest<AuthenticatedRequest>().user;
  },
);
