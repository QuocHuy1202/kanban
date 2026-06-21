import React, { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, DownloadCloud, Plus, MessageSquare, CheckSquare } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'; 
import Navbar from '../../components/layout/Navbar';
import CardDetailModal from '../../components/board/CardDetailModal'; // THÊM MỚI: Import component Modal

// --- 1. DỮ LIỆU MÔ PHỎNG ---
const boards = [{ id: "board-1", title: "Project PlanetX" }];

const rawColumns = [
  { id: "col-1", boardId: "board-1", title: "To Do", color: "bg-blue-500", position: 1.0 },
  { id: "col-2", boardId: "board-1", title: "In Progress", color: "bg-yellow-500", position: 2.0 },
  { id: "col-3", boardId: "board-1", title: "Reviewed", color: "bg-indigo-500", position: 3.0 },
  { id: "col-4", boardId: "board-1", title: "Completed", color: "bg-green-500", position: 4.0 },
];

const initialCards = [
  { id: "t1", boardId: "board-1", columnId: "col-1", title: "UI/UX Design", description: "Design in the age of AI", position: 1.0, tag: "Important", tagColor: "bg-indigo-50 text-indigo-600",  comments: 11, checklist: 187, assignees: ['https://i.pravatar.cc/150?img=11', 'https://i.pravatar.cc/150?img=5'] },
  { id: "t2", boardId: "board-1", columnId: "col-1", title: "Responsive Web", description: "For 23 more clients", position: 2.0, tag: "Meh", tagColor: "bg-blue-50 text-blue-600",  comments: 32, checklist: 115, assignees: ['https://i.pravatar.cc/150?img=12', 'https://i.pravatar.cc/150?img=8', 'https://i.pravatar.cc/150?img=3'] },
  { id: "t5", boardId: "board-1", columnId: "col-2", title: "Machine Learning", description: "Progressing fast", position: 1.0, tag: "Important", tagColor: "bg-green-50 text-green-600",  comments: 11, checklist: 187, assignees: ['https://i.pravatar.cc/150?img=11', 'https://i.pravatar.cc/150?img=5'] },
  { id: "t11", boardId: "board-1", columnId: "col-4", title: "User Flow", description: "Fintech App confirmation", position: 1.0, tag: "Important", tagColor: "bg-indigo-50 text-indigo-600", progress: 100, comments: 11, checklist: '2.2K', assignees: ['https://i.pravatar.cc/150?img=11', 'https://i.pravatar.cc/150?img=5'] },
];

