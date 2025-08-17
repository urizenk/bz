# 泵组信号数据可视化方案

## 1. 概述

本方案基于ECharts和React技术栈，设计了一套完整的泵组信号数据可视化系统。方案包括实时监控、历史趋势分析、告警展示和数据对比等功能，帮助用户直观了解泵组运行状态。

## 2. 技术栈

- **前端框架**：React 18.2.0
- **UI组件库**：Ant Design 5.9.0
- **可视化库**：ECharts 5.4.3 + echarts-for-react 3.0.2
- **数据请求**：Axios
- **日期处理**：Day.js
- **工具函数**：Lodash

## 3. 页面布局设计

### 3.1 主仪表盘

```
+---------------------------------------------------+
| 导航栏 (泵组选择、时间范围、系统设置)              |
+------------+-------------+------------------------+
| 泵组状态   | 关键指标    | 告警统计               |
| 概览卡片   | 实时监控    | (最近24小时/本周/本月) |
+------------+-------------+------------------------+
|                                                |
|            多泵组信号数据对比图表               |
|                                                |
+------------------------------------------------+
|                                                |
|            单泵组多信道数据趋势图表             |
|                                                |
+------------------------------------------------+
| 告警记录表格 (可筛选、可分页)                   |
+------------------------------------------------+
```

## 4. 核心可视化功能

### 4.1 实时数据监控

- **实现方式**：使用ECharts的折线图或面积图，结合定时器定期从后端获取最新数据
- **数据更新**：每2秒更新一次实时数据
- **图表特性**：
  - 动态追加新数据点
  - 自动滚动X轴
  - 显示最近N个数据点(可配置)
  - 数据点悬停显示详细信息
- **代码示例**：
```tsx
import React, { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import axios from 'axios';

export const RealTimeChart = ({ pumpId, channelId }) => {
  const chartRef = useRef(null);
  const data = useRef([]);
  const maxPoints = 100; // 最多显示100个数据点

  // 初始化图表配置
  const getOption = () => ({
    title: { text: '实时数据监控' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'time', name: '时间' },
    yAxis: { type: 'value', name: '数值' },
    series: [{
      name: '信号值',
      type: 'line',
      data: data.current,
      smooth: true,
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 6
    }]
  });

  // 定时获取数据
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await axios.get(`/api/pump-data/realtime`, {
          params: { pumpId, channelId }
        });
        const newData = res.data.map(item => [item.collectTime, item.value]);
        
        // 更新数据
        data.current = [...data.current, ...newData].slice(-maxPoints);
        
        // 更新图表
        if (chartRef.current) {
          const chart = chartRef.current.getEchartsInstance();
          chart.setOption({
            series: [{
              data: data.current
            }]
          });
        }
      } catch (error) {
        console.error('获取实时数据失败:', error);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [pumpId, channelId]);

  return <ReactECharts ref={chartRef} option={getOption()} style={{ height: '400px' }} />;
};
```

### 4.2 历史数据趋势分析

- **实现方式**：使用ECharts的折线图或面积图，支持时间范围选择和数据聚合
- **时间范围选择**：支持1小时、6小时、24小时、7天、30天等时间范围
- **数据聚合**：根据时间范围自动调整聚合粒度(分钟/小时/天)
- **图表交互**：
  - 缩放和平移
  - 时间范围选择器
  - 数据导出功能
  - 多Y轴展示不同单位的数据

### 4.3 多泵组/多信道数据对比

- **实现方式**：使用ECharts的多系列折线图或雷达图
- **对比模式**：
  - 同一泵组的多个信道对比
  - 不同泵组的同一信道对比
  - 不同泵组的多个信道对比
- **图表特性**：
  - 图例开关控制系列显示/隐藏
  - 自定义Y轴范围
  - 数据点标记异常值

### 4.4 告警信息可视化

- **实现方式**：结合ECharts的标记点/标记线和表格组件
- **可视化形式**：
  - 在趋势图表中标记告警点
  - 告警统计饼图/柱状图
  - 告警事件时间轴
- **告警级别**：根据严重程度使用不同颜色(警告-黄色，错误-红色)

### 4.5 泵组状态概览

- **实现方式**：使用Ant Design的卡片组件和仪表盘组件
- **展示内容**：
  - 泵组运行状态(正常/警告/错误)
  - 关键指标当前值和变化趋势
  - 运行时间统计
  - 最近告警信息

## 5. 数据处理与优化

### 5.1 数据降采样
- 对于大范围时间查询，使用降采样减少数据点数量
- 根据时间范围自动选择合适的采样间隔

### 5.2 数据缓存
- 缓存历史查询结果，减少重复请求
- 实现数据预加载机制，提高用户体验

### 5.3 异常值处理
- 识别并标记异常数据点
- 提供异常数据过滤选项

## 6. 响应式设计

- 适配不同尺寸的屏幕(桌面端、平板、手机)
- 在小屏幕设备上优化布局和交互

## 7. 部署与集成

### 7.1 前端部署
- 构建优化：代码分割、压缩
- 静态资源CDN加速
- 缓存策略配置

### 7.2 后端集成
- API接口设计规范
- 数据格式约定
- 权限控制

## 8. 扩展功能

- **数据导出**：支持导出图表数据为CSV/PDF格式
- **自定义仪表盘**：允许用户创建和保存自定义仪表盘
- **告警配置**：允许用户设置告警阈值和通知方式
- **预测分析**：集成机器学习模型进行故障预测