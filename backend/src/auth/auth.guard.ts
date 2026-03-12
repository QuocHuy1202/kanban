import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // 1. Rút token từ header (Authorization: Bearer <token>)
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Bạn chưa đăng nhập!');
    }
    
    try {
      // 2. Giải mã token xem có hợp lệ/hết hạn chưa
      const payload = await this.jwtService.verifyAsync(token, {
        secret: 'CHIA_KHOA_BI_MAT_CUA_BAN_DO_NOT_SHARE'
      });
      // 3. Gắn thông tin user vừa giải mã được vào request để các API sau dùng
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn!');
    }
    return true; // Cho phép đi tiếp vào Controller
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}