const BoardDetail = () => {
  const { id } = useParams(); 
  const currentBoard = boards.find(b => b.id === `board-${id}`) || boards[0];

  const [cards, setCards] = useState(initialCards);
  
  // THÊM MỚI: State để lưu trữ thẻ đang được bấm vào
  const [selectedCard, setSelectedCard] = useState(null);

  // Nhóm Card vào Cột
  const boardDisplayData = useMemo(() => {
    const columns = rawColumns
      .filter(col => col.boardId === currentBoard.id)
      .sort((a, b) => a.position - b.position);

    return columns.map(col => ({
      ...col,
      cards: cards
        .filter(card => card.columnId === col.id)
        .sort((a, b) => a.position - b.position)
    }));
  }, [currentBoard.id, cards]);

  // LOGIC KÉO THẢ
  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    setCards(prevCards => {
      const draggedCard = prevCards.find(c => c.id === draggableId);
      if (!draggedCard) return prevCards;

      const destCards = prevCards
        .filter(c => c.columnId === destination.droppableId && c.id !== draggableId)
        .sort((a, b) => a.position - b.position);

      let newPosition;
      if (destCards.length === 0) newPosition = 1.0; 
      else if (destination.index === 0) newPosition = destCards[0].position / 2; 
      else if (destination.index >= destCards.length) newPosition = destCards[destCards.length - 1].position + 1.0; 
      else {
        const prevCard = destCards[destination.index - 1];
        const nextCard = destCards[destination.index];
        newPosition = (prevCard.position + nextCard.position) / 2;
      }

      const isCompletedColumn = rawColumns.find(c => c.id === destination.droppableId)?.title === "Completed";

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
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-sans text-slate-800 flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 lg:px-10 z-10">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg">
              {currentBoard.title.charAt(0)}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800">{currentBoard.title}</h1>
          </div>
          <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
            <button className="flex items-center gap-2 hover:bg-slate-50 px-3 py-1.5 rounded-md transition-colors"><Search size={16}/> Search</button>
            <button className="flex items-center gap-2 hover:bg-slate-50 px-3 py-1.5 rounded-md transition-colors"><Filter size={16}/> Filter</button>
            <button className="bg-[#5A6EE0] hover:bg-indigo-600 text-white px-5 py-2 rounded-full font-bold shadow-md transition-all flex items-center gap-2">
               Export Data <DownloadCloud size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto relative">
          <div className="flex gap-6 px-6 lg:px-10 py-8 min-w-max h-full items-start">
            
            {boardDisplayData.map(column => (
              <div key={column.id} className="w-[310px] shrink-0 bg-slate-100/60 rounded-2xl border border-slate-200 p-3.5 flex flex-col max-h-[80vh]">
                
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 px-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${column.color}`}></div>
                    <h3 className="font-extrabold text-slate-800 text-[15px]">
                      {column.title} 
                      <span className="text-slate-400 font-semibold ml-2 text-sm bg-slate-200/50 px-2 py-0.5 rounded-full">
                        {column.cards.length}
                      </span>
                    </h3>
                  </div>
                  <Plus size={18} className="text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors" />
                </div>

                {/* Droppable Area */}
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex-1 overflow-y-auto space-y-3.5 pr-1.5 min-h-[150px] transition-colors rounded-xl custom-scrollbar ${snapshot.isDraggingOver ? 'bg-indigo-50/50 border border-dashed border-indigo-200 p-1' : ''}`}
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
                                onClick={() => setSelectedCard(card)} // THÊM MỚI: Bắt sự kiện Click vào thẻ để gọi Modal
                                className={`bg-white rounded-[14px] p-4 border select-none transition-shadow cursor-pointer ${
                                  snapshot.isDragging ? 'border-indigo-400 shadow-2xl ring-4 ring-indigo-100 rotate-2 z-50' : 'border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md'
                                }`}
                              >
                                {/* Tag */}
                                <div className={`w-fit px-2.5 py-0.5 rounded-md text-[10px] font-bold mb-3 ${card.tagColor || 'bg-slate-100 text-slate-600'}`}>
                                  {card.tag}
                                </div>
                                
                                {/* Title & Desc */}
                                <h4 className="text-[14px] font-bold text-slate-800 leading-snug mb-1">{card.title}</h4>
                                <p className="text-[13px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">{card.description}</p>

                                {/* Progress Bar */}
                                <div className="flex flex-col gap-1.5 mb-4">
                                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                                    <span>Progress</span>
                                    <span className={isCompleted ? "text-green-600" : "text-slate-600"}>
                                      {isCompleted ? "Done" : `${card.progress}%`}
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : card.progress > 0 ? 'bg-yellow-500' : 'bg-indigo-500'}`} 
                                      style={{ width: `${isCompleted ? 100 : card.progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                {/* Footer (Avatar + Icons) */}
                                <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                                  <div className="flex -space-x-1.5">
                                    {card.assignees?.map((avatar, idx) => (
                                      <img key={idx} src={avatar} alt="avatar" className="w-[26px] h-[26px] rounded-full border-2 border-white object-cover shadow-sm" />
                                    ))}
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="text-[9px] font-bold text-slate-300 bg-slate-50 px-1 rounded" title="Position in Database">
                                      P:{card.position.toFixed(1)}
                                    </span>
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
                
                <button className="w-full mt-3 py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 font-bold text-sm hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all">
                  + Add Card
                </button>
              </div>
            ))}
          </div>
        </div>
      </DragDropContext>

      {/* THÊM MỚI: Gọi Modal ra và truyền dữ liệu thẻ vào, đồng thời xử lý nút Đóng */}
      {selectedCard && (
        <CardDetailModal 
          card={selectedCard} 
          onClose={() => setSelectedCard(null)} 
        />
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 10px; }
      `}} />
    </div>
  );
};

export default BoardDetail;