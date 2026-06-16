## 1. 架构设计

```mermaid
graph TD
    A["前端应用 (React + Vite)"] --> B["状态管理 (Zustand)"]
    A --> C["路由管理 (React Router)"]
    A --> D["UI组件库 (Tailwind CSS + 自定义组件"]
    A --> E["图表库 (Recharts)"]
    A --> F["图标库 (Lucide React)"]
    A --> G["模拟数据 (Mock Data)"]
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: Tailwind CSS 3
- **状态管理**: Zustand
- **路由管理**: React Router DOM 6
- **图表库**: Recharts
- **图标库**: Lucide React
- **后端**: 无后端，使用 Mock 数据模拟
- **地图方案**: 使用 SVG/CSS 模拟地图展示（无需真实地图 API）

## 3. 路由定义

| 路由 | 页面 | 描述 |
|------|------|------|
| / | 首页地图 | 城市表演点位地图展示 |
| /schedule | 时间轴排期 | 表演时间轴与排期列表 |
| /artist | 艺人中心 | 艺人点位申请与排期管理 |
| /artist/profile | 艺人主页 | 艺人个人主页 |
| /dashboard | 数据看板 | 数据统计与可视化 |
| /admin | 管理后台 | 管理员审核与系统管理 |

## 4. 数据模型

### 4.1 表演点位 (PerformanceSpot)
```typescript
interface PerformanceSpot {
  id: string;
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  type: 'music' | 'performance' | 'painting';
  status: 'available' | 'occupied' | 'maintenance';
  capacity: number;
}
```

### 4.2 艺人 (Artist)
```typescript
interface Artist {
  id: string;
  name: string;
  avatar: string;
  type: string;
  description: string;
  followers: number;
  rating: number;
  reviewCount: number;
  videos: string[];
  tags: string[];
}
```

### 4.3 表演排期 (Performance)
```typescript
interface Performance {
  id: string;
  artistId: string;
  spotId: string;
  date: string;
  startTime: string;
  endTime: string;
  type: string;
  category: 'music' | 'performance' | 'painting';
  status: 'pending' | 'approved' | 'rejected' | 'ongoing' | 'completed';
  equipment: string[];
  description: string;
  likes: number;
}
```

### 4.4 评价 (Review)
```typescript
interface Review {
  id: string;
  performanceId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  content: string;
  createdAt: string;
  likes: number;
}
```

### 4.5 打赏 (Tip)
```typescript
interface Tip {
  id: string;
  performanceId: string;
  userId: string;
  amount: number;
  flowerType: string;
  message: string;
  createdAt: string;
}
```

## 5. 项目目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/         # 布局组件
│   ├── Map/            # 地图相关组件
│   ├── Performance/    # 表演相关组件
│   ├── Artist/         # 艺人相关组件
│   ├── Dashboard/    # 数据看板组件
│   └── UI/             # 基础UI组件
├── pages/               # 页面组件
│   ├── Home.tsx
│   ├── Schedule.tsx
│   ├── ArtistCenter.tsx
│   ├── ArtistProfile.tsx
│   ├── Dashboard.tsx
│   └── Admin.tsx
├── store/               # 状态管理
│   └── useStore.ts
├── data/                # Mock 模拟数据
│   ├── spots.ts
│   ├── artists.ts
│   ├── performances.ts
│   └── reviews.ts
├── utils/               # 工具函数
│   ├── date.ts
│   └── format.ts
├── types/               # TypeScript 类型定义
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 核心组件说明

### 6.1 地图实现方案
由于不依赖真实地图服务，使用 SVG 绘制简化城市地图，点位用自定义图标标注，支持缩放和交互。

### 6.2 状态管理
使用 Zustand 管理全局状态：
- 当前用户角色
- 当前选中的表演/艺人
- 筛选条件
- 收藏列表

### 6.3 角色切换机制
通过顶部角色切换器快速切换视角，不同角色展示不同菜单和功能权限。
