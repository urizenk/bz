import React, { useState, useEffect } from 'react';
import { Card, Badge, Typography, Row, Col } from 'antd';
import './PumpSystemOverview.scss';

const { Text } = Typography;

interface PumpComponentData {
  id: string;
  name: string;
  image: string;
  rpm?: number;
  power?: number;
  temperature?: number;
  status: 'normal' | 'warning' | 'error';
  position: { x: number; y: number };
}

const PumpSystemOverview: React.FC = () => {
  const [componentsData, setComponentsData] = useState<PumpComponentData[]>([
    {
      id: 'motor',
      name: '电机',
      image: '/电机图.png',
      rpm: 1200,
      power: 120,
      temperature: 65,
      status: 'normal',
      position: { x: 200, y: 100 }
    },
    {
      id: 'pump-shell',
      name: '泵壳',
      image: '/泵壳图.jpg',
      rpm: 1200,
      temperature: 45,
      status: 'normal',
      position: { x: 350, y: 150 }
    },
    {
      id: 'impeller',
      name: '叶轮',
      image: '/泵叶轮图.gif',
      rpm: 1200,
      status: 'normal',
      position: { x: 500, y: 200 }
    }
  ]);

  const [pipelineData] = useState([
    { id: 1, name: '1号泵', power: 120, maxPower: 150, status: 'normal' as const, position: { x: 200, y: 300 } },
    { id: 2, name: '2号泵', power: 100, maxPower: 150, status: 'normal' as const, position: { x: 400, y: 300 } },
    { id: 3, name: '3号泵', power: 80, maxPower: 150, status: 'warning' as const, position: { x: 600, y: 300 } },
    { id: 4, name: '4号泵', power: 0, maxPower: 150, status: 'error' as const, position: { x: 800, y: 300 } }
  ]);

  // 模拟实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      setComponentsData(prev => prev.map(component => ({
        ...component,
        rpm: component.rpm ? component.rpm + (Math.random() - 0.5) * 10 : undefined,
        power: component.power ? component.power + (Math.random() - 0.5) * 5 : undefined,
        temperature: component.temperature ? component.temperature + (Math.random() - 0.5) * 2 : undefined
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return '#52c41a';
      case 'warning': return '#faad14';
      case 'error': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };

  const renderPumpComponent = (component: PumpComponentData) => (
    <div
      key={component.id}
      className="pump-component"
      style={{
        position: 'absolute',
        left: component.position.x,
        top: component.position.y,
        zIndex: 10
      }}
    >
      <div className="component-container">
        <img
          src={component.image}
          alt={component.name}
          className={`component-image ${component.id === 'impeller' ? 'rotating' : ''}`}
          style={{
            width: component.id === 'motor' ? '120px' : 
                   component.id === 'pump-shell' ? '100px' : '80px',
            height: component.id === 'motor' ? '80px' : 
                    component.id === 'pump-shell' ? '80px' : '120px'
          }}
        />
        <div className="component-info">
          <Text strong className="component-name">{component.name}</Text>
          <div className="component-status">
            <Badge 
              status={component.status === 'normal' ? 'success' : 
                     component.status === 'warning' ? 'warning' : 'error'} 
              text={component.status === 'normal' ? '正常' : 
                    component.status === 'warning' ? '警告' : '故障'}
            />
          </div>
        </div>
      </div>

      {/* 参数显示气泡 */}
      <div className="parameter-bubbles">
        {component.rpm && (
          <div className="parameter-bubble rpm-bubble" style={{ top: -40, left: 60 }}>
            <div className="bubble-value">{Math.round(component.rpm)}</div>
            <div className="bubble-unit">RPM</div>
          </div>
        )}
        {component.power && (
          <div className="parameter-bubble power-bubble" style={{ top: -40, right: 60 }}>
            <div className="bubble-value">{Math.round(component.power)}</div>
            <div className="bubble-unit">kW</div>
          </div>
        )}
        {component.temperature && (
          <div className="parameter-bubble temp-bubble" style={{ bottom: -40, left: 30 }}>
            <div className="bubble-value">{Math.round(component.temperature)}</div>
            <div className="bubble-unit">°C</div>
          </div>
        )}
      </div>
    </div>
  );

  const renderPipelineSystem = () => (
    <div className="pipeline-container">
      <svg width="100%" height="400" viewBox="0 0 1000 400" className="pipeline-svg">
        {/* 定义渐变和滤镜 */}
        <defs>
          <linearGradient id="pipeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a90e2" />
            <stop offset="50%" stopColor="#7bb3f0" />
            <stop offset="100%" stopColor="#a8d0f8" />
          </linearGradient>
          
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          <filter id="shadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.3)"/>
          </filter>
        </defs>

        {/* 主管道系统 */}
        <g className="main-pipeline">
          {/* 水平主管道 */}
          <rect x="100" y="180" width="800" height="40" 
                fill="url(#pipeGradient)" 
                filter="url(#shadow)"
                rx="20" />
          
          {/* 垂直连接管道和泵体 */}
          {pipelineData.map((pump, index) => {
            const x = 200 + index * 200;
            return (
              <g key={pump.id}>
                {/* 垂直管道 */}
                <rect x={x - 10} y="80" width="20" height="120" 
                      fill="url(#pipeGradient)" 
                      filter="url(#shadow)"
                      rx="10" />
                
                {/* 泵体 */}
                <g className={`pump pump-${pump.status}`}>
                  {/* 泵体主体 */}
                  <rect x={x - 30} y="20" width="60" height="60"
                        fill="#2c3e50"
                        filter="url(#shadow)"
                        rx="8" />

                  {/* 泵体装饰 */}
                  <rect x={x - 25} y="25" width="50" height="50"
                        fill="#34495e"
                        rx="5" />

                  {/* 状态指示灯 */}
                  <circle cx={x} cy="40" r="8"
                          fill={getStatusColor(pump.status)}
                          filter="url(#glow)" />

                  {/* 泵编号 */}
                  <text x={x} y="55"
                        textAnchor="middle"
                        fill="white"
                        fontSize="12"
                        fontWeight="bold">
                    {pump.id}
                  </text>
                </g>
                
                {/* 弯管连接 */}
                <path d={`M ${x} 80 Q ${x + 50} 100 ${x + 100} 180`} 
                      stroke="url(#pipeGradient)" 
                      strokeWidth="20" 
                      fill="none" 
                      filter="url(#shadow)" />
              </g>
            );
          })}
        </g>

        {/* 流体动画效果 */}
        <g className="flow-animation">
          {pipelineData.map((pump, index) => {
            if (pump.status === 'error') return null;
            const x = 200 + index * 200;
            return (
              <g key={`flow-${pump.id}`}>
                {/* 流体粒子 */}
                <circle r="3" fill="#40a9ff" opacity="0.8">
                  <animateMotion dur="3s" repeatCount="indefinite">
                    <path d={`M ${x} 60 L ${x} 180 Q ${x + 50} 200 ${x + 100} 200 L 900 200`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
        </g>

        {/* 管道标签 */}
        <text x="500" y="240" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="14">
          主输送管道
        </text>
      </svg>
    </div>
  );

  return (
    <div className="pump-system-overview">
      {/* 主标题 */}
      <div className="page-header">
        <h1 className="page-title">泵组数字孪生智慧测控平台</h1>
        <div className="status-indicators">
          <Badge status="success" text="系统正常" />
          <Badge status="processing" text="实时监控中" />
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="main-content">
        {/* 3D泵组模型展示区 */}
        <div className="pump-model-section">
          <Card 
            title="泵组实时状态" 
            className="model-card"
            bodyStyle={{ padding: '20px', position: 'relative', height: '500px' }}
          >
            {/* 背景网格 */}
            <div className="grid-background"></div>
            
            {/* 泵组组件 */}
            {componentsData.map(renderPumpComponent)}
            
            {/* 连接线 */}
            <svg className="connection-lines" width="100%" height="100%">
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" 
                        refX="10" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#00ff88" />
                </marker>
              </defs>
              
              {/* 电机到泵壳的连接 */}
              <line x1="260" y1="140" x2="350" y2="170" 
                    stroke="#00ff88" strokeWidth="2" strokeDasharray="5,5"
                    markerEnd="url(#arrowhead)" />
              
              {/* 泵壳到叶轮的连接 */}
              <line x1="400" y1="190" x2="500" y2="220" 
                    stroke="#00ff88" strokeWidth="2" strokeDasharray="5,5"
                    markerEnd="url(#arrowhead)" />
            </svg>
          </Card>
        </div>

        {/* 管道系统展示区 */}
        <div className="pipeline-section">
          <Card 
            title="管道系统布局" 
            className="pipeline-card"
            bodyStyle={{ padding: '20px' }}
          >
            {renderPipelineSystem()}
          </Card>
        </div>

        {/* 系统信息面板 */}
        <Row gutter={[16, 16]} className="info-panels">
          <Col span={8}>
            <Card title="运行统计" size="small">
              <div className="stat-item">
                <Text>运行时间: </Text>
                <Text strong>1247小时</Text>
              </div>
              <div className="stat-item">
                <Text>总流量: </Text>
                <Text strong>12,847 m³</Text>
              </div>
              <div className="stat-item">
                <Text>能耗: </Text>
                <Text strong>3,245 kWh</Text>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card title="设备状态" size="small">
              <div className="stat-item">
                <Text>正常运行: </Text>
                <Text strong style={{ color: '#52c41a' }}>3台</Text>
              </div>
              <div className="stat-item">
                <Text>警告状态: </Text>
                <Text strong style={{ color: '#faad14' }}>0台</Text>
              </div>
              <div className="stat-item">
                <Text>故障状态: </Text>
                <Text strong style={{ color: '#ff4d4f' }}>1台</Text>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card title="环境监测" size="small">
              <div className="stat-item">
                <Text>环境温度: </Text>
                <Text strong>23°C</Text>
              </div>
              <div className="stat-item">
                <Text>湿度: </Text>
                <Text strong>65%</Text>
              </div>
              <div className="stat-item">
                <Text>气压: </Text>
                <Text strong>1013 hPa</Text>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default PumpSystemOverview;