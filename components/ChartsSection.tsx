import React, { useMemo, useState } from 'react';
import { Bill } from '../types';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface ChartsSectionProps {
  bills: Bill[];
  currentMonth: Date;
}

// Pastel Colors Palette
const COLORS = ['#FFAB91', '#FFCC80', '#FFF59D', '#A5D6A7', '#80CBC4', '#9FA8DA', '#B39DDB', '#F48FB1'];
const INCOME_COLORS = ['#C5E1A5', '#AED581', '#81C784', '#4DB6AC', '#26A69A'];

const ChartsSection: React.FC<ChartsSectionProps> = ({ bills, currentMonth }) => {
  const [viewScope, setViewScope] = useState<'month' | 'year'>('month');

  // Filter bills based on scope (Month vs Year)
  const filteredBills = useMemo(() => {
    return bills.filter(b => {
      const d = new Date(b.timestamp);
      const sameYear = d.getFullYear() === currentMonth.getFullYear();
      if (viewScope === 'year') {
        return sameYear;
      } else {
        return sameYear && d.getMonth() === currentMonth.getMonth();
      }
    });
  }, [bills, currentMonth, viewScope]);

  // Data for Expense Pie Chart
  const expenseData = useMemo(() => {
    const expenses = filteredBills.filter(b => b.type === 'expense');
    const categoryMap: Record<string, number> = {};
    
    expenses.forEach(b => {
      categoryMap[b.category] = (categoryMap[b.category] || 0) + b.amount;
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredBills]);

  // Data for Income Pie Chart
  const incomeData = useMemo(() => {
    const incomes = filteredBills.filter(b => b.type === 'income');
    const categoryMap: Record<string, number> = {};
    
    incomes.forEach(b => {
      categoryMap[b.category] = (categoryMap[b.category] || 0) + b.amount;
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredBills]);

  // Data for Bar Chart (Trend)
  const trendData = useMemo(() => {
    const data = [];

    if (viewScope === 'month') {
        // Daily breakdown (1..31)
        const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
        for (let i = 1; i <= daysInMonth; i++) {
            const dayBills = filteredBills.filter(b => new Date(b.timestamp).getDate() === i);
            const income = dayBills.filter(b => b.type === 'income').reduce((sum, b) => sum + b.amount, 0);
            const expense = dayBills.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.amount, 0);
            
            if (income > 0 || expense > 0) {
                data.push({ name: `${i}日`, income, expense, sortKey: i });
            }
        }
    } else {
        // Monthly breakdown (1..12)
        for (let i = 0; i < 12; i++) {
            const monthBills = filteredBills.filter(b => new Date(b.timestamp).getMonth() === i);
            const income = monthBills.filter(b => b.type === 'income').reduce((sum, b) => sum + b.amount, 0);
            const expense = monthBills.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.amount, 0);

            if (income > 0 || expense > 0) {
                data.push({ name: `${i + 1}月`, income, expense, sortKey: i });
            }
        }
    }
    return data.sort((a, b) => a.sortKey - b.sortKey);
  }, [filteredBills, currentMonth, viewScope]);

  // Calculate totals for summary text
  const totalIncome = filteredBills.filter(b => b.type === 'income').reduce((sum, b) => sum + b.amount, 0);
  const totalExpense = filteredBills.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.amount, 0);

  if (bills.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-stone-400 bg-white rounded-[2rem] shadow-sm border border-stone-100 p-6">
        <p>暂无数据，快去记一笔吧</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      
      {/* Scope Toggle */}
      <div className="flex justify-center">
        <div className="bg-stone-100 p-1.5 rounded-2xl flex text-sm font-bold shadow-inner">
            <button 
                onClick={() => setViewScope('month')} 
                className={`px-6 py-2 rounded-xl transition-all ${viewScope === 'month' ? 'bg-white shadow-sm text-[#8D6E63]' : 'text-stone-400 hover:text-stone-600'}`}
            >
                月度
            </button>
            <button 
                onClick={() => setViewScope('year')} 
                className={`px-6 py-2 rounded-xl transition-all ${viewScope === 'year' ? 'bg-white shadow-sm text-[#8D6E63]' : 'text-stone-400 hover:text-stone-600'}`}
            >
                年度
            </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
         <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-stone-100">
            <p className="text-xs text-stone-400 font-bold mb-1">{viewScope === 'month' ? '本月' : '本年'}总收入</p>
            <p className="text-xl font-black text-[#8BC34A]">¥{totalIncome.toFixed(2)}</p>
         </div>
         <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-stone-100">
            <p className="text-xs text-stone-400 font-bold mb-1">{viewScope === 'month' ? '本月' : '本年'}总支出</p>
            <p className="text-xl font-black text-[#FF7043]">¥{totalExpense.toFixed(2)}</p>
         </div>
      </div>

      {/* Trend Chart */}
      <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-stone-100">
        <h3 className="text-sm font-black text-stone-700 mb-5 pl-3 border-l-[6px] border-[#26A69A] rounded-sm">
          {viewScope === 'month' ? '每日' : '每月'}收支趋势
        </h3>
        <div className="h-64 w-full">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#A8A29E', fontWeight: 'bold' }} 
                    interval={0}
                />
                <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#A8A29E' }}
                />
                <Tooltip 
                    cursor={{ fill: '#F5EBE0' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)', fontWeight: 'bold', color: '#57534E' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 'bold' }}/>
                <Bar dataKey="expense" name="支出" fill="#FFAB91" radius={[6, 6, 0, 0]} maxBarSize={24} />
                <Bar dataKey="income" name="收入" fill="#A5D6A7" radius={[6, 6, 0, 0]} maxBarSize={24} />
                </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-stone-300 text-sm font-medium">暂无数据</div>
          )}
        </div>
      </div>

      {/* Expense Pie Chart */}
      <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-stone-100">
        <h3 className="text-sm font-black text-stone-700 mb-5 pl-3 border-l-[6px] border-[#FFCC80] rounded-sm">
           {viewScope === 'month' ? '本月' : '本年'}支出构成
        </h3>
        {expenseData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={6}
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                     formatter={(value: number) => `¥${value.toFixed(2)}`}
                     contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)', fontWeight: 'bold', color: '#57534E' }}
                />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#78716C' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
            <div className="h-64 flex items-center justify-center text-stone-300 text-sm font-medium">
                暂无支出
            </div>
        )}
      </div>

       {/* Income Pie Chart */}
       <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-stone-100">
        <h3 className="text-sm font-black text-stone-700 mb-5 pl-3 border-l-[6px] border-[#C5E1A5] rounded-sm">
           {viewScope === 'month' ? '本月' : '本年'}收入构成
        </h3>
        {incomeData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={incomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={6}
                >
                  {incomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={INCOME_COLORS[index % INCOME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                     formatter={(value: number) => `¥${value.toFixed(2)}`}
                     contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px -5px rgba(0,0,0,0.1)', fontWeight: 'bold', color: '#57534E' }}
                />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#78716C' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
            <div className="h-64 flex items-center justify-center text-stone-300 text-sm font-medium">
                暂无收入
            </div>
        )}
      </div>
    </div>
  );
};

export default ChartsSection;