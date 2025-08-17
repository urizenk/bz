# 设计文档

## 概述

泵组数字孪生智慧监控平台采用前后端分离的架构设计，前端使用React + TypeScript + Ant Design + ECharts技术栈构建响应式Web界面，后端使用Spring Boot + MyBatis Plus + 时序数据库技术栈。系统通过TCP/Modbus协议与泵组设备通信，实现实时数据采集、处理、存储和可视化展示，提供数字孪生、历史分析、智能诊断、辅助决策四大核心功能模块。

### 核心设计原则

1. **高可用性**：支持7x24小时不间断运行
2. **实时性**：数据延迟不超过1秒
3. **可扩展性**：支持水平扩展和多设备接入
4. **可维护性**：模块化设计，便于维护和升级
5. **安全性**：数据传输和存储安全保障

## 架构

### 系统架构图

```mermaid
graph TB
    subgraph "设备层"
        D1[工业设备1]
        D2[工业设备2]
        DN[工业设备N]
    end
    
    subgraph "通信层"
        TCP[TCP协议]
        MODBUS[Modbus协议]
    end
    
    subgraph "应用层"
        subgraph "后端服务"
            DC[数据采集服务]
            DP[数据处理服务]
            AS[告警服务]
            API[API网关]
            WS[WebSocket服务]
        end
        
        subgraph "前端应用"
            UI[React前端]
            COMP[可视化组件]
        end
    end
    
    subgraph "数据层"
        TSDB[(时序数据库<br/>InfluxDB)]
        RDB[(关系数据库<br/>MySQL)]
        REDIS[(缓存<br/>Redis)]
    end
    
    D1 --> TCP
    D2 --> MODBUS
    DN --> TCP
    TCP --> DC
    MODBUS --> DC
    DC --> DP
    DP --> TSDB
    DP --> AS
    AS --> RDB
    DP --> REDIS
    API --> RDB
    API --> TSDB
    WS --> REDIS
    UI --> API
    UI --> WS
```

### 前端架构设计

```mermaid
graph TB
    subgraph "前端应用架构"
        subgraph "页面层"
            MAIN[主页面]
            DIGITAL[数字孪生平台]
            HISTORY[历史曲线平台]
            DIAGNOSIS[智能诊断平台]
            DECISION[辅助决策平台]
        end
        
        subgraph "组件层"
            RING[环形进度条组件]
            WAVEFORM[波形组件]
            SPECTRUM[频谱组件]
            PIPELINE[管道侧面图组件]
            TRAJECTORY[轴心轨迹组件]
            ALARM[告警组件]
            CONFIG[配置组件]
        end
        
        subgraph "服务层"
            API_SERVICE[API服务]
            WS_SERVICE[WebSocket服务]
            DATA_SERVICE[数据处理服务]
        end
        
        subgraph "状态管理"
            STORE[Redux Store]
        end
    end
```

## 组件和接口

### 核心前端组件

#### 1. 环形进度条组件 (CircularProgress)
- **功能**：显示功率、转速等关键参数的实时数值和百分比
- **属性**：
  - `value`: 当前数值
  - `percentage`: 百分比
  - `unit`: 单位（kw, rpm等）
  - `color`: 进度条颜色
  - `size`: 组件大小

#### 2. 信道波形组件 (WaveformChart)
- **功能**：显示时域波形数据
- **属性**：
  - `data`: 波形数据数组
  - `timeRange`: 时间范围
  - `amplitude`: 振幅范围
  - `color`: 波形颜色
  - `realtime`: 是否实时更新

#### 3. 信道频谱组件 (SpectrumChart)
- **功能**：显示频域分析数据
- **属性**：
  - `data`: 频谱数据数组
  - `frequencyRange`: 频率范围
  - `amplitudeRange`: 振幅范围
  - `peakMarkers`: 峰值标记
  - `color`: 频谱颜色

#### 4. 管道侧面图组件 (PipelineView)
- **功能**：动态显示设备连接状态和管道布局
- **属性**：
  - `devices`: 设备列表
  - `connections`: 连接状态
  - `layout`: 管道布局配置

#### 5. 轴心轨迹组件 (OrbitTrajectory)
- **功能**：显示设备运行轨迹
- **属性**：
  - `trajectoryData`: 轨迹数据
  - `centerPoint`: 中心点坐标
  - `scale`: 缩放比例

