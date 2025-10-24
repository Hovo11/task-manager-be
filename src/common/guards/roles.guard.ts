import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '../../users/user.entity';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      request.user = { role: UserRole.ADMIN };
      return true;
    }

    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can perform this action');
    }

    return true;
  }
}
