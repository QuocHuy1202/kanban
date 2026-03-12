import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { DatabaseService } from '../database/database.service'; // Nhớ import DB

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: 'CHIA_KHOA_BI_MAT_CUA_BAN_DO_NOT_SHARE', // Thực tế nên để trong file .env
      signOptions: { expiresIn: '1d' }, // Token sống được 1 ngày
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, DatabaseService],
})
export class AuthModule {}