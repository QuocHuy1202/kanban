import React, { useState } from 'react';
import { X, AlignLeft, MessageSquare, Clock, Tag, User, Trash2, Paperclip } from 'lucide-react';

// --- MOCK DATA: Giả lập Users để hiển thị Avatar theo userId ---
const mockUsers = {
  "u1": { name: "Alex Johnson", avatar: "https://i.pravatar.cc/150?img=5" },
  "u2": { name: "Maria Garcia", avatar: "https://i.pravatar.cc/150?img=9" },
  "me": { name: "Quoc Huy", avatar: "https://i.pravatar.cc/150?img=11" } // User đang đăng nhập
};

const CardDetailModal = ({ card, onClose }) => {
  if (!card) return null;

  // --- MOCK DATA: Giả lập Comments kéo từ Database dựa theo cardId ---
  const initialComments = [
    { id: "c1", cardId: card.id, userId: "u1", content: "I've reviewed the latest changes. Looks good!", createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: "c2", cardId: card.id, userId: "u2", content: "Don't forget to update the database schema.", createdAt: new Date(Date.now() - 7200000).toISOString() }
  ];

  const [comments, setComments] = useState(initialComments);
  const [commentText, setCommentText] = useState('');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [description, setDescription] = useState(card.description || "");

  // Hàm xử lý lưu Description
  const handleSaveDescription = () => {
    // TODO: Gọi API PUT /cards/:id { description }
    card.description = description; // Cập nhật tạm thời trên UI
    setIsEditingDesc(false);
  };

  // Hàm xử lý lưu Comment mới
  const handleAddComment = () => {
    if (!commentText.trim()) return;
    
    const newComment = {
      id: `c_${Date.now()}`,
      cardId: card.id,
      userId: "me", // Gán ID của user đang đăng nhập
      content: commentText,
      createdAt: new Date().toISOString() // Lưu chuẩn DateTime
    };

    // TODO: Gọi API POST /comments { cardId, userId, content }
    setComments([newComment, ...comments]); // Thêm vào đầu danh sách
    setCommentText(''); // Xóa trắng ô input
  };

  // Hàm format thời gian hiển thị (VD: "2 hours ago" hoặc định dạng ngày tháng)
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-extrabold text-slate-800 leading-tight mb-1">
              {card.title}
            </h2>
            <p className="text-sm text-slate-500 font-medium">
              in column <span className="text-indigo-600 font-bold cursor-pointer">Current Column</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8 custom-scrollbar">
          
          {/* TRÁI: Dữ liệu chính của Card & Comments */}
          <div className="flex-1 space-y-8">
            
            {/* 1. DESCRIPTION (Dựa theo schema Cards.description) */}
            <div>
              <div className="flex items-center gap-2 mb-3 text-slate-800">
                <AlignLeft size={20} className="text-slate-500" />
                <h3 className="text-base font-bold">Description</h3>
                {!isEditingDesc && description && (
                  <button onClick={() => setIsEditingDesc(true)} className="ml-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded font-semibold transition-colors">Edit</button>
                )}
              </div>
              
              <div className="ml-7">
                {isEditingDesc || !description ? (
                  <div className="space-y-2">
                    <textarea 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none min-h-[100px] resize-y"
                      placeholder="Add a more detailed description..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      autoFocus={isEditingDesc}
                    />
                    <div className="flex gap-2">
                      <button onClick={handleSaveDescription} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-4 py-1.5 rounded-md transition-colors">Save</button>
                      {description && <button onClick={() => setIsEditingDesc(false)} className="hover:bg-slate-100 text-slate-600 text-sm font-bold px-4 py-1.5 rounded-md transition-colors">Cancel</button>}
                    </div>
                  </div>
                ) : (
                  <div onClick={() => setIsEditingDesc(true)} className="text-sm text-slate-700 cursor-pointer hover:bg-slate-50 p-2 -ml-2 rounded-lg transition-colors whitespace-pre-wrap">
                    {description}
                  </div>
                )}
              </div>
            </div>

            {/* 2. ACTIVITY / COMMENTS (Dựa theo schema Comments) */}
            <div>
              <div className="flex items-center gap-2 mb-4 text-slate-800">
                <MessageSquare size={20} className="text-slate-500" />
                <h3 className="text-base font-bold">Activity</h3>
              </div>
              
              <div className="ml-7 space-y-6">
                
                {/* Ô nhập Comment mới */}
                <div className="flex gap-3">
                  <img src={mockUsers["me"].avatar} alt="Me" className="w-8 h-8 rounded-full border border-slate-200" />
                  <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all shadow-sm">
                    <textarea 
                      placeholder="Write a comment..." 
                      className="w-full p-3 text-sm outline-none resize-none min-h-[80px]"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    ></textarea>
                    <div className="bg-slate-50 px-3 py-2 border-t border-slate-100 flex justify-between items-center">
                      <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-md transition-colors"><Paperclip size={16}/></button>
                      <button 
                        onClick={handleAddComment}
                        disabled={!commentText.trim()}
                        className={`text-xs font-bold px-4 py-1.5 rounded-md transition-colors ${commentText.trim() ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>

                {/* Danh sách Comments từ Database */}
                <div className="space-y-4">
                  {comments.map((comment) => {
                    const user = mockUsers[comment.userId];
                    return (
                      <div key={comment.id} className="flex gap-3">
                        <img src={user?.avatar} alt={user?.name} className="w-8 h-8 rounded-full border border-slate-200" />
                        <div>
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-800">{user?.name}</span>
                            <span className="text-xs font-medium text-slate-500" title={comment.createdAt}>
                              {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <div className="bg-white border border-slate-200 p-3 rounded-tr-xl rounded-b-xl text-sm text-slate-700 shadow-sm whitespace-pre-wrap">
                            {comment.content}
                          </div>
                          <div className="flex gap-3 mt-1.5 ml-1">
                            <button className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline">Reply</button>
                            {comment.userId === "me" && <button className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline">Edit</button>}
                            {comment.userId === "me" && <button className="text-xs font-semibold text-slate-500 hover:text-red-600 underline">Delete</button>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

          </div>

          {/* PHẢI: Menu chức năng */}
          <div className="w-full md:w-64 flex flex-col gap-6">
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Labels</h4>
              <div className="flex flex-wrap gap-2">
                <div className={`px-3 py-1 rounded-md text-xs font-bold ${card.tagColor || 'bg-slate-100 text-slate-600'}`}>
                  {card.tag || 'No Label'}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Add to card</h4>
              <div className="space-y-1.5">
                <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors">
                  <User size={16} /> Assign Members
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors">
                  <Tag size={16} /> Labels
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors">
                  <Clock size={16} /> Due Dates
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Actions</h4>
              <div className="space-y-1.5">
                <button className="w-full flex items-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-lg transition-colors">
                  <Trash2 size={16} /> Delete Card
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CardDetailModal;