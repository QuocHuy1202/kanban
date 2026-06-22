import React, { useState, useEffect } from 'react';
import { X, AlignLeft, MessageSquare, Clock, Tag, User, Trash2, Paperclip, Check, Plus } from 'lucide-react';

const LABEL_COLORS = [
  'bg-slate-100 text-slate-600', 'bg-red-100 text-red-600', 'bg-orange-100 text-orange-600',
  'bg-amber-100 text-amber-600', 'bg-green-100 text-green-600', 'bg-blue-100 text-blue-600',
  'bg-indigo-100 text-indigo-600', 'bg-purple-100 text-purple-600', 'bg-pink-100 text-pink-600'
];

// NHẬN THÊM boardMembers TỪ PROP
const CardDetailModal = ({ card, boardMembers, onClose, onCardUpdate, onCardDelete }) => {
  if (!card) return null;

  const currentUser = JSON.parse(localStorage.getItem('user')) || {};

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [description, setDescription] = useState(card.description || "");
  const [isLoadingComments, setIsLoadingComments] = useState(true);

  const [showLabelMenu, setShowLabelMenu] = useState(false);
  const [tagText, setTagText] = useState(card.tag || '');
  const [tagColor, setTagColor] = useState(card.tagColor || LABEL_COLORS[0]);

  // THÊM MỚI: State cho Menu Assign Member
  const [showAssignMenu, setShowAssignMenu] = useState(false);
  // Tạo danh sách những người ĐÃ ĐƯỢC GÁN vào thẻ này
  const [assignees, setAssignees] = useState(card.assignees || []);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/v1/cards/${card.id}/comments`, { credentials: 'include' });
        const data = await response.json();
        if (response.ok) setComments(data);
      } catch (error) {
        console.error("Lỗi khi tải bình luận:", error);
      } finally {
        setIsLoadingComments(false);
      }
    };
    fetchComments();
  }, [card.id]);

  const handleSaveDescription = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ description })
      });
      const data = await response.json();
      if (response.ok) {
        setIsEditingDesc(false);
        if (onCardUpdate) onCardUpdate(data.card); 
      }
    } catch (error) { alert("Lỗi kết nối server!"); }
  };

  const handleSaveLabel = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ tag: tagText, tagColor: tagColor })
      });
      const data = await response.json();
      if (response.ok) {
        setShowLabelMenu(false);
        if (onCardUpdate) onCardUpdate(data.card);
      }
    } catch (error) { alert("Lỗi kết nối server!"); }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      const response = await fetch(`http://localhost:5000/api/v1/cards/${card.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content: commentText })
      });
      const data = await response.json();
      if (response.ok) {
        setComments([data.comment, ...comments]); 
        setCommentText(''); 
      }
    } catch (error) { alert("Lỗi kết nối server!"); }
  };

  const handleDeleteCard = async () => {
    if (!window.confirm("Are you sure you want to delete this card?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/v1/cards/${card.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ boardId: card.boardId || card.board_id }) 
      });
      if (response.ok) {
        if (onCardDelete) onCardDelete(card.id);
        onClose(); 
      } else {
        const data = await response.json();
        alert(data.message || "Bạn không có quyền xóa thẻ này!");
      }
    } catch (error) { alert("Lỗi kết nối server!"); }
  };

  // THÊM MỚI: API Thêm / Xóa Member khỏi Thẻ
  const toggleAssignee = async (memberId) => {
    const isAssigned = assignees.find(a => a.id === memberId);

    try {
      if (isAssigned) {
        // Nếu đã gán rồi -> Gọi API xóa
        const res = await fetch(`http://localhost:5000/api/v1/cards/${card.id}/assignees/${memberId}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        if (res.ok) {
          const newAssignees = assignees.filter(a => a.id !== memberId);
          setAssignees(newAssignees);
          // Cập nhật lên board bên ngoài để render avatar nhỏ trên thẻ
          if (onCardUpdate) onCardUpdate({ ...card, assignees: newAssignees });
        }
      } else {
        // Nếu chưa gán -> Gọi API thêm
        const res = await fetch(`http://localhost:5000/api/v1/cards/${card.id}/assignees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: memberId })
        });
        const data = await res.json();
        if (res.ok) {
          const newAssignees = [...assignees, data.assignee];
          setAssignees(newAssignees);
          if (onCardUpdate) onCardUpdate({ ...card, assignees: newAssignees });
        }
      }
    } catch (error) {
      alert("Lỗi khi cập nhật thành viên");
    }
  };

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
            <h2 className="text-xl font-extrabold text-slate-800 leading-tight mb-1">{card.title}</h2>
            <p className="text-sm text-slate-500 font-medium">in column <span className="text-indigo-600 font-bold cursor-pointer">Board Column</span></p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8 custom-scrollbar">
          
          <div className="flex-1 space-y-8">
            
            {/* HIỂN THỊ DANH SÁCH THÀNH VIÊN ĐÃ ĐƯỢC GÁN Ở TRÊN CÙNG */}
            {assignees.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Members</h3>
                <div className="flex flex-wrap gap-2">
                  {assignees.map(user => (
                    <div key={user.id} className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 cursor-pointer" title={user.name}>
                      <img src={user.avatar || '/default-avatar.png'} alt={user.name} className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <button 
                    onClick={() => setShowAssignMenu(!showAssignMenu)}
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-indigo-600 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* DESCRIPTION */}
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

            {/* COMMENTS */}
            <div>
              <div className="flex items-center gap-2 mb-4 text-slate-800">
                <MessageSquare size={20} className="text-slate-500" />
                <h3 className="text-base font-bold">Activity</h3>
              </div>
              <div className="ml-7 space-y-6">
                <div className="flex gap-3">
                  <img src={currentUser.avatar || '/default-avatar.png'} alt="Me" className="w-8 h-8 rounded-full border border-slate-200 object-cover" />
                  <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all shadow-sm">
                    <textarea 
                      placeholder="Write a comment..." 
                      className="w-full p-3 text-sm outline-none resize-none min-h-[80px]"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    ></textarea>
                    <div className="bg-slate-50 px-3 py-2 border-t border-slate-100 flex justify-between items-center">
                      <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-md transition-colors"><Paperclip size={16}/></button>
                      <button onClick={handleAddComment} disabled={!commentText.trim()} className={`text-xs font-bold px-4 py-1.5 rounded-md transition-colors ${commentText.trim() ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>Save</button>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  {isLoadingComments ? (
                    <div className="text-sm text-slate-500 animate-pulse">Loading comments...</div>
                  ) : comments.length === 0 ? (
                    <div className="text-sm text-slate-400">No comments yet.</div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <img src={comment.user_avatar || '/default-avatar.png'} alt={comment.user_name} className="w-8 h-8 rounded-full border border-slate-200 object-cover" />
                        <div>
                          <div className="flex items-baseline gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-800">{comment.user_name}</span>
                            <span className="text-xs font-medium text-slate-500">{formatDate(comment.created_at)}</span>
                          </div>
                          <div className="bg-white border border-slate-200 p-3 rounded-tr-xl rounded-b-xl text-sm text-slate-700 shadow-sm whitespace-pre-wrap">{comment.content}</div>
                          <div className="flex gap-3 mt-1.5 ml-1">
                            {comment.user_id === currentUser.id && <button className="text-xs font-semibold text-slate-500 hover:text-red-600 underline">Delete</button>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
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
              <div className="space-y-2 relative">
                
                {/* MENU GÁN THÀNH VIÊN */}
                <div className="relative">
                  <button 
                    onClick={() => { setShowAssignMenu(!showAssignMenu); setShowLabelMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                  >
                    <User size={16} /> Assign Members
                  </button>

                  {/* POPOVER CHỌN NGƯỜI */}
                  {showAssignMenu && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 shadow-xl rounded-xl p-3 z-20 animate-in slide-in-from-top-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-slate-700">Members</span>
                        <button onClick={() => setShowAssignMenu(false)} className="text-slate-400 hover:text-slate-700"><X size={16}/></button>
                      </div>
                      <div className="space-y-1 max-h-[200px] overflow-y-auto custom-scrollbar">
                        {boardMembers.length === 0 ? (
                          <div className="text-xs text-slate-500 text-center py-2">No members in this board.</div>
                        ) : (
                          boardMembers.map(member => {
                            const isSelected = assignees.some(a => a.id === member.id);
                            return (
                              <div 
                                key={member.id} 
                                onClick={() => toggleAssignee(member.id)}
                                className="flex items-center justify-between p-2 hover:bg-indigo-50 rounded-lg cursor-pointer transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <img src={member.avatar || '/default-avatar.png'} alt="avt" className="w-6 h-6 rounded-full object-cover" />
                                  <span className="text-sm font-medium text-slate-700">{member.name}</span>
                                </div>
                                {isSelected && <Check size={16} className="text-indigo-600" />}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* MENU LABELS */}
                <div className="relative">
                  <button 
                    onClick={() => { setShowLabelMenu(!showLabelMenu); setShowAssignMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                  >
                    <Tag size={16} /> Labels
                  </button>

                  {showLabelMenu && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 shadow-xl rounded-xl p-4 z-20 animate-in slide-in-from-top-2">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-bold text-slate-700">Select Label</span>
                        <button onClick={() => setShowLabelMenu(false)} className="text-slate-400 hover:text-slate-700"><X size={16}/></button>
                      </div>
                      <input type="text" placeholder="Label name..." value={tagText} onChange={(e) => setTagText(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md outline-none focus:border-indigo-500 mb-3" />
                      <div className="grid grid-cols-5 gap-2 mb-4">
                        {LABEL_COLORS.map(colorClass => (
                          <button key={colorClass} onClick={() => setTagColor(colorClass)} className={`w-8 h-8 rounded-md flex items-center justify-center ${colorClass} hover:opacity-80 transition-opacity`}>
                            {tagColor === colorClass && <Check size={16} className="text-current" />}
                          </button>
                        ))}
                      </div>
                      <button onClick={handleSaveLabel} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-2 rounded-md transition-colors">Save Label</button>
                    </div>
                  )}
                </div>

                <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors">
                  <Clock size={16} /> Due Dates
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Actions</h4>
              <div className="space-y-1.5">
                <button onClick={handleDeleteCard} className="w-full flex items-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-lg transition-colors">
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