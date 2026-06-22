import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Filter, DownloadCloud, Plus, MessageSquare, CheckSquare, X, UserPlus, Trash2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'; 
import Navbar from '../../components/layout/Navbar';
import CardDetailModal from '../../components/board/CardDetailModal'; 

const BoardDetail = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  // STATE QUẢN LÝ DỮ LIỆU TỪ API
  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [cards, setCards] = useState([]);
  
  // STATE QUẢN LÝ UI
  const [selectedCard, setSelectedCard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // STATE QUẢN LÝ THÊM CỘT & THÊM THẺ
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [addingCardColumnId, setAddingCardColumnId] = useState(null);
  const [newCardTitle, setNewCardTitle] = useState('');

  // THÊM MỚI: STATE QUẢN LÝ THÀNH VIÊN BẢNG
  const [showMemberMenu, setShowMemberMenu] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  // 1. LẤY DỮ LIỆU BẢNG
  const fetchBoardData = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/boards/${id}`, {
        method: 'GET',
        credentials: 'include'
      });

      if (response.status === 401) {
        navigate('/login');
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setBoard(data);
        setColumns(data.columns.map(col => ({ ...col, color: 'bg-blue-500' }))); 
        
        const allCards = data.columns.reduce((acc, col) => {
          const mappedCards = col.cards.map(c => ({
            ...c,
            columnId: c.column_id, 
            tagColor: c.tag_color
          }));
          return [...acc, ...mappedCards];
        }, []);
        
        setCards(allCards);
      } else {
        setError(data.message || 'Lỗi khi tải dữ liệu bảng');
      }
    } catch (err) {
      setError('Không thể kết nối đến máy chủ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBoardData();
  }, [id, navigate]);

  const boardDisplayData = useMemo(() => {
    const sortedColumns = [...columns].sort((a, b) => a.position - b.position);
    return sortedColumns.map(col => ({
      ...col,
      cards: cards
        .filter(card => card.columnId === col.id)
        .sort((a, b) => a.position - b.position) 
    }));
  }, [columns, cards]);

  // LOGIC KÉO THẢ
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    let newPosition;
    let isCompletedColumn = false;
    let cardToUpdate = cards.find(c => c.id === draggableId);

    setCards(prevCards => {
      const draggedCard = prevCards.find(c => c.id === draggableId);
      if (!draggedCard) return prevCards;

      const destCards = prevCards
        .filter(c => c.columnId === destination.droppableId && c.id !== draggableId)
        .sort((a, b) => a.position - b.position);

      if (destCards.length === 0) newPosition = 1.0; 
      else if (destination.index === 0) newPosition = destCards[0].position / 2; 
      else if (destination.index >= destCards.length) newPosition = destCards[destCards.length - 1].position + 1.0; 
      else {
        const prevCard = destCards[destination.index - 1];
        const nextCard = destCards[destination.index];
        newPosition = (prevCard.position + nextCard.position) / 2;
      }

      isCompletedColumn = columns.find(c => c.id === destination.droppableId)?.title.toLowerCase().includes('done');

      return prevCards.map(card => {
        if (card.id === draggableId) {
          return { 
            ...card, 
            columnId: destination.droppableId, 
            position: newPosition,
            progress: isCompletedColumn ? 100 : card.progress
          };
        }
        return card;
      });
    });

    try {
      await fetch(`http://localhost:5000/api/v1/cards/${draggableId}/move`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          newColumnId: destination.droppableId,
          newPosition: newPosition,
          progress: isCompletedColumn ? 100 : cardToUpdate?.progress
        })
      });
    } catch (error) {
      console.error("Lỗi khi lưu vị trí thẻ:", error);
    }
  };

  // LOGIC TẠO CỘT
  const handleAddColumn = async () => {
    if (!newColumnTitle.trim()) return;
    const newPosition = columns.length > 0 ? columns[columns.length - 1].position + 1.0 : 1.0;

    try {
      const response = await fetch(`http://localhost:5000/api/v1/columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ boardId: id, title: newColumnTitle, position: newPosition })
      });
      const data = await response.json();
      if (response.ok) {
        setColumns([...columns, { ...data.column, color: 'bg-blue-500' }]);
        setNewColumnTitle('');
        setIsAddingColumn(false);
      } else alert(data.message);
    } catch (error) { alert('Lỗi kết nối server'); }
  };

  // LOGIC TẠO THẺ
  const handleAddCard = async (columnId) => {
    if (!newCardTitle.trim()) return;
    const cardsInColumn = cards.filter(c => c.columnId === columnId).sort((a, b) => a.position - b.position);
    const newPosition = cardsInColumn.length > 0 ? cardsInColumn[cardsInColumn.length - 1].position + 1.0 : 1.0;

    try {
      const response = await fetch(`http://localhost:5000/api/v1/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ boardId: id, columnId: columnId, title: newCardTitle, position: newPosition })
      });
      const data = await response.json();
      if (response.ok) {
        const newCard = {
          ...data.card, columnId: data.card.column_id, progress: 0, comments: 0, checklist: 0, assignees: []
        };
        setCards([...cards, newCard]);
        setNewCardTitle('');
        setAddingCardColumnId(null);
      } else alert(data.message);
    } catch (error) { alert('Lỗi kết nối server'); }
  };

  // THÊM MỚI: LOGIC THÊM THÀNH VIÊN VÀO BẢNG
  const handleAddBoardMember = async (e) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;
    setIsInviting(true);
    
    try {
      const response = await fetch(`http://localhost:5000/api/v1/boards/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: newMemberEmail })
      });
      const data = await response.json();
      
      if (response.ok) {
        // Cập nhật State board để render thêm người mới
        setBoard(prev => ({ ...prev, members: [...(prev.members || []), data.member] }));
        setNewMemberEmail('');
      } else {
        alert(data.message);
      }
    } catch (error) { alert('Lỗi kết nối server'); }
    finally { setIsInviting(false); }
  };

  // THÊM MỚI: LOGIC XÓA THÀNH VIÊN KHỎI BẢNG
  const handleRemoveBoardMember = async (memberId) => {
    if (!window.confirm("Bỏ người này khỏi bảng?")) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/v1/boards/${id}/members/${memberId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (response.ok) {
        setBoard(prev => ({ ...prev, members: prev.members.filter(m => m.id !== memberId) }));
      } else {
        const data = await response.json();
        alert(data.message);
      }
    } catch (error) { alert('Lỗi kết nối server'); }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center font-sans text-slate-500">
        <svg className="animate-spin h-8 w-8 mr-3 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Loading board details...
      </div>
    );
  }

  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-sans text-slate-800 flex flex-col">
      <Navbar />

      {/* HEADER BẢNG */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 lg:px-10 z-10">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg text-xl uppercase">
              {board?.title?.charAt(0)}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 border-r border-slate-200 pr-6 mr-2">{board?.title}</h1>
            
            {/* THÊM MỚI: DANH SÁCH THÀNH VIÊN VÀ NÚT MỜI */}
            <div className="relative flex items-center">
              <div className="flex -space-x-2 mr-3">
                {board?.members?.map(member => (
                  <img key={member.id} src={member.avatar || '/default-avatar.png'} alt={member.name} title={member.name} className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-sm" />
                ))}
              </div>
              
              <button 
                onClick={() => setShowMemberMenu(!showMemberMenu)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 border border-dashed border-slate-300 transition-colors"
              >
                <Plus size={16} />
              </button>

              {/* POPOVER MENU MỜI / QUẢN LÝ THÀNH VIÊN */}
              {showMemberMenu && (
                <div className="absolute top-full left-0 mt-3 w-[300px] bg-white border border-slate-200 shadow-2xl rounded-xl p-4 z-50 animate-in slide-in-from-top-2">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                    <span className="text-sm font-bold text-slate-800">Board Members</span>
                    <button onClick={() => setShowMemberMenu(false)} className="text-slate-400 hover:text-slate-700"><X size={16}/></button>
                  </div>
                  
                  {/* Form Mời */}
                  <form onSubmit={handleAddBoardMember} className="mb-4">
                    <label className="text-xs font-bold text-slate-500 mb-1 block">Invite via Email</label>
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="user@email.com" 
                        value={newMemberEmail}
                        onChange={(e) => setNewMemberEmail(e.target.value)}
                        className="flex-1 text-sm border border-slate-200 rounded-md px-3 py-1.5 outline-none focus:border-indigo-500"
                        required
                      />
                      <button type="submit" disabled={isInviting} className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md text-sm font-bold transition-colors">
                        {isInviting ? '...' : 'Invite'}
                      </button>
                    </div>
                  </form>

                  {/* Danh sách thành viên để xóa */}
                  <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
                    {board?.members?.map(member => (
                      <div key={member.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <div className="flex items-center gap-2">
                          <img src={member.avatar || '/default-avatar.png'} alt="avt" className="w-6 h-6 rounded-full" />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-700">{member.name}</span>
                          </div>
                        </div>
                        <button onClick={() => handleRemoveBoardMember(member.id)} className="text-red-400 hover:text-red-600 p-1 bg-white rounded-md shadow-sm border border-slate-200">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                    {(!board?.members || board.members.length === 0) && (
                      <p className="text-xs text-slate-400 text-center py-2">No members invited yet.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Công cụ bên phải (Search, Filter...) */}
          <div className="flex items-center gap-3 text-sm font-semibold text-slate-600 mt-4 md:mt-0">
            <button className="flex items-center gap-2 hover:bg-slate-50 px-3 py-1.5 rounded-md transition-colors"><Search size={16}/> Search</button>
            <button className="flex items-center gap-2 hover:bg-slate-50 px-3 py-1.5 rounded-md transition-colors"><Filter size={16}/> Filter</button>
            <button className="bg-[#5A6EE0] hover:bg-indigo-600 text-white px-5 py-2 rounded-full font-bold shadow-md transition-all flex items-center gap-2">
               Export Data <DownloadCloud size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* KHU VỰC KÉO THẢ KANBAN */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto relative custom-scrollbar">
          <div className="flex gap-6 px-6 lg:px-10 py-8 min-w-max h-full items-start">
            
            {boardDisplayData.map(column => (
              <div key={column.id} className="w-[310px] shrink-0 bg-slate-100/60 rounded-2xl border border-slate-200 p-3.5 flex flex-col max-h-[80vh]">
                
                <div className="flex items-center justify-between mb-4 px-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full bg-indigo-500`}></div>
                    <h3 className="font-extrabold text-slate-800 text-[15px]">
                      {column.title} 
                      <span className="text-slate-400 font-semibold ml-2 text-sm bg-slate-200/50 px-2 py-0.5 rounded-full">
                        {column.cards.length}
                      </span>
                    </h3>
                  </div>
                  <Plus size={18} className="text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors" />
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex-1 overflow-y-auto space-y-3.5 pr-1.5 min-h-[50px] transition-colors rounded-xl custom-scrollbar ${snapshot.isDraggingOver ? 'bg-indigo-50/50 border border-dashed border-indigo-200 p-1' : ''}`}
                    >
                      {column.cards.map((card, index) => {
                        const isCompleted = card.progress === 100;
                        return (
                          <Draggable key={card.id} draggableId={card.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{ ...provided.draggableProps.style }}
                                onClick={() => setSelectedCard(card)} 
                                className={`bg-white rounded-[14px] p-4 border select-none transition-shadow cursor-pointer ${
                                  snapshot.isDragging ? 'border-indigo-400 shadow-2xl ring-4 ring-indigo-100 rotate-2 z-50' : 'border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md'
                                }`}
                              >
                                {card.tag && (
                                  <div className={`w-fit px-2.5 py-0.5 rounded-md text-[10px] font-bold mb-3 ${card.tagColor || 'bg-slate-100 text-slate-600'}`}>
                                    {card.tag}
                                  </div>
                                )}
                                
                                <h4 className="text-[14px] font-bold text-slate-800 leading-snug mb-1">{card.title}</h4>
                                {card.description && (
                                  <p className="text-[13px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">{card.description}</p>
                                )}

                                <div className="flex flex-col gap-1.5 mb-4 mt-2">
                                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                                    <span>Progress</span>
                                    <span className={isCompleted ? "text-green-600" : "text-slate-600"}>
                                      {isCompleted ? "Done" : `${card.progress || 0}%`}
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : card.progress > 0 ? 'bg-yellow-500' : 'bg-indigo-500'}`} 
                                      style={{ width: `${isCompleted ? 100 : card.progress || 0}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                                  <div className="flex -space-x-1.5">
                                    {card.assignees?.map((assignee, idx) => (
                                      <img key={idx} src={assignee.avatar} alt="avatar" className="w-[26px] h-[26px] rounded-full border-2 border-white object-cover shadow-sm" />
                                    ))}
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 text-slate-400">
                                      <MessageSquare size={13} className="fill-current" />
                                      <span className="text-[11px] font-bold text-slate-600">{card.comments || 0}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-slate-400">
                                      <CheckSquare size={13} className="fill-current" />
                                      <span className="text-[11px] font-bold text-slate-600">{card.checklist || 0}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
                
                {addingCardColumnId === column.id ? (
                  <div className="mt-3 bg-white p-2.5 rounded-xl border border-indigo-400 shadow-sm">
                    <textarea 
                      autoFocus
                      placeholder="Enter a title for this card..."
                      value={newCardTitle}
                      onChange={(e) => setNewCardTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddCard(column.id);
                        }
                      }}
                      className="w-full text-sm resize-none outline-none text-slate-700 min-h-[60px]"
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => handleAddCard(column.id)} className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-md font-bold hover:bg-indigo-700 transition-colors">
                        Add Card
                      </button>
                      <button onClick={() => { setAddingCardColumnId(null); setNewCardTitle(''); }} className="text-slate-400 hover:text-slate-600 p-1">
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setAddingCardColumnId(column.id)}
                    className="w-full mt-3 py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold text-sm hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus size={16} /> Add Card
                  </button>
                )}

              </div>
            ))}

            {isAddingColumn ? (
              <div className="w-[310px] shrink-0 bg-slate-100/80 rounded-2xl border border-indigo-400 p-3.5 flex flex-col shadow-sm">
                <input 
                  autoFocus
                  type="text"
                  placeholder="Enter list title..."
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddColumn();
                    }
                  }}
                  className="w-full text-sm outline-none px-3 py-2 rounded-lg border border-slate-200 font-bold text-slate-700"
                />
                <div className="flex items-center gap-2 mt-3">
                  <button onClick={handleAddColumn} className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-md font-bold hover:bg-indigo-700 transition-colors">
                    Add List
                  </button>
                  <button onClick={() => { setIsAddingColumn(false); setNewColumnTitle(''); }} className="text-slate-400 hover:text-slate-600 p-1">
                    <X size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsAddingColumn(true)}
                className="w-[310px] shrink-0 h-[60px] bg-white/40 border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 font-bold hover:border-indigo-400 hover:text-indigo-600 hover:bg-white/80 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={18} /> Add another list
              </button>
            )}

          </div>
        </div>
      </DragDropContext>

      {/* MODAL CHI TIẾT THẺ */}
      {selectedCard && (
        <CardDetailModal 
          card={selectedCard} 
          boardMembers={board?.members || []}
          onClose={() => setSelectedCard(null)} 
          onCardUpdate={(updatedCard) => {
            const formattedCard = {
              ...updatedCard,
              columnId: updatedCard.column_id || updatedCard.columnId,
              tagColor: updatedCard.tag_color || updatedCard.tagColor
            };
            setCards(cards.map(c => c.id === formattedCard.id ? formattedCard : c));
            setSelectedCard(formattedCard);
          }}
          onCardDelete={(deletedCardId) => {
            setCards(cards.filter(c => c.id !== deletedCardId));
          }}
        />
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
      `}} />
    </div>
  );
};

export default BoardDetail;