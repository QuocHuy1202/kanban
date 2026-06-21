import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  // 1. Khởi tạo State lưu trữ dữ liệu
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // State quản lý UI
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 2. Hàm xử lý khi submit Form Login
  const handleSubmit = async (e) => {
    e.preventDefault(); // Ngăn trình duyệt reload lại trang
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password!');
      return;
    }

    setIsLoading(true);

    try {
      // Gọi API Đăng nhập
      const response = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // RẤT QUAN TRỌNG: Lệnh này giúp trình duyệt tự động nhận và lưu httpOnly Cookie từ Backend
        body: JSON.stringify({
          username: username, // Backend của chúng ta đã code để nhận diện cả email hoặc username ở trường này
          password: password
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.dispatchEvent(new Event('auth-change'));
        navigate('/'); 
      } else {
        setError(data.message || 'Login failed!');
      }
    } catch (err) {
      setError('Cannot connect to the server. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans text-slate-800">
      
      {/* 1. CỘT TRÁI: FORM ĐĂNG NHẬP */}
      <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden">
        
        {/* Nút quay lại trang chủ */}
        <div className="absolute top-6 left-6 z-20">
            <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                &larr; Back to Home
            </Link>
        </div>

        {/* Hình trang trí góc dưới cùng bên trái */}
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#A5B4FC] rounded-[60px] transform -rotate-45 opacity-80 z-0"></div>

        <div className="w-full max-w-[320px] z-10">
          <h2 className="text-xl font-bold text-center mb-8 text-black">Welcome Back!</h2>
          
          {/* Hiển thị thông báo lỗi nếu có */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs font-semibold rounded-lg text-center border border-red-100">
              {error}
            </div>
          )}

          {/* Gắn hàm handleSubmit vào sự kiện onSubmit của Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Username Input */}
            <div className="flex flex-col">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Username or Email:</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col relative">
              <label className="text-[13px] font-medium text-slate-700 mb-1 ml-2">Password:</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-full border border-indigo-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button 
              type="submit" 
              disabled={isLoading}
              className={`mt-4 w-full bg-[#7281D6] hover:bg-[#5a6ac4] text-white font-medium py-2.5 rounded-full transition-colors shadow-md text-sm flex justify-center items-center ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Login'}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center text-xs text-slate-600">
            Don't have an account? <Link to="/register" className="font-bold text-slate-800 hover:text-indigo-600">Register</Link>
          </div>

          {/* Social Login */}
          <div className="mt-6 flex justify-center gap-4">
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

      {/* 2. CỘT PHẢI: HÌNH ẢNH MINH HỌA (Laptop 3D bằng CSS) */}
      <div className="hidden md:flex flex-1 bg-[#C4C6F0] justify-center items-center relative overflow-hidden perspective-1000">
        
        {/* Container chứa toàn bộ hình vẽ 3D */}
        <div className="relative w-[500px] h-[500px] flex justify-center items-center transform scale-90 lg:scale-100">
          
          {/* Bóng của Laptop (Shadow) */}
          <div className="absolute bottom-[80px] w-[350px] h-[60px] bg-indigo-900 opacity-20 rounded-full blur-xl transform rotate-[-15deg]"></div>

          {/* Thẻ bong bóng chứa biểu đồ Pie Chart (Bay lơ lửng phía sau) */}
          <div 
            className="absolute top-[80px] right-[40px] w-[180px] h-[160px] bg-[#8A98E8] rounded-2xl shadow-xl flex justify-center items-center transform rotate-[10deg] translate-z-[-50px] z-0 animate-bounce"
            style={{ animationDuration: '4s' }}
          >
            {/* Lớp nền tối tạo chiều sâu cho thẻ bong bóng */}
            <div className="absolute inset-0 bg-[#7281D6] rounded-2xl transform translate-x-[-10px] translate-y-[10px] -z-10"></div>
            
            {/* Đuôi của bong bóng chat */}
            <div className="absolute -bottom-4 left-8 w-8 h-8 bg-[#8A98E8] transform rotate-45"></div>

            {/* Biểu đồ Pie Chart bằng CSS Conic Gradient */}
            <div 
              className="w-[100px] h-[100px] rounded-full shadow-lg border-4 border-[#8A98E8]"
              style={{
                background: 'conic-gradient(#FDE047 0% 30%, #F9A8D4 30% 65%, #6366F1 65% 100%)',
                transform: 'rotate(-20deg) scaleY(0.9) scaleX(1.1)'
              }}
            >
              {/* Lỗ hổng ở giữa tạo thành Donut Chart */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[35px] h-[35px] bg-[#8A98E8] rounded-full shadow-inner"></div>
            </div>
          </div>

          {/* CHIẾC LAPTOP 3D */}
          <div className="relative z-10 transform rotate-[-15deg] translate-y-4">
            
            {/* Màn hình Laptop */}
            <div 
              className="absolute bottom-[60px] left-[20px] w-[300px] h-[200px] bg-[#3B3878] rounded-2xl border-[6px] border-[#5E5D9B] shadow-2xl origin-bottom"
              style={{ transform: 'perspective(800px) rotateX(10deg) rotateY(-15deg)' }}
            >
              {/* Bóng phản chiếu trên màn hình */}
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent rounded-xl"></div>
            </div>

            {/* Các thanh hình trụ nhỏ bay lơ lửng bên trái màn hình */}
            <div className="absolute top-[60px] -left-[20px] w-[50px] h-[10px] bg-[#FDE047] rounded-full transform rotate-[-15deg] shadow-md z-20"></div>
            <div className="absolute top-[90px] -left-[10px] w-[80px] h-[12px] bg-[#D8B4E2] rounded-full transform rotate-[-15deg] shadow-md z-20"></div>

            {/* Bàn phím / Thân dưới Laptop */}
            <div 
              className="relative w-[340px] h-[160px] bg-[#E2E8F0] rounded-2xl shadow-2xl"
              style={{ transform: 'perspective(800px) rotateX(60deg) rotateZ(-10deg) translateY(40px)' }}
            >
              {/* Độ dày của thân Laptop (Cạnh viền) */}
              <div className="absolute top-full left-0 w-full h-[15px] bg-[#CBD5E1] rounded-b-2xl transform -translate-y-2"></div>
              
              {/* Khu vực Bàn phím (Lõm xuống) */}
              <div className="absolute top-[20px] left-[20px] w-[290px] h-[80px] bg-[#94A3B8] rounded-md grid grid-cols-10 grid-rows-4 gap-1 p-1.5 opacity-60">
                {/* Vẽ giả các phím bấm bằng vòng lặp */}
                {[...Array(40)].map((_, i) => (
                  <div key={i} className={`bg-[#F8FAFC] rounded-[2px] shadow-sm ${i === 38 ? 'col-span-3 bg-[#FDE047]' : ''} ${i === 25 ? 'bg-[#F9A8D4]' : ''}`}></div>
                ))}
              </div>

              {/* Touchpad */}
              <div className="absolute bottom-[15px] left-1/2 transform -translate-x-1/2 w-[80px] h-[30px] bg-[#CBD5E1] rounded-sm"></div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;