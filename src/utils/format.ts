export const formatTime = (time: string): string => {
  return time;
};

export const calculateDuration = (startTime: string, endTime: string): number => {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  return (endHour * 60 + endMin - startHour * 60 - startMin) / 60;
};

export const getRemainingMinutes = (startTime: string, endTime: string): number => {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [endHour, endMin] = endTime.split(':').map(Number);
  const endMinutes = endHour * 60 + endMin;
  return Math.max(0, endMinutes - currentMinutes);
};

export const formatDuration = (hours: number): string => {
  if (hours < 1) {
    return `${Math.round(hours * 60)}分钟`;
  }
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  if (minutes === 0) {
    return `${wholeHours}小时`;
  }
  return `${wholeHours}小时${minutes}分钟`;
};

export const getPerformanceStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回',
    ongoing: '进行中',
    completed: '已结束',
  };
  return statusMap[status] || status;
};

export const getCategoryText = (category: string): string => {
  const categoryMap: Record<string, string> = {
    music: '音乐类',
    performance: '行为艺术类',
    painting: '绘画类',
  };
  return categoryMap[category] || category;
};

export const getCategoryColor = (category: string): string => {
  const colorMap: Record<string, string> = {
    music: 'text-music',
    performance: 'text-yellow-600',
    painting: 'text-painting',
  };
  return colorMap[category] || 'text-gray-600';
};

export const getCategoryBgColor = (category: string): string => {
  const colorMap: Record<string, string> = {
    music: 'bg-music',
    performance: 'bg-performance',
    painting: 'bg-painting',
  };
  return colorMap[category] || 'bg-gray-500';
};

export const generateDateOptions = (days: number = 7): { date: string; label: string; weekday: string }[] => {
  const options = [];
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = weekdays[date.getDay()];

    let label = `${month}月${day}日`;
    if (i === 0) label = '今天';
    else if (i === 1) label = '明天';
    else if (i === 2) label = '后天';

    options.push({ date: dateStr, label, weekday });
  }

  return options;
};

export const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};
