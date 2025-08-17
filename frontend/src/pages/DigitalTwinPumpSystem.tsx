import React, { useState, useEffect } from 'react';
import { Card, Typography, Switch, Checkbox, Progress } from 'antd';
import './DigitalTwinPumpSystem.scss';

const { Text } = Typography;

interface PumpSystemData {
  id: number;
  motorRpm: number;
  powerKw: number;
  status: 'normal' | 'warning' | 'error';
  pumpNumber: string;
}

interface VibrationData {
  name: string;
  value: number;
  max: number;
  unit: string;
  color: string;
}

const DigitalTwinPumpSystem: React.FC = () => {
  const [pumpsData, setPumpsData] = useState<PumpSystemData[]>([
    { id: 1, motorRpm: 120, powerKw: 100, status: 'normal', pumpNumber: '1#' },
    { id: 2, motorRpm: 120, powerKw: 95, status: 'normal', pumpNumber: '2#' },
    { id: 3, motorRpm: 100, powerKw: 80, status: 'warning', pumpNumber: '3#' },
    { id: 4, motorRpm: 0, powerKw: 0, status: 'error', pumpNumber: '4#' }
  ]);

  // 左侧数据显示
  const [leftPanelData, setLeftPanelData] = useState({
    efficiency: 86.45,
    power: 218,
    speed: 301.51
  });

  // 振动数据
  const [vibrationData, setVibrationData] = useState<VibrationData[]>([
    { name: '电机下端X振动', value: 1.2, max: 5.0, unit: 'mm/s', color: '#52c41a' },
    { name: '电机下端Y振动', value: 1.2, max: 5.0, unit: 'mm/s', color: '#faad14' },
    { name: '水导X振动', value: 0.6, max: 5.0, unit: 'mm/s', color: '#1890ff' },
    { name: '水导Y振动', value: 0.5, max: 5.0, unit: 'mm/s', color: '#13c2c2' }
  ]);

  // 指标设置
  const [indicatorSettings, setIndicatorSettings] = useState({
    displayIndicators: true,
    upperXVibration: true,
    upperYVibration: true,
    lowerXVibration: true,
    lowerYVibration: true,
    waterXVibration: true,
    waterYVibration: true
  });

  // 模拟实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      setPumpsData(prev => prev.map(pump => ({
        ...pump,
        motorRpm: pump.status === 'error' ? 0 : pump.motorRpm + (Math.random() - 0.5) * 5,
        powerKw: pump.status === 'error' ? 0 : pump.powerKw + (Math.random() - 0.5) * 3
      })));

      setLeftPanelData(prev => ({
        efficiency: prev.efficiency + (Math.random() - 0.5) * 2,
        power: prev.power + (Math.random() - 0.5) * 5,
        speed: prev.speed + (Math.random() - 0.5) * 10
      }));

      setVibrationData(prev => prev.map(item => ({
        ...item,
        value: Math.max(0.1, item.value + (Math.random() - 0.5) * 0.3)
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // 渲染左侧数据面板
  const renderLeftDataPanel = () => (
    <div className="left-data-panel">
      {/* 功率圆形显示器 */}
      <div className="circular-indicator power-indicator-main">
        <div className="circular-progress">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(82, 196, 161, 0.2)" strokeWidth="8"/>
            <circle 
              cx="60" cy="60" r="50" 
              fill="none" 
              stroke="#52c4a1" 
              strokeWidth="8"
              strokeDasharray={`${(leftPanelData.efficiency / 100) * 314} 314`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="indicator-content">
            <div className="main-value">{leftPanelData.efficiency.toFixed(1)}</div>
            <div className="unit">%</div>
          </div>
        </div>
        <div className="indicator-label">功率</div>
        <div className="indicator-value">{leftPanelData.power}kw</div>
      </div>

      {/* 转速圆形显示器 */}
      <div className="circular-indicator speed-indicator-main">
        <div className="circular-progress">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255, 193, 7, 0.2)" strokeWidth="8"/>
            <circle 
              cx="60" cy="60" r="50" 
              fill="none" 
              stroke="#ffc107" 
              strokeWidth="8"
              strokeDasharray={`${(leftPanelData.efficiency / 100) * 314} 314`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="indicator-content">
            <div className="main-value">{leftPanelData.efficiency.toFixed(1)}</div>
            <div className="unit">%</div>
          </div>
        </div>
        <div className="indicator-label">转速</div>
        <div className="indicator-value">{leftPanelData.speed.toFixed(2)}rpm</div>
      </div>
    </div>
  );

  // 渲染振动数据进度条
  const renderVibrationBars = () => (
    <div className="vibration-bars">
      {vibrationData.map((item, index) => (
        <div key={index} className="vibration-item">
          <div className="vibration-label">{item.name}: {item.value.toFixed(1)} {item.unit}</div>
          <div className="vibration-progress">
            <Progress 
              percent={(item.value / item.max) * 100}
              strokeColor={item.color}
              showInfo={false}
              strokeWidth={12}
            />
          </div>
        </div>
      ))}
    </div>
  );

  // 渲染右侧指标设置面板
  const renderIndicatorPanel = () => (
    <div className="indicator-panel">
      <div className="panel-title">指标展示设置</div>
      <div className="pump-info">
        <div className="info-row">
          <Text>水泵型号与行业主流机型</Text>
          <Text className="info-value">运行</Text>
        </div>
        <div className="info-row">
          <Text>型号: XXXXX2000</Text>
          <Text className="info-value">压力</Text>
        </div>
        <div className="info-row">
          <Text>额定功率: 250 kW</Text>
          <Text className="info-value">压力脉动</Text>
        </div>
        <div className="info-row">
          <Text>额定电流: 445 A</Text>
          <Text className="info-value">频率: 17.6 Hz</Text>
        </div>
        <div className="info-row">
          <Text>转速: 0-70 r/min</Text>
          <Text className="info-value">当前转速: 70 r/min</Text>
        </div>
        <div className="info-row">
          <Text>出厂日期: 2024-07</Text>
        </div>
      </div>

      <div className="display-toggle">
        <Text>显示指标</Text>
        <Switch 
          checked={indicatorSettings.displayIndicators}
          onChange={(checked) => setIndicatorSettings(prev => ({...prev, displayIndicators: checked}))}
          size="small"
        />
        <Text className="toggle-status">OFF</Text>
      </div>

      <div className="vibration-checkboxes">
        <div className="checkbox-row">
          <Checkbox checked={indicatorSettings.upperXVibration}>上导X振动</Checkbox>
          <Checkbox checked={indicatorSettings.upperYVibration}>上导Y振动</Checkbox>
        </div>
        <div className="checkbox-row">
          <Checkbox checked={indicatorSettings.lowerXVibration}>下导X振动</Checkbox>
          <Checkbox checked={indicatorSettings.lowerYVibration}>下导Y振动</Checkbox>
        </div>
        <div className="checkbox-row">
          <Checkbox checked={indicatorSettings.waterXVibration}>水导X振动</Checkbox>
          <Checkbox checked={indicatorSettings.waterYVibration}>水导Y振动</Checkbox>
        </div>
      </div>

      <div className="parameters-section">
        <div className="section-title">接收参数</div>
        <div className="parameter-item">
          <Text>水泵</Text>
          <div className="parameter-details">
            <Text>生产商: xxx</Text>
            <Text>检修周期: </Text>
            <Text>已运行工时</Text>
          </div>
        </div>
      </div>
    </div>
  );

  // 渲染轴心轨迹图
  const renderOrbitChart = () => (
    <div className="orbit-charts">
      <div className="chart-item">
        <div className="chart-title">水号</div>
        <div className="orbit-display">
          <svg width="200" height="150" viewBox="0 0 200 150">
            <defs>
              <radialGradient id="orbitGradient1" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#13c2c2" stopOpacity="1"/>
                <stop offset="100%" stopColor="#13c2c2" stopOpacity="0.3"/>
              </radialGradient>
            </defs>
            <circle cx="100" cy="75" r="60" fill="none" stroke="rgba(19, 194, 194, 0.3)" strokeWidth="1"/>
            <circle cx="100" cy="75" r="40" fill="none" stroke="rgba(19, 194, 194, 0.5)" strokeWidth="1"/>
            <circle cx="100" cy="75" r="20" fill="none" stroke="rgba(19, 194, 194, 0.7)" strokeWidth="1"/>
            <path 
              d="M 100 75 Q 120 85 110 95 Q 90 85 100 75" 
              fill="none" 
              stroke="#13c2c2" 
              strokeWidth="2"
            />
          </svg>
        </div>
        <div className="chart-label">全部/反应</div>
        <div className="chart-scale">
          <span>150</span>
          <span style={{marginLeft: '130px'}}>150</span>
        </div>
      </div>
      
      <div className="chart-item">
        <div className="chart-title">水号</div>
        <div className="orbit-display">
          <svg width="200" height="150" viewBox="0 0 200 150">
            <circle cx="100" cy="75" r="60" fill="none" stroke="rgba(19, 194, 194, 0.3)" strokeWidth="1"/>
            <circle cx="100" cy="75" r="40" fill="none" stroke="rgba(19, 194, 194, 0.5)" strokeWidth="1"/>
            <circle cx="100" cy="75" r="20" fill="none" stroke="rgba(19, 194, 194, 0.7)" strokeWidth="1"/>
            <path 
              d="M 100 75 Q 80 65 90 55 Q 110 65 100 75" 
              fill="none" 
              stroke="#13c2c2" 
              strokeWidth="2"
            />
          </svg>
        </div>
        <div className="chart-label">全部/反应</div>
        <div className="chart-scale">
          <span>-200 200</span>
          <span style={{marginLeft: '100px'}}>-200 200</span>
        </div>
      </div>
    </div>
  );

  // 渲染单个泵组系统
  const renderPumpUnit = (pump: PumpSystemData, index: number) => {
    const xPosition = 150 + index * 220; // 泵组水平间距
    const zOffset = index * 20; // 透视深度偏移
    
    return (
      <div 
        key={pump.id}
        className="pump-unit"
        style={{
          transform: `translateX(${xPosition}px) translateZ(${zOffset}px)`,
          '--pump-index': index
        } as React.CSSProperties}
      >
        {/* 参数显示 - 红色圆环RPM */}
        <div className="rpm-indicator" style={{ 
          top: '-60px', 
          right: '-30px',
          transform: pump.status === 'error' ? 'scale(0.8)' : 'scale(1)'
        }}>
          <div className="rpm-circle">
            <div className="rpm-value">{Math.round(pump.motorRpm)}</div>
            <div className="rpm-unit">RPM</div>
          </div>
        </div>

        {/* 功率参数显示 */}
        {index === 2 && (
          <div className="power-indicator" style={{ top: '20px', right: '-80px' }}>
            <div className="power-circle">
              <div className="power-value">{Math.round(pump.powerKw)}</div>
              <div className="power-unit">kW</div>
            </div>
          </div>
        )}

        {/* 蓝色泵组编号框 */}
        <div className="pump-number-box" style={{ top: '120px', left: '-20px' }}>
          <div className="pump-number">{pump.pumpNumber}</div>
        </div>

        {/* 电机部分 */}
        <div className="motor-section">
          <img 
            src="/电机图.png" 
            alt="电机"
            className="motor-image"
            style={{
              filter: pump.status === 'error' ? 'grayscale(0.8) brightness(0.6)' : 'none'
            }}
          />
          
          {/* 电机状态指示灯 */}
          <div className={`motor-status-light ${pump.status}`}></div>
        </div>

        {/* 连接主轴 */}
        <div className="main-shaft">
          <div className="shaft-cylinder"></div>
        </div>

        {/* 泵壳+叶轮组合 */}
        <div className="pump-assembly">
          {/* 泵壳外壳 */}
          <div className="pump-shell">
            <img 
              src="/泵壳图.jpg" 
              alt="泵壳"
              className="pump-shell-image"
            />
            
            {/* 叶轮（在泵壳内部） - 使用GIF原生动画 */}
            <div className="impeller-container">
              <img 
                src="/泵叶轮图.gif" 
                alt="叶轮"
                className="impeller-image"
                style={{
                  display: pump.status !== 'error' ? 'block' : 'none'
                }}
              />
              {/* 故障时显示静态叶轮 */}
              {pump.status === 'error' && (
                <img 
                  src="/泵叶轮图.gif" 
                  alt="叶轮"
                  className="impeller-image stopped"
                />
              )}
            </div>
          </div>

          {/* 进出水管口 */}
          <div className="water-inlet"></div>
          <div className="water-outlet"></div>
        </div>

        {/* S型连接管道 */}
        <div className="s-shaped-pipe">
          <svg width="80" height="120" viewBox="0 0 80 120" className="pipe-svg">
            <defs>
              <linearGradient id={`pipeGrad-${pump.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4a90e2" />
                <stop offset="50%" stopColor="#357abd" />
                <stop offset="100%" stopColor="#2e5984" />
              </linearGradient>
            </defs>
            <path 
              d="M 40 0 Q 40 20 40 30 Q 40 50 20 60 Q 0 70 20 80 Q 40 90 40 100 Q 40 110 40 120"
              stroke={`url(#pipeGrad-${pump.id})`}
              strokeWidth="18"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 流体动画效果 */}
        {pump.status !== 'error' && (
          <div className="fluid-animation">
            <div className="fluid-particle" style={{ '--delay': '0s' } as React.CSSProperties}></div>
            <div className="fluid-particle" style={{ '--delay': '0.5s' } as React.CSSProperties}></div>
            <div className="fluid-particle" style={{ '--delay': '1s' } as React.CSSProperties}></div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="digital-twin-pump-system">
      {/* 顶部机组选择标签 */}
      <div className="unit-tabs">
        <div className="tab active">一号机组</div>
        <div className="tab">二号机组</div>
        <div className="tab">三号机组</div>
        <div className="tab">四号机组</div>
        <div className="tab">更多</div>
      </div>

      {/* 右上角标题 */}
      <div className="system-title">泵组数字孪生智慧测控平台</div>

      {/* 右上角温度显示 */}
      <div className="temperature-display">20-28°C</div>

      {/* 左侧平台菜单 */}
      <div className="platform-menu">
        <div className="menu-item active">数字孪生平台</div>
        <div className="menu-item">历史曲线平台</div>
        <div className="menu-item">智能诊断平台</div>
        <div className="menu-item">辅助决策平台</div>
      </div>

      {/* 左侧数据面板 */}
      {renderLeftDataPanel()}

      {/* 主要3D展示区域 */}
      <div className="main-display-area">
        {/* 网格背景 */}
        <div className="grid-background"></div>
        
        {/* 振动数据进度条 */}
        {renderVibrationBars()}
        
        {/* 主管道系统 */}
        <div className="main-pipeline">
          <div className="horizontal-main-pipe"></div>
          
          {/* 管道支撑架 */}
          <div className="pipe-support pipe-support-1"></div>
          <div className="pipe-support pipe-support-2"></div>
          <div className="pipe-support pipe-support-3"></div>
        </div>

        {/* 泵组系统容器 */}
        <div className="pump-systems-container">
          {pumpsData.map((pump, index) => renderPumpUnit(pump, index))}
        </div>

        {/* 智能诊断模块区域 */}
        <div className="diagnosis-module">
          <div className="diagnosis-content">
            <div className="diagnosis-icon">🔧</div>
            <div className="diagnosis-text">智能诊断模块</div>
            <div className="diagnosis-status">未安装</div>
          </div>
        </div>
      </div>

      {/* 右侧指标设置面板 */}
      {renderIndicatorPanel()}

      {/* 右下方轴心轨迹图 */}
      {renderOrbitChart()}

      {/* 底部告警信息栏 */}
      <div className="alarm-info-bar">
        <div className="alarm-indicator">
          <span className="alarm-dot normal"></span>
          <span>告警信息</span>
        </div>
        <div className="system-info">
          <span>系统: Windows</span>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwinPumpSystem;