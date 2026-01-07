import React, { useState, useEffect } from 'react';
import { Bill, TransactionType } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants';
import { X, Check } from 'lucide-react';

interface AddBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bill: Omit<Bill, 'id'> | Bill) => void;
  initialData?: Bill | null;
}

const AddBillModal: React.FC<AddBillModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [remark, setRemark] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setType(initialData.type);
        setAmount(initialData.amount.toString());
        setCategory(initialData.category);
        setRemark(initialData.remark);
        setDate(new Date(initialData.timestamp).toISOString().split('T')[0]);
      } else {
        // Reset for new entry
        setAmount('');
        setRemark('');
        setCategory(EXPENSE_CATEGORIES[0].name);
        setType('expense');
        setDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, initialData]);

  // Sync default category when type changes
  useEffect(() => {
    if (!initialData && isOpen) {
        const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
        if (!categories.find(c => c.name === category)) {
            setCategory(categories[0].name);
        }
    }
  }, [type, isOpen, initialData, category]);


  if (!isOpen) return null;

  const handleSave = () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('请输入有效金额');
      return;
    }
    if (!category) {
      alert('请选择分类');
      return;
    }

    const timestamp = new Date(date).getTime();
    
    const billData = {
      type,
      amount: parseFloat(amount),
      category,
      remark,
      timestamp,
    };

    if (initialData) {
        onSave({ ...billData, id: initialData.id });
    } else {
        onSave(billData);
    }
    onClose();
  };

  const currentCategories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#5D4037]/20 backdrop-blur-sm sm:items-center">
      <div className="w-full h-[90vh] sm:h-auto sm:max-w-md bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col animate-in slide-in-from-bottom duration-300 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-100">
          <button onClick={onClose} className="p-2 text-stone-400 hover:bg-stone-50 rounded-full transition-colors">
            <X size={28} strokeWidth={2.5} />
          </button>
          <div className="flex bg-[#FFF3E0] p-1.5 rounded-2xl">
            <button
              onClick={() => setType('expense')}
              className={`px-8 py-2 rounded-xl text-sm font-black transition-all ${
                type === 'expense' ? 'bg-[#FFAB91] text-white shadow-md' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              支出
            </button>
            <button
              onClick={() => setType('income')}
              className={`px-8 py-2 rounded-xl text-sm font-black transition-all ${
                type === 'income' ? 'bg-[#A5D6A7] text-white shadow-md' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              收入
            </button>
          </div>
          <div className="w-10"></div> {/* Spacer for alignment */}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Amount Input */}
          <div>
            <label className="text-xs text-stone-400 font-bold ml-2">金额</label>
            <div className="relative mt-2">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-black text-stone-300">¥</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-4 text-4xl font-black text-stone-800 bg-[#FFFDF7] rounded-3xl border-2 border-transparent focus:border-[#D4B59D] focus:bg-white focus:outline-none transition-all placeholder-stone-200"
                autoFocus
              />
            </div>
          </div>

          {/* Category Grid */}
          <div>
            <label className="text-xs text-stone-400 font-bold ml-2 mb-3 block">分类</label>
            <div className="grid grid-cols-4 gap-4">
              {currentCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.name)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                    category === cat.name
                      ? 'bg-[#F5EBE0] border-2 border-[#D4B59D] shadow-sm transform scale-105'
                      : 'bg-stone-50 border-2 border-transparent hover:bg-stone-100'
                  }`}
                >
                  <span className="text-3xl mb-1 filter drop-shadow-sm">{cat.icon}</span>
                  <span className={`text-[10px] font-bold ${category === cat.name ? 'text-stone-800' : 'text-stone-400'}`}>
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Date & Remark */}
          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="text-xs text-stone-400 font-bold ml-2">日期</label>
               <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-2 p-4 bg-stone-50 rounded-2xl text-sm font-bold text-stone-600 outline-none focus:ring-2 focus:ring-[#D4B59D]/50 transition-all"
              />
            </div>
            <div>
              <label className="text-xs text-stone-400 font-bold ml-2">备注</label>
              <input
                type="text"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="添加备注..."
                className="w-full mt-2 p-4 bg-stone-50 rounded-2xl text-sm font-medium text-stone-600 outline-none focus:ring-2 focus:ring-[#D4B59D]/50 transition-all placeholder-stone-300"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-stone-50 bg-[#FFFDF7] rounded-b-[2.5rem]">
          <button
            onClick={handleSave}
            className="w-full py-4 bg-[#26A69A] active:bg-[#00897B] text-white rounded-2xl font-bold text-lg shadow-lg shadow-teal-200/50 flex items-center justify-center gap-3 transition-transform active:scale-[0.98]"
          >
            <Check size={24} strokeWidth={3} />
            保存账单
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddBillModal;