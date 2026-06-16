import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, MapPin, Check, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { spots } from '../../data/spots';
import { getCategoryBgColor } from '../../utils/format';

interface CalendarViewProps {
  artistId?: string;
}

export default function CalendarView({ artistId }: CalendarViewProps) {
  const { performances } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const getPerformancesForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return performances.filter((p) => {
      if (artistId && p.artistId !== artistId) return false;
      return p.date === dateStr && p.status !== 'rejected';
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      ongoing: 'bg-green-500',
      approved: 'bg-blue-500',
      pending: 'bg-yellow-500',
      completed: 'bg-gray-400',
    };
    return colors[status] || 'bg-gray-300';
  };

  const days: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const today = new Date();
  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-serif font-bold text-xl text-gray-900">
          {year}年{month + 1}月
        </h3>
        <div className="flex gap-2">
          <button
            onClick={prevMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-sm text-gray-400 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const dayPerformances = getPerformancesForDate(day);
          const hasPerformances = dayPerformances.length > 0;
          const todayClass = isToday(day)
            ? 'bg-primary-500 text-white font-bold'
            : 'text-gray-700 hover:bg-gray-50';

          return (
            <div
              key={day}
              className={`aspect-square rounded-lg flex flex-col items-center justify-start p-1 cursor-pointer transition-colors ${todayClass}`}
            >
              <span className="text-sm">{day}</span>
              {hasPerformances && (
                <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                  {dayPerformances.slice(0, 3).map((perf) => (
                    <div
                      key={perf.id}
                      className={`w-1.5 h-1.5 rounded-full ${getStatusColor(perf.status)}`}
                      title={perf.type}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-gray-500">进行中</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-xs text-gray-500">已批准</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-xs text-gray-500">待审核</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-gray-400" />
          <span className="text-xs text-gray-500">已结束</span>
        </div>
      </div>
    </div>
  );
}
