import { useAppStore, getFilteredPerformances } from '../../store/useAppStore';
import { generateDateOptions } from '../../utils/format';
import PerformanceCard from './PerformanceCard';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

interface TimelineViewProps {
  title?: string;
}

export default function TimelineView({ title = '表演排期' }: TimelineViewProps) {
  const state = useAppStore();
  const { selectedDate, setSelectedDate, selectedTimeSlot, setSelectedTimeSlot } = useAppStore();
  const dateScrollRef = useRef<HTMLDivElement>(null);

  const dateOptions = generateDateOptions(14);
  const filteredPerformances = getFilteredPerformances(state);

  const timeSlots = [
    { value: 'all', label: '全部' },
    { value: 'morning', label: '上午 (6-12点)' },
    { value: 'afternoon', label: '下午 (12-18点)' },
    { value: 'evening', label: '晚上 (18-24点)' },
  ];

  const scrollDates = (direction: 'left' | 'right') => {
    if (dateScrollRef.current) {
      const scrollAmount = 200;
      dateScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const ongoingPerformances = filteredPerformances.filter((p) => p.status === 'ongoing');
  const upcomingPerformances = filteredPerformances.filter((p) => p.status === 'approved');
  const pendingPerformances = filteredPerformances.filter((p) => p.status === 'pending');

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <h2 className="font-serif font-bold text-xl text-gray-900 mb-4">{title}</h2>

          <div className="relative">
            <button
              onClick={() => scrollDates('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50"
            >
              <ChevronLeft size={18} />
            </button>
            <div
              ref={dateScrollRef}
              className="flex gap-2 overflow-x-auto py-2 px-10 scrollbar-hide"
              style={{ scrollbarWidth: 'none' }}
            >
              {dateOptions.map((option) => {
                const isActive = selectedDate === option.date;
                return (
                  <button
                    key={option.date}
                    onClick={() => setSelectedDate(option.date)}
                    className={`flex-shrink-0 flex flex-col items-center px-4 py-2.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-xs opacity-80">{option.weekday}</span>
                    <span className="font-semibold">{option.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => scrollDates('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex gap-2 mt-4">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                onClick={() => setSelectedTimeSlot(slot.value as any)}
                className={`px-4 py-1.5 rounded-lg text-sm transition-all ${
                  selectedTimeSlot === slot.value
                    ? 'bg-secondary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {slot.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {ongoingPerformances.length > 0 && (
          <div className="mb-8">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 mb-4">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              正在进行 ({ongoingPerformances.length})
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {ongoingPerformances.map((perf) => (
                <PerformanceCard key={perf.id} performance={perf} />
              ))}
            </div>
          </div>
        )}

        {upcomingPerformances.length > 0 && (
          <div className="mb-8">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 mb-4">
              <Clock size={16} className="text-blue-500" />
              即将开始 ({upcomingPerformances.length})
            </h3>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
              <div className="space-y-6">
                {upcomingPerformances.map((perf, index) => (
                  <div key={perf.id} className="relative pl-14 animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className="absolute left-4 top-6 w-4 h-4 rounded-full bg-primary-500 border-4 border-white shadow" />
                    <PerformanceCard performance={perf} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {pendingPerformances.length > 0 && state.userRole === 'artist' && (
          <div className="mb-8">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 mb-4">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              待审核 ({pendingPerformances.length})
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {pendingPerformances.map((perf) => (
                <PerformanceCard key={perf.id} performance={perf} />
              ))}
            </div>
          </div>
        )}

        {filteredPerformances.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Clock size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">暂无表演</h3>
            <p className="text-sm text-gray-400">选择其他日期或时段看看吧</p>
          </div>
        )}
      </div>
    </div>
  );
}
