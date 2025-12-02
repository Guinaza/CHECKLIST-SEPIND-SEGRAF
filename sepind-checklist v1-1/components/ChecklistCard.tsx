
import React from 'react';
import { Check } from 'lucide-react';

interface Props {
  text: string;
  isChecked: boolean;
  onToggle: () => void;
  isTramitacao?: boolean;
}

export const ChecklistCard: React.FC<Props> = ({ text, isChecked, onToggle, isTramitacao = false }) => {
  return (
    <div 
      onClick={onToggle}
      className={`
        group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 border
        ${isChecked 
          ? 'bg-green-50 border-green-200' 
          : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'}
        ${isTramitacao ? 'py-2 px-2 text-xs' : ''}
      `}
    >
      <div className={`
        flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors
        ${isChecked 
          ? 'bg-green-500 border-green-500 text-white' 
          : 'bg-white border-slate-300 group-hover:border-slate-400'}
      `}>
        {isChecked && <Check size={14} strokeWidth={3} />}
      </div>
      
      <span className={`
        flex-1 leading-snug
        ${isChecked ? 'text-slate-900 font-medium' : 'text-slate-600'}
        ${isTramitacao ? 'text-xs' : 'text-sm'}
      `}>
        {text}
      </span>
      
      {isChecked && !isTramitacao && (
        <span className="text-green-600">
           <Check size={20} />
        </span>
      )}
    </div>
  );
};
