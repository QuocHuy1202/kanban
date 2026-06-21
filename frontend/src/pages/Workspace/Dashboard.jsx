import React from 'react';
import { Link } from 'react-router-dom'; // Import Link để chuyển trang
import Navbar from '../../components/layout/Navbar';
import WaveBackground from '../../components/home/WaveBackground';

const Workspace = () => {
  // Dữ liệu giả lập cho các bảng (Boards)
  const projects = [
    { 
      id: 1, 
      title: 'ProjectX', 
      owner: 'QuocHuy', 
      status: 'In progress', 
      comments: 32, 
      tasks: 115, 
      avatars: ['https://i.pravatar.cc/150?img=32', 'https://i.pravatar.cc/150?img=12', 'https://i.pravatar.cc/150?img=5', 'https://i.pravatar.cc/150?img=14'] 
    },
    { 
      id: 2, 
      title: 'alasdsd', 
      owner: 'QuocHuy', 
      status: 'Complete', 
      comments: 32, 
      tasks: 115, 
      avatars: ['https://i.pravatar.cc/150?img=32', 'https://i.pravatar.cc/150?img=12', 'https://i.pravatar.cc/150?img=5', 'https://i.pravatar.cc/150?img=14'] 
    }
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD] relative overflow-hidden font-sans text-slate-800">
      
      {/* Hình nền sóng */}
      <WaveBackground />
      
      {/* Thanh điều hướng */}
      <Navbar />
      
      {/* Khu vực danh sách Project */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 mt-12 flex flex-col gap-6 pb-20">
        {projects.map(project => (
          <Link 
            to={`/board/${project.id}`} 
            key={project.id} 
            className="block bg-white border border-slate-200/80 shadow-[0_4px_24px_rgb(0,0,0,0.03)] rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
          >
            {/* Tag Trạng thái */}
            <div className={`w-fit px-3 py-1 rounded-full text-xs font-bold mb-4 
              ${project.status === 'In progress' ? 'bg-indigo-50 text-indigo-500' : 'bg-green-50 text-green-500'}`}
            >
              {project.status}
            </div>
            
            {/* Tiêu đề & Chủ sở hữu */}
            <h3 className="text-[17px] font-extrabold text-slate-800">{project.title}</h3>
            <p className="text-[15px] text-slate-500 mt-1.5 font-medium">Owner: {project.owner}</p>

            {/* Footer của Thẻ (Avatar Thành viên & Thống kê) */}
            <div className="mt-8 flex justify-between items-center">
              
              {/* Cụm Avatar xếp chồng lên nhau */}
              <div className="flex -space-x-2">
                {project.avatars.map((avatar, idx) => (
                  <img key={idx} src={avatar} alt="member" className="w-[34px] h-[34px] rounded-full border-2 border-white object-cover shadow-sm" />
                ))}
                {/* Dấu + hiển thị số người còn lại */}
                <div className="w-[34px] h-[34px] rounded-full border-2 border-white bg-indigo-50 text-indigo-500 flex items-center justify-center text-[11px] font-bold shadow-sm">
                  +3
                </div>
              </div>

              {/* Các con số thống kê */}
              <div className="flex gap-5 text-[#8A98E8] font-semibold text-sm">
                
                {/* Số lượng Comment */}
                <div className="flex items-center gap-1.5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 5.91 2 10.74C2 13.06 3.16 15.17 5.06 16.71L4.17 19.98C4.05 20.43 4.48 20.8 4.91 20.65L8.52 19.4C9.62 19.78 10.78 20 12 20C17.52 20 22 16.09 22 11.26C22 6.43 17.52 2 12 2ZM8.5 12C7.67 12 7 11.33 7 10.5C7 9.67 7.67 9 8.5 9C9.33 9 10 9.67 10 10.5C10 11.33 9.33 12 8.5 12ZM12.5 12C11.67 12 11 11.33 11 10.5C11 9.67 11.67 9 12.5 9C13.33 9 14 9.67 14 10.5C14 11.33 13.33 12 12.5 12ZM16.5 12C15.67 12 15 11.33 15 10.5C15 9.67 15.67 9 16.5 9C17.33 9 18 9.67 18 10.5C18 11.33 17.33 12 16.5 12Z"/>
                  </svg>
                  <span className="text-slate-600 font-bold">{project.comments}</span>
                </div>
                
                {/* Số lượng Công việc (Tasks) hoàn thành */}
                <div className="flex items-center gap-1.5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z"/>
                  </svg>
                  <span className="text-slate-600 font-bold">{project.tasks}</span>
                </div>

              </div>
            </div>
            
          </Link>
        ))}
      </main>
    </div>
  );
};

export default Workspace;