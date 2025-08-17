import React from 'react';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import './PipelineSystem.scss';

interface PumpData {
  id: number;
  name: string;
  power: number;
  maxPower: number;
  status: 'normal' | 'warning' | 'error' | 'stopped';
  position: { x: number; y: number };
}

interface PipelineSystemProps {
  pumpData: PumpData[];
  onDiagnosisClick: () => void;
  currentUnit?: string;
}

const PipelineSystem: React.FC<PipelineSystemProps> = ({ pumpData, onDiagnosisClick, currentUnit = 'overall' }) => {
  const navigate = useNavigate();

  const handlePumpClick = (pumpId: number) => {
    navigate(`/pump/${pumpId}`);
  };

  return (
    <div className="pipeline-system">
      <svg width="1000" height="600" viewBox="0 0 1000 600">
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
          <rect x="100" y="280" width="800" height="40" 
                fill="url(#pipeGradient)" 
                filter="url(#shadow)"
                rx="20" />
          
          {/* 垂直连接管道 */}
          {pumpData.map((pump, index) => {
            const x = 200 + index * 200;
            return (
              <g key={pump.id}>
                {/* 垂直管道 */}
                <rect x={x - 10} y="180" width="20" height="120" 
                      fill="url(#pipeGradient)" 
                      filter="url(#shadow)"
                      rx="10" />
                
                {/* 泵体 */}
                <g className={`pump pump-${pump.status}`}
                   style={{ cursor: 'pointer' }}
                   onClick={() => handlePumpClick(pump.id)}>
                  {/* 泵体主体 */}
                  <rect x={x - 30} y="120" width="60" height="60"
                        fill="#2c3e50"
                        filter="url(#shadow)"
                        rx="8" />

                  {/* 泵体装饰 */}
                  <rect x={x - 25} y="125" width="50" height="50"
                        fill="#34495e"
                        rx="5" />

                  {/* 状态指示灯 */}
                  <circle cx={x} cy="140" r="8"
                          fill={pump.status === 'normal' ? '#2ecc71' :
                                pump.status === 'warning' ? '#f39c12' :
                                pump.status === 'error' ? '#e74c3c' : '#95a5a6'}
                          filter="url(#glow)" />

                  {/* 泵编号 */}
                  <text x={x} y="155"
                        textAnchor="middle"
                        fill="white"
                        fontSize="12"
                        fontWeight="bold">
                    {pump.id}
                  </text>
                </g>
                
                {/* 弯管连接 */}
                <path d={`M ${x} 180 Q ${x + 50} 200 ${x + 100} 280`} 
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
          {pumpData.map((pump, index) => {
            if (pump.status === 'stopped') return null;
            const x = 200 + index * 200;
            return (
              <g key={`flow-${pump.id}`}>
                {/* 流体粒子 */}
                <circle r="3" fill="#40a9ff" opacity="0.8">
                  <animateMotion dur="3s" repeatCount="indefinite">
                    <path d={`M ${x} 160 L ${x} 280 Q ${x + 50} 300 ${x + 100} 300 L 900 300`} />
                  </animateMotion>
                </circle>
              </g>
            );
          })}
        </g>

        {/* 管道标签 */}
        <text x="500" y="340" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="14">
          主输送管道
        </text>
      </svg>

      {/* 智能诊断模块区域 */}
      <div className="diagnosis-module" onClick={onDiagnosisClick}>
        <div className="module-content">
          <div className="module-icon">🔧</div>
          <div className="module-text">
            <div>智能诊断模块</div>
            <div className="module-status">未安装</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineSystem;
