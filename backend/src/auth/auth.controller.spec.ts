import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  // 1. Tạo dữ liệu giả mà Service sẽ trả về
  const mockLoginResult = {
    success: true,
    message: 'Đăng nhập thành công',
    access_token: 'chuoi_jwt_gia_dinh_123',
  };

  // 2. Làm giả AuthService
  const mockAuthService = {
    // Tạo một hàm login giả định (jest.fn()) và ép nó luôn trả về mockLoginResult
    login: jest.fn().mockResolvedValue(mockLoginResult), 
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService, // Nhét cục service giả vào đây
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  // KỊCH BẢN TEST CỦA CONTROLLER
  it('Nên gọi authService.login() và trả về kết quả chính xác', async () => {
    // Dữ liệu khách hàng (Frontend/Postman) gửi lên
    const body = {
      email: 'test@example.com',
      password: 'password123',
    };

    // Controller thực thi việc nhận Request
    const result = await authController.signIn(body);

    // KỲ VỌNG 1: Controller phải gọi đúng hàm login của AuthService
    expect(authService.login).toHaveBeenCalled();

    // KỲ VỌNG 2: Controller phải truyền đúng email và pass đã bóc từ Body vào hàm login
    expect(authService.login).toHaveBeenCalledWith('test@example.com', 'password123');

    // KỲ VỌNG 3: Controller phải trả về đúng kết quả mà Service đưa cho
    expect(result).toEqual(mockLoginResult);
  });
});