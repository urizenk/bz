# 独立组件设计文档

## 1. 圆形指标组件 (CircularIndicator)

### 功能描述
用于显示关键数值指标的圆形进度环组件，支持百分比和数值双重显示。

### 视觉设计
- **外观**: 圆形进度环，直径120px
- **进度环**: 
  - 背景环: 半透明灰色，宽度6px
  - 进度环: 根据类型显示不同颜色，宽度6px
  - 功率类型: 青色 (#00d4ff)
  - 转速类型: 橙色 (#ffa940)
- **中央区域**:
  - 百分比数值: 大字号，白色，粗体 (例如: 76.6%)
  - 具体数值: 中等字号，白色 (例如: 214.017kw)
  - 标签: 小字号，白色 (例如: "功率")

### 属性接口
```typescript
interface CircularIndicatorProps {
  value: number;           // 百分比值 (0-100)
  displayValue: string;    // 显示的具体数值
  unit: string;           // 单位
  label: string;          // 底部标签
  type: 'power' | 'speed'; // 类型，决定颜色
  size?: number;          // 尺寸，默认120px
}
```

## 2. 泵组单元组件 (PumpUnit)

### 功能描述
展示单个泵组的完整信息，包括电机、泵体、状态指示器和振动数据。

### 结构组成
1. **泵组编号标签**: 蓝色背景标签，显示编号(如"1#")
2. **电机部分**: 顶部灰色圆柱形电机图像
3. **RPM指示器**: 红色圆形边框，显示转速数值
4. **功率指示器**: 红色圆形边框，显示功率数值(仅部分泵组)
5. **立式泵体**: 中央白色立式泵体图像
6. **振动数据条**: 四条振动数据显示，位于设备周围
7. **连接线**: 连接泵体与主管道的蓝色管道

### 振动数据显示位置
- **电机下端X振动**: 电机右侧，水平橙色进度条
- **电机下端Y振动**: 电机下方，水平橙色进度条  
- **水导X振动**: 泵体右侧，水平青色进度条
- **水导Y振动**: 泵体下方，水平青色进度条

### 属性接口
```typescript
interface PumpUnitProps {
  unitNumber: number;                    // 泵组编号
  rpm: number;                          // 转速值
  power?: number;                       // 功率值(可选)
  vibrationData: {
    motorXVibration: number;            // 电机下端X振动
    motorYVibration: number;            // 电机下端Y振动  
    waterGuideXVibration: number;       // 水导X振动
    waterGuideYVibration: number;       // 水导Y振动
  };
  status: 'normal' | 'warning' | 'error'; // 运行状态
}
```

## 3. 振动进度条组件 (VibrationBar)

### 功能描述
显示振动数据的水平进度条，带有数值标签和单位。

### 视觉设计
- **进度条**: 
  - 背景: 半透明深灰色
  - 进度: 根据振动类型显示颜色
  - 高度: 8px，圆角4px
- **标签**:
  - 位置: 进度条上方或旁边
  - 内容: 振动名称 + 数值 + 单位
  - 字体: 12px，白色

### 颜色规则
- **电机振动**: 橙色 (#ffa940)
- **水导振动**: 青色 (#00d4ff)

### 属性接口  
```typescript
interface VibrationBarProps {
  label: string;        // 振动标签名称
  value: number;        // 振动数值
  unit: string;         // 单位 (通常是 mm/s)
  type: 'motor' | 'waterGuide'; // 振动类型
  maxValue?: number;    // 最大值，用于计算进度百分比
  position: 'top' | 'right' | 'bottom' | 'left'; // 标签位置
}
```

## 4. 平台菜单组件 (PlatformMenu)

### 功能描述
左侧垂直排列的功能平台入口菜单。

### 视觉设计
- **按钮样式**:
  - 背景: 半透明深蓝色 rgba(15, 25, 40, 0.8)
  - 边框: 1px 半透明白色边框
  - 圆角: 6px
  - 尺寸: 240px × 50px
  - 间距: 垂直间距10px

- **文字样式**:
  - 字体: 16px 微软雅黑
  - 颜色: 白色
  - 居中对齐

- **交互效果**:
  - 悬停: 背景变为蓝色，向右移动5px
  - 激活: 蓝色背景，蓝色边框，阴影效果

### 菜单项目
1. "数字孪生平台"
2. "历史曲线平台"  
3. "智能诊断平台"
4. "辅助决策平台"

### 属性接口
```typescript
interface PlatformMenuProps {
  activeItem?: string;                    // 当前激活项
  onItemClick: (item: string) => void;   // 点击回调
}
```

## 5. 指标设置面板组件 (IndicatorPanel)

### 功能描述
右侧设置面板，包含设备信息、显示控制和振动监测选项。

### 结构组成

#### 面板标题区域
- 标题: "指标显示设置"
- 字体: 18px 粗体白色

#### 设备信息区域
- 显示当前选中设备的详细参数
- 制造商、型号、额定功率等信息
- 运行状态和出厂日期

#### 显示控制区域
- "显示图标" 开关按钮
- "波形" 和 "频谱" 切换按钮

#### 振动监测选项
六个复选框，两列排布:
- 左列: 上导X振动、下导X振动、水导X振动
- 右列: 上导Y振动、下导Y振动、水导Y振动

### 属性接口
```typescript
interface IndicatorPanelProps {
  deviceInfo: {
    manufacturer: string;
    model: string;
    ratedPower: string;
    ratedVoltage: string;
    frequency: string;
    ratedCurrent: string;
    manufactureDate: string;
  };
  displaySettings: {
    showIcons: boolean;
    viewMode: 'waveform' | 'spectrum';
  };
  vibrationSettings: {
    upperXVibration: boolean;
    upperYVibration: boolean;
    lowerXVibration: boolean;  
    lowerYVibration: boolean;
    waterXVibration: boolean;
    waterYVibration: boolean;
  };
  onSettingsChange: (settings: any) => void;
}
```

## 6. 轴心轨迹图组件 (OrbitChart)

### 功能描述
显示泵组轴心运动轨迹的圆形图表组件。

### 视觉设计
- **图表区域**: 
  - 尺寸: 260px × 200px
  - 背景: 深色半透明
  - 边框: 半透明白色边框

- **轨迹显示**:
  - 坐标轴: 浅灰色十字线
  - 轨迹线: 青色曲线
  - 刻度标识: -200 到 200

- **标题**: "水导/反速" 白色文字

### 属性接口
```typescript
interface OrbitChartProps {
  title: string;           // 图表标题
  data: Array<{x: number, y: number}>; // 轨迹数据点
  range: number;          // 显示范围 (-range 到 +range)
  width?: number;         // 图表宽度
  height?: number;        // 图表高度
}
```