#### 6. 设置块组件 (ConfigPanel)
- **功能**：系统参数配置界面
- **属性**：
  - `configType`: 配置类型（测点配置/系统配置）
  - `configData`: 配置数据
  - `onSave`: 保存回调函数

### 后端API接口设计

#### 1. 设备数据接口
```typescript
// 获取实时设备数据
GET /api/devices/realtime
Response: {
  power: { value: number, percentage: number },
  speed: { value: number, percentage: number },
  vibration: { [channel: string]: number },
  temperature: number,
  timestamp: string
}

// 获取历史数据
GET /api/devices/history?start={start}&end={end}&channels={channels}
Response: {
  data: Array<{
    timestamp: string,
    channel: string,
    value: number
  }>,
  total: number
}
```

#### 2. 频谱分析接口
```typescript
// 获取频谱数据
GET /api/spectrum/{channel}?timeRange={range}
Response: {
  frequencies: number[],
  amplitudes: number[],
  peaks: Array<{
    frequency: number,
    amplitude: number
  }>
}
```

#### 3. 告警管理接口
```typescript
// 获取告警列表
GET /api/alarms?page={page}&size={size}&type={type}
Response: {
  alarms: Array<{
    id: string,
    level: string,
    unit: string,
    content: string,
    occurTime: string,
    recoverTime?: string
  }>,
  total: number
}

// 确认告警
POST /api/alarms/{id}/acknowledge
```

#### 4. 配置管理接口
```typescript
// 获取系统配置
GET /api/config
Response: {
  dataProcessing: {
    waveformDuration: number,
    fftDuration: number,
    outputInterval: number,
    refreshInterval: number,
    samplingFrequency: number
  },
  measurePoints: Array<{
    id: number,
    name: string,
    pointNumber: string,
    lowerLimit: number,
    alarmValue: number,
    shutdownValue: number
  }>,
  display: {
    waveformColor: string,
    spectrumColor: string,
    trajectoryColor: string
  }
}

// 更新系统配置
PUT /api/config
```

## 数据模型

### 1. 信道数据模型 (ChannelData)
```typescript
interface ChannelData {
  channelId: string;
  channelName: string;
  timestamp: Date;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'alarm';
}
```

### 2. 展示聚合模型 (DisplayAggregateModel)
```typescript
interface DisplayAggregateModel {
  power: {
    current: number;
    percentage: number;
    unit: string;
  };
  speed: {
    current: number;
    percentage: number;
    unit: string;
  };
  vibration: {
    [channelName: string]: {
      value: number;
      status: 'normal' | 'warning' | 'alarm';
      unit: string;
    };
  };
  temperature: number;
  lastUpdate: Date;
}
```

### 3. 频谱数据模型 (SpectrumData)
```typescript
interface SpectrumData {
  channelId: string;
  frequencies: number[];
  amplitudes: number[];
  peaks: Array<{
    frequency: number;
    amplitude: number;
    label?: string;
  }>;
  timestamp: Date;
}
```

### 4. 告警数据模型 (AlarmData)
```typescript
interface AlarmData {
  id: string;
  level: 'info' | 'warning' | 'critical';
  unitId: string;
  unitName: string;
  content: string;
  occurTime: Date;
  recoverTime?: Date;
  acknowledged: boolean;
  acknowledgedBy?: string;
}
```

## 错误处理

### 前端错误处理策略
1. **网络错误**：显示重试机制，自动重连WebSocket
2. **数据格式错误**：显示友好错误提示，记录错误日志
3. **组件渲染错误**：使用Error Boundary捕获并显示备用UI
4. **API调用错误**：统一错误处理，显示错误消息

### 后端错误处理策略
1. **设备通信错误**：自动重连机制，记录连接状态
2. **数据库错误**：事务回滚，错误日志记录
3. **数据处理错误**：跳过异常数据，继续处理后续数据
4. **API错误**：统一异常处理，返回标准错误格式

## 测试策略

### 前端测试
1. **单元测试**：使用Jest + React Testing Library测试组件
2. **集成测试**：测试组件间交互和数据流
3. **E2E测试**：使用Cypress测试完整用户流程
4. **性能测试**：测试大数据量下的渲染性能

### 后端测试
1. **单元测试**：使用JUnit测试业务逻辑
2. **集成测试**：测试数据库操作和外部接口
3. **压力测试**：测试高并发和大数据量处理能力
4. **设备模拟测试**：模拟设备数据进行端到端测试
   