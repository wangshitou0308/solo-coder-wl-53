import type { Review, Tip, AreaStats, CategoryStats, ArtistRanking, WordCloudItem } from '../types';

export const reviews: Review[] = [
  {
    id: 'review-1',
    performanceId: 'perf-1',
    artistId: 'artist-1',
    userName: '小明同学',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    rating: 5,
    content: '唱得太好听了！在广场上听完了一整段，声音很有磁性，选的歌也都是我喜欢的民谣。',
    createdAt: '2024-01-15 16:30',
    likes: 23,
  },
  {
    id: 'review-2',
    performanceId: 'perf-1',
    artistId: 'artist-1',
    userName: '城市漫步者',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    rating: 4,
    content: '周末路过人民广场，被歌声吸引住了。氛围很好，就是人有点多，挤不到前排。',
    createdAt: '2024-01-14 15:20',
    likes: 15,
  },
  {
    id: 'review-3',
    performanceId: 'perf-2',
    artistId: 'artist-3',
    userName: '文艺青年',
    userAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    rating: 5,
    content: '太神奇了！站了十分钟都没动过，小朋友们都看呆了。互动的时候很有耐心，点赞！',
    createdAt: '2024-01-13 17:00',
    likes: 45,
  },
  {
    id: 'review-4',
    performanceId: 'perf-3',
    artistId: 'artist-4',
    userName: '旅行的意义',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    rating: 5,
    content: '来上海旅游，画了一张速写留念，10分钟就画好了，特别像！很有纪念意义。',
    createdAt: '2024-01-12 14:30',
    likes: 32,
  },
  {
    id: 'review-5',
    performanceId: 'perf-5',
    artistId: 'artist-5',
    userName: '古典音乐迷',
    userAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop',
    rating: 5,
    content: '外滩的夜景配上小提琴演奏，简直是绝配！演奏水平很高，听得我都不想走了。',
    createdAt: '2024-01-11 21:00',
    likes: 67,
  },
];

export const tips: Tip[] = [
  {
    id: 'tip-1',
    performanceId: 'perf-1',
    artistId: 'artist-1',
    userName: '音乐爱好者',
    amount: 50,
    flowerType: '玫瑰',
    message: '唱得太好了！加油！',
    createdAt: '2024-01-15 15:30',
  },
  {
    id: 'tip-2',
    performanceId: 'perf-1',
    artistId: 'artist-1',
    userName: '路人甲',
    amount: 20,
    flowerType: '向日葵',
    message: '今天的歌声很治愈',
    createdAt: '2024-01-15 14:45',
  },
  {
    id: 'tip-3',
    performanceId: 'perf-2',
    artistId: 'artist-3',
    userName: '小朋友妈妈',
    amount: 30,
    flowerType: '郁金香',
    message: '孩子很喜欢，谢谢！',
    createdAt: '2024-01-15 16:00',
  },
];

export const areaStats: AreaStats[] = [
  { name: '黄浦区', utilization: 85, performances: 156 },
  { name: '静安区', utilization: 72, performances: 98 },
  { name: '徐汇区', utilization: 65, performances: 76 },
  { name: '浦东新区', utilization: 58, performances: 89 },
  { name: '长宁区', utilization: 45, performances: 54 },
  { name: '杨浦区', utilization: 52, performances: 67 },
];

export const categoryStats: CategoryStats[] = [
  { name: '音乐类', value: 45, color: '#2EC4B6' },
  { name: '行为艺术类', value: 32, color: '#FFD93D' },
  { name: '绘画类', value: 23, color: '#FF6B9D' },
];

export const artistRankings: ArtistRanking[] = [
  { rank: 1, artistId: 'artist-5', artistName: '小提琴手Anna', performances: 28, rating: 4.9 },
  { rank: 2, artistId: 'artist-1', artistName: '林小溪', performances: 24, rating: 4.8 },
  { rank: 3, artistId: 'artist-8', artistName: '魔术师Leo', performances: 22, rating: 4.9 },
  { rank: 4, artistId: 'artist-3', artistName: '苏菲', performances: 20, rating: 4.7 },
  { rank: 5, artistId: 'artist-2', artistName: '陈奕辰', performances: 18, rating: 4.9 },
  { rank: 6, artistId: 'artist-6', artistName: '默剧大师阿杰', performances: 16, rating: 4.8 },
  { rank: 7, artistId: 'artist-4', artistName: '墨先生', performances: 15, rating: 4.6 },
  { rank: 8, artistId: 'artist-7', artistName: '彩虹喷绘小李', performances: 12, rating: 4.5 },
];

export const wordCloudData: WordCloudItem[] = [
  { text: '好听', value: 120 },
  { text: '精彩', value: 98 },
  { text: '专业', value: 87 },
  { text: '治愈', value: 76 },
  { text: '感动', value: 65 },
  { text: '惊喜', value: 58 },
  { text: '有趣', value: 52 },
  { text: '厉害', value: 48 },
  { text: '浪漫', value: 43 },
  { text: '唯美', value: 38 },
  { text: '欢乐', value: 35 },
  { text: '艺术', value: 32 },
  { text: '氛围', value: 28 },
  { text: '创意', value: 25 },
  { text: '推荐', value: 22 },
];
