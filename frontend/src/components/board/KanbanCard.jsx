import React from 'react';
import { MessageSquare, CheckSquare } from 'lucide-react';

const KanbanCard = ({ task, isCompleted }) => {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col gap-3">
      {/* Tag */}
      <div className={`w-fit px-2.5 py-0.5 rounded-md text-[10px] font-bold ${task.tagColor}`}>
        {task.tag}
      </div>
      
      {/* Title */}
      <h4 className="text-[14px] font-bold text-slate-800 leading-snug">
        {task.title}
      </h4>

      {/* Progress Bar */}
      <div className="flex flex-col gap-1.5 mt-1">
        <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
          <span>Progress</span>
          <span className={isCompleted ? "text-slate-800" : ""}>{isCompleted ? "Done" : `${task.progress}%`}</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${isCompleted ? 'bg-green-500' : task.progress > 0 ? 'bg-yellow-500' : 'bg-indigo-500'}`} 
            style={{ width: isCompleted ? '100%' : `${task.progress}%` }}
          ></div>
        </div>
      </div>

      {/* Footer: Assignees & Stats */}
      <div className="flex justify-between items-center mt-2 pt-3 border-t border-slate-50">
        
        {/* Assignees */}
        <div className="flex -space-x-1.5">
          {task.assignees.map((avatar, idx) => (
            <img key={idx} src={avatar} alt="assignee" className="w-[26px] h-[26px] rounded-full border-2 border-white object-cover" />
          ))}
          {task.extraAssignees && (
            <div className="w-[26px] h-[26px] rounded-full border-2 border-white bg-indigo-50 text-indigo-600 flex items-center justify-center text-[10px] font-bold z-10">
              +{task.extraAssignees}
            </div>
          )}
        </div>

        {/* Stats (Comments & Checklists) */}
        <div className="flex items-center gap-3 text-slate-400">
          <div className="flex items-center gap-1">
            <MessageSquare size={14} className="fill-current" />
            <span className="text-xs font-bold text-slate-600">{task.comments}</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckSquare size={14} className="fill-current" />
            <span className="text-xs font-bold text-slate-600">{task.checklist}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default KanbanCard;