import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Menu, Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();

  // 1. Khởi tạo State lưu trữ dữ liệu form
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState(''); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // State quản lý UI
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 2. Hàm xử lý khi bấm nút Register
  const handleSubmit = async (e) => {
    e.preventDefault(); // Ngăn form tự động reload trang
    setError('');

    // ĐÃ SỬA: Thêm !username vào điều kiện kiểm tra dữ liệu rỗng
    if (!fullName || !username || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields!');
      return;
    }

    // Kiểm tra mật khẩu khớp nhau
    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    setIsLoading(true);

    try {
      // Gọi API Đăng ký
      const response = await fetch('http://localhost:5000/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: fullName,
          username: username,
          email: email,
          password: password,
          // Gắn link avatar mặc định (ảnh đã lưu trong thư mục public)
          avatar: '/default-avatar.png' 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Registration successful! Redirecting to login...');
        navigate('/login'); // Chuyển hướng sang trang đăng nhập
      } else {
        setError(data.message || 'Registration failed!');
      }
    } catch (err) {
      setError('Cannot connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans text-slate-800">
      
      {/* 1. CỘT TRÁI: HÌNH ẢNH MINH HỌA */}
      <div className="hidden md:flex flex-1 bg-white justify-center items-center relative overflow-hidden">
        <div className="absolute top-0 left-16 w-[260px] h-[75vh] bg-[#A5B4FC] rounded-b-[120px] shadow-lg z-0"></div>
        <div className="relative w-[500px] h-[500px] flex justify-center items-center transform scale-90 lg:scale-100 z-10 perspective-1000">
          <div className="relative z-10 transform translate-y-8">
            <div className="w-[340px] h-[220px] bg-[#8A98E8] rounded-[20px] shadow-2xl flex overflow-hidden border-b-[6px] border-r-[4px] border-[#7281D6]">
              <div className="w-[90px] h-full bg-[#2E2856] p-4 flex flex-col gap-4">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#A7E8D8] to-blue-200 border-2 border-[#8A98E8] mx-auto mt-2 shadow-inner"></div>
                <div className="w-8 h-1.5 bg-[#8A98E8] rounded-full mx-auto mt-2"></div>
                <div className="w-12 h-2 bg-slate-300 rounded-full mx-auto"></div>
                <div className="w-6 h-2 bg-yellow-400 rounded-full mx-auto mt-4"></div>
              </div>
              <div className="flex-1 p-5 relative flex flex-col items-center justify-end">
                <div className="w-full h-full border-2 border-[#A5B4FC] bg-[#9fa8da] rounded-xl flex items-center justify-center relative overflow-hidden shadow-inner">
                    <div className="absolute top-0 right-0 w-32 h-full bg-white opacity-[0.03] transform skew-x-12"></div>
                    <div className="w-16 h-2 bg-[#8A98E8] rounded-full absolute bottom-8 opacity-60"></div>
                </div>
                <div className="absolute bottom-2.5 right-4 w-4 h-4 bg-[#7281D6] rounded-full"></div>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-[40px] h-[30px] bg-[#e2e8f0] border-x-4 border-slate-300"></div>
              <div className="w-[120px] h-[10px] bg-[#cbd5e1] rounded-t-lg shadow-md border-b-[4px] border-slate-300"></div>
            </div>
            <div className="absolute -top-10 -right-8 w-[170px] h-[110px] bg-[#A7E8D8] rounded-[20px] shadow-2xl border-b-[6px] border-[#89d4c2] p-4 flex flex-col transform rotate-6 animate-bounce" style={{ animationDuration: '5s' }}>
              <div className="w-10 h-2.5 bg-yellow-400 rounded-full mb-3 shadow-sm"></div>
              <div className="flex-1 relative overflow-hidden rounded-b-lg">
                <svg viewBox="0 0 100 50" className="absolute bottom-0 w-full h-[60px] preserve-aspect-ratio-none fill-white drop-shadow-md">
                  <path d="M0,50 L0,30 L35,45 L70,10 L100,25 L100,50 Z" />
                </svg>
                <div className="w-12 h-1.5 bg-[#89d4c2] rounded-full absolute bottom-2 left-1/2 transform -translate-x-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CỘT PHẢI: FORM ĐĂNG KÝ */}
      <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden bg-white z-10 shadow-[-10px_0_20px_rgba(0,0,0,0.02)]">
        
        <div className="absolute top-6 right-6 z-20">
            <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                Back to Home &rarr;
            </Link>
        </div>

        <div className="w-full max-w-[340px] z-10 px-4">
          <h2 className="text-[19px] font-bold text-center mb-6 text-black">Please Fill out form to Register!</h2>
          
          {/* Hiển thị thông báo lỗi nếu có */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs font-semibold rounded-lg text-center border border-red-100">
              {error}
            </div>
          )}

          {/* Gắn sự kiện onSubmit vào thẻ form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            
            <div className="flex flex-col">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Full name: <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
              />
            </div>

            {/* ĐÃ SỬA: Thêm dấu * đỏ để báo hiệu đây là trường bắt buộc */}
            <div className="flex flex-col">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Username: <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Email: <span className="text-red-500">*</span></label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
              />
            </div>

            <div className="flex flex-col relative">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Password: <span className="text-red-500">*</span></label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col relative">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Confirm Password: <span className="text-red-500">*</span></label>
              <div className="relative">
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700">
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Nút Submit */}
            <button 
              type="submit" 
              disabled={isLoading}
              className={`mt-3 w-full bg-[#B5C0F6] hover:bg-[#A5B4FC] text-slate-900 font-bold py-2.5 rounded-full transition-colors shadow-sm text-sm flex justify-center items-center ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 mr-2 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Register'}
            </button>
          </form>

          {/* Link quay về Login */}
          <div className="mt-5 text-center text-xs text-slate-600">
            Yes i have an account? <Link to="/login" className="font-bold text-slate-900 hover:text-indigo-600">Login</Link>
          </div>

          {/* Social Icons */}
          <div className="mt-5 flex justify-center gap-4">
            <button className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 shadow-sm transition-transform hover:scale-110">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </button>
            <button className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-black shadow-sm transition-transform hover:scale-110">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
              </svg>
            </button>
            <button className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 shadow-sm transition-transform hover:scale-110">
              <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Register;