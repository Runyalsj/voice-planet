
import React from 'react';

interface CustomModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  type?: 'alert' | 'confirm';
}

const CustomModal: React.FC<CustomModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  onCancel,
  type = 'alert'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={type === 'alert' ? onConfirm : onCancel}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-[300px] bg-surface-dark border border-white/10 rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="text-center">
          <h3 className="text-xl font-black mb-3 text-white">{title}</h3>
          <p className="text-sm text-text-secondary leading-relaxed mb-8">
            {message}
          </p>
        </div>

        <div className={`flex gap-3 ${type === 'alert' ? 'justify-center' : ''}`}>
          {type === 'confirm' && (
            <button
              onClick={onCancel}
              className="flex-1 h-12 rounded-2xl bg-white/5 text-white/60 font-bold hover:bg-white/10 active:scale-95 transition-all"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={onConfirm}
            className={`flex-1 h-12 rounded-2xl font-bold active:scale-95 transition-all ${
              type === 'alert' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-red-500 text-white shadow-lg shadow-red-500/20'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomModal;
