import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import WaveBackground from '../../components/home/WaveBackground';

const Workspace = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. STATE QUẢN LÝ MODAL TẠO BẢNG
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Hàm gọi API lấy danh sách Bảng
  const fetchBoards = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/boards', {
        method: 'GET',
        credentials: 'include',
      });

      if (response.status === 401) {
        navigate('/login');
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setProjects(data);
      } else {
        setError(data.message || 'Lỗi khi tải dữ liệu');
      }
    } catch (err) {
      setError('Không thể kết nối đến máy chủ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  // 2. HÀM XỬ LÝ TẠO BẢNG MỚI
  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return; // Không cho tạo bảng rỗng

    setIsCreating(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/boards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ title: newBoardTitle }),
      });

      const data = await response.json();

      if (response.ok) {
        // Tắt Modal và reset ô nhập liệu
        setIsModalOpen(false);
        setNewBoardTitle('');
        // Gọi lại API để load lại danh sách bảng mới nhất
        fetchBoards(); 
      } else {
        alert(data.message || 'Lỗi khi tạo bảng');
      }
    } catch (err) {
      alert('Không thể kết nối đến server');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] relative overflow-hidden font-sans text-slate-800 flex flex-col">
      
      <WaveBackground />
      <Navbar />
      
      <main className="relative z-10 max-w-5xl mx-auto px-6 mt-12 flex-1 w-full flex flex-col gap-6 pb-20">
        
        <div className="flex justify-between items-end mb-4">
          <h1 className="text-2xl font-extrabold text-slate-800">Your Workspaces</h1>
          {/* SỬA: Gắn sự kiện mở Modal vào nút này */}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full font-bold shadow-md transition-all text-sm"
          >
            + Create New Board
          </button>
        </div>

        {isLoading && <div className="text-center text-slate-500 py-10 font-medium animate-pulse">Loading your boards...</div>}
        {error && <div className="text-center text-red-500 py-10 font-medium">{error}</div>}
        
        {!isLoading && !error && projects.length === 0 && (
          <div className="text-center text-slate-500 py-10 bg-slate-50 border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center gap-3">
            <p>You don't have any boards yet.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="text-indigo-600 font-bold hover:underline"
            >
              Create one to get started!
            </button>
          </div>
        )}

        {!isLoading && projects.map(project => (
          <Link 
            to={`/board/${project.id}`} 
            key={project.id} 
            className="block bg-white border border-slate-200/80 shadow-[0_4px_24px_rgb(0,0,0,0.03)] rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="w-fit px-3 py-1 rounded-full text-xs font-bold mb-4 bg-indigo-50 text-indigo-500">
              Active
            </div>
            
            <h3 className="text-[17px] font-extrabold text-slate-800">{project.title}</h3>
            <p className="text-[15px] text-slate-500 mt-1.5 font-medium">Owner: {project.owner_name}</p>

            <div className="mt-8 flex justify-between items-center">
              <div className="flex -space-x-2">
              </div>

              <div className="flex gap-5 text-[#8A98E8] font-semibold text-sm">
                <div className="flex items-center gap-1.5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 5.91 2 10.74C2 13.06 3.16 15.17 5.06 16.71L4.17 19.98C4.05 20.43 4.48 20.8 4.91 20.65L8.52 19.4C9.62 19.78 10.78 20 12 20C17.52 20 22 16.09 22 11.26C22 6.43 17.52 2 12 2ZM8.5 12C7.67 12 7 11.33 7 10.5C7 9.67 7.67 9 8.5 9C9.33 9 10 9.67 10 10.5C10 11.33 9.33 12 8.5 12ZM12.5 12C11.67 12 11 11.33 11 10.5C11 9.67 11.67 9 12.5 9C13.33 9 14 9.67 14 10.5C14 11.33 13.33 12 12.5 12ZM16.5 12C15.67 12 15 11.33 15 10.5C15 9.67 15.67 9 16.5 9C17.33 9 18 9.67 18 10.5C18 11.33 17.33 12 16.5 12Z"/>
                  </svg>
                  <span className="text-slate-600 font-bold">{project.comments || 0}</span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z"/>
                  </svg>
                  <span className="text-slate-600 font-bold">{project.tasks || 0}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </main>

      {/* 3. GIAO DIỆN MODAL TẠO BẢNG (Chỉ hiện khi isModalOpen === true) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl transform transition-all">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Create New Board</h2>
            
            <form onSubmit={handleCreateBoard}>
              <div className="mb-5">
                <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Board Title</label>
                <input 
                  type="text" 
                  autoFocus
                  placeholder="E.g. Web Development"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setNewBoardTitle(''); // Xóa text nếu bấm Cancel
                  }}
                  className="px-4 py-2 rounded-full text-slate-600 font-medium hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!newBoardTitle.trim() || isCreating}
                  className={`px-5 py-2 rounded-full bg-indigo-600 text-white font-bold transition-colors ${(!newBoardTitle.trim() || isCreating) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700 shadow-md'}`}
                >
                  {isCreating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default Workspace;