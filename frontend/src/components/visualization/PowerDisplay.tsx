import React from 'react';
import './PowerDisplay.scss';

interface PowerDisplayProps {
  power: number;
  maxPower: number;
  status: 'normal' | 'warning' | 'error' | 'stopped';
  position: { x: number; y: number };
  unit?: string;
}

const PowerDisplay: React.FC<PowerDisplayProps> = ({ 
  power, 
  maxPower, 
  status, 
  position, 
  unit = 'kW' 
}) => {
  const percentage = Math.round((power / maxPower) * 100);
  const circumference = 2 * Math.PI * 45; // 半径为45的圆周长
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getStatusColor = () => {
    switch (status) {
      case 'normal':
        return '#2ecc71';
      case 'warning':
        return '#f39c12';
      case 'error':
        return '#e74c3c';
      case 'stopped':
        return '#95a5a6';
      default:
        return '#2ecc71';
    }
  };

  return (
    <div 
      className={`power-display power-display-${status}`}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div className="power-circle">
        <svg width="100" height="100" viewBox="0 0 100 100">
          {/* 背景圆环 */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="6"
          />
          
          {/* 进度圆环 */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={getStatusColor()}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 50 50)"
            className="progress-circle"
          />
          
          {/* 发光效果 */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={getStatusColor()}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 50 50)"
            className="glow-circle"
            opacity="0.6"
            filter="blur(2px)"
          />
        </svg>
        
        {/* 中央文字 */}
        <div className="power-text">
          <div className="power-value">
            {Math.round(power)}
          </div>
          <div className="power-unit">
            {unit}
          </div>
        </div>
      </div>
      
      {/* 状态指示器 */}
      <div className="status-indicator">
        <div className={`status-dot status-${status}`}></div>
      </div>
    </div>
  );
};

export default PowerDisplay;
