import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { DatabaseService } from '../database/database.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let authService: AuthService;
  let dbService: DatabaseService;

  // Khởi tạo môi trường giả lập trước mỗi lần test
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        // 1. Làm giả DatabaseService
        {
          provide: DatabaseService,
          useValue: {
            query: jest.fn(), // Tạo một hàm rỗng để theo dõi
          },
        },
        // 2. Làm giả JwtService
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('fake_jwt_token_123'),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    dbService = module.get<DatabaseService>(DatabaseService);
  });

  // KỊCH BẢN 1: Đăng nhập thành công
  it('Nên trả về access_token nếu email và password đúng', async () => {
    // Ép Database giả lập trả về 1 user hợp lệ
    jest.spyOn(dbService, 'query').mockResolvedValueOnce({
      rows: [
        {
          id: '1111',
          email: 'huy.frontend@example.com',
          password_hash: '123456', // Giả sử pass đúng là 123456
          full_name: 'Quốc Huy',
        },
      ],
    } as any);

    // Gọi hàm login
    const result = await authService.login('huy.frontend@example.com', '123456');

    // Kỳ vọng kết quả
    expect(result.success).toBe(true);
    expect(result.access_token).toBe('fake_jwt_token_123');
  });

  // KỊCH BẢN 2: Sai thông tin đăng nhập
  it('Nên ném lỗi UnauthorizedException nếu không tìm thấy User', async () => {
    // Ép Database giả lập trả về mảng rỗng (không tìm thấy ai)
    jest.spyOn(dbService, 'query').mockResolvedValueOnce({ rows: [] } as any);

    // Ký vọng hàm login sẽ văng ra lỗi
    await expect(authService.login('wrong@example.com', 'pass')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});