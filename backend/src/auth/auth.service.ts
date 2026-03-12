import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, pass: string) {
    // 1. Tìm User trong Database bằng Email
    const result = await this.db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // 2. Nếu không có User hoặc Mật khẩu sai -> Quăng lỗi 401
    // (Lưu ý: Trong mock data ở trên, mật khẩu là 'hashed_password_1'. 
    // Trong thực tế, lúc tạo user bạn phải dùng bcrypt.hash() để lưu vào DB)
    if (!user) {
      throw new UnauthorizedException('Email không tồn tại!');
    }

    // So sánh mật khẩu (Giả sử bạn đã hash pass trong DB chuẩn chỉ)
    // const isMatch = await bcrypt.compare(pass, user.password_hash);
    
    // Tạm thời để test mock data, ta so sánh chuỗi cứng:
    const isMatch = (pass === user.password_hash); 

    if (!isMatch) {
      throw new UnauthorizedException('Mật khẩu không chính xác!');
    }

    // 3. Nếu đúng, gom thông tin (Payload) để nhét vào Token
    const payload = { sub: user.id, email: user.email, name: user.full_name };

    // 4. Ký và Trả về Access Token
    return {
      success: true,
      message: 'Đăng nhập thành công',
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}