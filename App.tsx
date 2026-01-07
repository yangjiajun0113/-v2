import React, { useState, useEffect, useMemo } from 'react';
import { Bill } from './types';
import * as Storage from './services/storage';
import { 
  Plus, 
  Wallet, 
  PieChart as PieIcon, 
  Trash2, 
  ChevronLeft,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import AddBillModal from './components/AddBillModal';
import ChartsSection from './components/ChartsSection';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './constants';

function App() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [currentTab, setCurrentTab] = useState<'home' | 'stats'>('home');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Load data on mount
  useEffect(() => {
    setBills(Storage.getBills());
  }, []);

  // Handlers
  const handleSaveBill = (billData: Omit<Bill, 'id'> | Bill) => {
    let updatedList;
    if ('id' in billData) {
      updatedList = Storage.updateBill(billData as Bill);
    } else {
      updatedList = Storage.addBill(billData);
    }
    setBills(updatedList);
    setEditingBill(null);
  };

  const handleDeleteBill = (id: number) => {
    if (window.confirm('确定要删除这条账单吗？')) {
      const updatedList = Storage.deleteBill(id);
      setBills(updatedList);
    }
  };

  const handleEditBill = (bill: Bill) => {
    setEditingBill(bill);
    setIsModalOpen(true);
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  // Helper for Year/Month dropdowns
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({length: 11}, (_, i) => currentYear - 5 + i); // Current year -5 to +5
  }, []);
  
  const months = Array.from({length: 12}, (_, i) => i + 1);

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDate = new Date(currentDate);
    newDate.setFullYear(Number(e.target.value));
    setCurrentDate(newDate);
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(Number(e.target.value) - 1); // Month is 0-indexed
    setCurrentDate(newDate);
  };

  // Stats Calculations
  const stats = useMemo(() => {
    const monthBills = bills.filter(b => {
      const d = new Date(b.timestamp);
      return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    return {
      income: monthBills.filter(b => b.type === 'income').reduce((acc, b) => acc + b.amount, 0),
      expense: monthBills.filter(b => b.type === 'expense').reduce((acc, b) => acc + b.amount, 0),
      balance: 0 // Calculated below
    };
  }, [bills, currentDate]);
  
  stats.balance = stats.income - stats.expense;

  // Grouped List for Home View
  const groupedBills = useMemo(() => {
    const monthBills = bills.filter(b => {
      const d = new Date(b.timestamp);
      return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    // Sort by date desc
    monthBills.sort((a, b) => b.timestamp - a.timestamp);

    const groups: { date: string; bills: Bill[]; total: number }[] = [];
    monthBills.forEach(bill => {
      const dateStr = new Date(bill.timestamp).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
      const existingGroup = groups.find(g => g.date === dateStr);
      if (existingGroup) {
        existingGroup.bills.push(bill);
      } else {
        groups.push({ date: dateStr, bills: [bill], total: 0 });
      }
    });

    return groups;
  }, [bills, currentDate]);
  
  // Helper to find icon
  const getIcon = (catName: string, type: 'income' | 'expense') => {
      const list = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
      return list.find(c => c.name === catName)?.icon || '📝';
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden relative text-stone-700 font-sans">
      
      {/* Header / Month Selector */}
      {/* Changed: bg-[#FDD835] -> bg-[#D4B59D] (Light Brown/Latte) */}
      <header className="bg-[#D4B59D] text-stone-800 pt-10 pb-16 px-6 rounded-b-[2.5rem] shadow-stone-200 shadow-xl z-10 relative">
        <div className="flex items-center justify-between mb-6">
           <div className="flex items-center gap-2">
             <div className="w-9 h-9 bg-white/40 rounded-xl flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                {/* Changed Icon to Bear */}
                <span className="text-xl">🐻</span>
             </div>
             {/* Changed Name to Bubu Ledger */}
             <h1 className="text-lg font-black tracking-wide text-stone-800">布布记账</h1>
           </div>
           
           {/* Dropdown & Arrow Selector */}
           <div className="flex items-center bg-white/40 rounded-xl p-0.5 border-2 border-white/50 backdrop-blur-md shadow-sm">
             <button onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-white/40 rounded-lg transition-colors text-stone-700">
                <ChevronLeft size={18} strokeWidth={2.5}/>
             </button>
             
             <div className="flex items-center px-1 gap-0.5">
                {/* Year Select */}
                <div className="relative group">
                    <select 
                        value={currentDate.getFullYear()} 
                        onChange={handleYearChange}
                        className="appearance-none bg-transparent text-stone-800 font-black text-sm py-1 pl-2 pr-4 cursor-pointer focus:outline-none"
                    >
                        {years.map(y => (
                            <option key={y} value={y} className="text-gray-900">{y}年</option>
                        ))}
                    </select>
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-stone-600">
                        <ChevronDown size={12} strokeWidth={3} />
                    </span>
                </div>

                {/* Month Select */}
                <div className="relative group">
                    <select 
                        value={currentDate.getMonth() + 1} 
                        onChange={handleMonthChange}
                        className="appearance-none bg-transparent text-stone-800 font-black text-sm py-1 pl-1 pr-4 cursor-pointer focus:outline-none"
                    >
                        {months.map(m => (
                            <option key={m} value={m} className="text-gray-900">{m}月</option>
                        ))}
                    </select>
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-stone-600">
                        <ChevronDown size={12} strokeWidth={3} />
                    </span>
                </div>
             </div>

             <button onClick={() => changeMonth(1)} className="p-1.5 hover:bg-white/40 rounded-lg transition-colors text-stone-700">
                <ChevronRight size={18} strokeWidth={2.5}/>
             </button>
           </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1 bg-white/20 py-3 rounded-2xl border border-white/20">
                <p className="text-stone-700/70 text-xs font-bold">本月收入</p>
                <p className="text-lg font-black tabular-nums text-stone-800">¥{stats.income.toFixed(0)}</p>
            </div>
             <div className="space-y-1 bg-white/20 py-3 rounded-2xl border border-white/20">
                <p className="text-stone-700/70 text-xs font-bold">本月支出</p>
                <p className="text-lg font-black tabular-nums text-stone-800">¥{stats.expense.toFixed(0)}</p>
            </div>
             <div className="space-y-1 bg-white/20 py-3 rounded-2xl border border-white/20">
                <p className="text-stone-700/70 text-xs font-bold">结余</p>
                <p className="text-lg font-black tabular-nums text-stone-800">¥{stats.balance.toFixed(0)}</p>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 -mt-10 px-4 pb-24 overflow-y-auto no-scrollbar z-20">
        
        {currentTab === 'home' && (
          <div className="space-y-4">
            {groupedBills.length === 0 ? (
                <div className="bg-white/80 rounded-[2rem] p-10 text-center text-stone-400 shadow-sm mt-8 border border-stone-100">
                    {/* Changed empty icon to Honey Pot */}
                    <p className="mb-4 text-5xl opacity-50">🍯</p>
                    <p className="font-medium">本月还没有记账哦</p>
                    <p className="text-xs mt-2 text-stone-300">快去记录美好的生活吧</p>
                </div>
            ) : (
                groupedBills.map((group, idx) => (
                <div key={idx} className="bg-white rounded-[2rem] shadow-sm shadow-stone-200/50 border border-stone-50 overflow-hidden">
                    <div className="bg-[#FAF6F3] px-5 py-3 flex justify-between items-center border-b border-stone-100">
                        <span className="text-xs font-black text-stone-500 tracking-wider">{group.date}</span>
                    </div>
                    <div>
                        {group.bills.map(bill => (
                            <div key={bill.id} className="group flex items-center justify-between p-4 border-b border-stone-50 last:border-0 hover:bg-stone-50 transition-colors cursor-pointer" onClick={() => handleEditBill(bill)}>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-[1rem] bg-[#F5EBE0] flex items-center justify-center text-2xl border border-stone-100">
                                        {getIcon(bill.category, bill.type)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-stone-700">{bill.category}</p>
                                        <p className="text-xs text-stone-400 font-medium">{bill.remark || '无备注'}</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-0.5">
                                    <span className={`font-black text-base tabular-nums ${bill.type === 'income' ? 'text-[#8BC34A]' : 'text-stone-700'}`}>
                                        {bill.type === 'income' ? '+' : '-'}{bill.amount.toFixed(2)}
                                    </span>
                                    {/* Action Buttons */}
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteBill(bill.id); }}
                                        className="text-stone-300 hover:text-[#FF8A65] transition-colors p-1"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                ))
            )}
          </div>
        )}

        {currentTab === 'stats' && (
            <ChartsSection bills={bills} currentMonth={currentDate} />
        )}

      </main>

      {/* Floating Action Button */}
      {/* Kept Teal color as it fits well with the brown/cute theme (Choco Mint) */}
      <button
        onClick={() => { setEditingBill(null); setIsModalOpen(true); }}
        className="fixed bottom-24 right-6 w-16 h-16 bg-[#26A69A] rounded-[1.5rem] shadow-xl shadow-teal-200/60 flex items-center justify-center text-white z-30 active:scale-95 transition-all hover:-translate-y-1 border-4 border-white"
      >
        <Plus size={32} strokeWidth={3} />
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-stone-100 flex items-center justify-around pb-safe pt-2 h-20 z-40 rounded-t-[2rem] shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)]">
        <button
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${currentTab === 'home' ? 'text-[#5D4037]' : 'text-stone-300'}`}
        >
          {/* Changed Active BG to Light Beige */}
          <div className={`p-1.5 rounded-xl transition-all ${currentTab === 'home' ? 'bg-[#F5EBE0]' : 'bg-transparent'}`}>
             <Wallet size={24} strokeWidth={currentTab === 'home' ? 2.5 : 2} className={currentTab === 'home' ? 'fill-current' : ''} />
          </div>
          <span className="text-[11px] font-bold">明细</span>
        </button>
        
        <button
          onClick={() => setCurrentTab('stats')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${currentTab === 'stats' ? 'text-[#5D4037]' : 'text-stone-300'}`}
        >
           {/* Changed Active BG to Light Beige */}
           <div className={`p-1.5 rounded-xl transition-all ${currentTab === 'stats' ? 'bg-[#F5EBE0]' : 'bg-transparent'}`}>
            <PieIcon size={24} strokeWidth={currentTab === 'stats' ? 2.5 : 2} className={currentTab === 'stats' ? 'fill-current' : ''} />
          </div>
          <span className="text-[11px] font-bold">图表</span>
        </button>
      </nav>

      {/* Add Bill Modal */}
      <AddBillModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingBill(null); }}
        onSave={handleSaveBill}
        initialData={editingBill}
      />
    </div>
  );
}

export default App;