# 泵组数字孪生智慧测控平台 - 前端

基于原型图开发的工业监控系统前端界面，采用React + TypeScript + Ant Design + ECharts技术栈。

## 功能特性

### ✅ 已完成功能

1. **主界面布局**
   - 深蓝色渐变背景主题
   - 顶部导航栏（机组切换标签）
   - 左侧平台切换菜单
   - 右上角状态显示和退出功能

2. **数字孪生平台**
   - 3D管道系统可视化
   - 环形功率显示组件
   - 实时数据更新动画
   - 智能诊断模块交互

3. **历史曲线平台**
   - 历史数据查询界面
   - 时间范围选择
   - 信道数据和转速数据切换
   - 图表展示组件

4. **智能诊断平台**
   - 设备健康度显示
   - 故障预警统计
   - 维护建议展示

5. **辅助决策平台**
   - 决策建议列表
   - 优化效果统计
   - 决策评分展示

6. **系统设置**
   - 基本系统配置
   - 阈值设置管理
   - 用户管理功能

7. **交互功能**
   - 机组切换（1-4号机组 + 整体视图）
   - 平台路由切换
   - 确认退出对话框
   - 响应式设计

## 技术栈

- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Ant Design 5** - UI组件库
- **ECharts** - 图表可视化
- **React Router 6** - 路由管理
- **Sass** - 样式预处理
- **Vite** - 构建工具

## 项目结构

```
frontend/
├── src/
│   ├── components/
│   │   ├── layouts/
│   │   │   ├── MainLayout.tsx      # 主布局组件
│   │   │   └── MainLayout.scss     # 主布局样式
│   │   └── visualization/
│   │       ├── PipelineSystem.tsx  # 3D管道系统
│   │       ├── PowerDisplay.tsx    # 环形功率显示
│   │       └── ...                 # 其他可视化组件
│   ├── pages/
│   │   ├── Dashboard.tsx           # 数字孪生平台
│   │   ├── HistoryData.tsx         # 历史曲线平台
│   │   ├── DiagnosisPage.tsx       # 智能诊断平台
│   │   ├── DecisionPage.tsx        # 辅助决策平台
│   │   └── Settings.tsx            # 系统设置
│   ├── App.tsx                     # 应用入口
│   └── main.tsx                    # 主入口文件
├── package.json
└── vite.config.ts
```

## 安装和运行

### 1. 安装依赖
```bash
cd frontend
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

### 3. 构建生产版本
```bash
npm run build
```

## 界面预览

### 主界面特点
- **深蓝色科技感主题**：符合工业监控系统的专业感
- **3D管道可视化**：直观展示泵组连接关系
- **实时数据更新**：功率数据动态刷新
- **响应式布局**：适配不同屏幕尺寸

### 核心组件
1. **PipelineSystem** - 3D管道系统组件
2. **PowerDisplay** - 环形功率显示组件
3. **MainLayout** - 主布局和导航组件

## 数据模型

### 泵组数据结构
```typescript
interface PumpData {
  id: number;
  name: string;
  power: number;
  maxPower: number;
  status: 'normal' | 'warning' | 'error' | 'stopped';
  position: { x: number; y: number };
}
```

## 下一步开发计划

1. **后端API集成**
   - 实时数据接口对接
   - WebSocket连接实现
   - 历史数据查询API

2. **功能增强**
   - 频谱分析图表
   - 轴心轨迹组件
   - 告警管理系统
   - 数据导出功能

3. **性能优化**
   - 图表渲染优化
   - 数据缓存机制
   - 组件懒加载

## 注意事项

- 当前使用模拟数据，需要后端API支持
- 部分高级功能（如频谱分析）需要进一步开发
- 建议在Chrome浏览器中运行以获得最佳体验
