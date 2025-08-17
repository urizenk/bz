import React from 'react';
import './CircularIndicator.scss';

interface CircularIndicatorProps {
  value: number;           // 百分比值 (0-100)
  displayValue: string;    // 显示的具体数值
  unit: string;           // 单位
  label: string;          // 底部标签
  type: 'power' | 'speed'; // 类型，决定颜色
  size?: number;          // 尺寸，默认140px
}

const CircularIndicator: React.FC<CircularIndicatorProps> = ({
  value,
  displayValue,
  unit,
  label,
  type,
  size = 140
}) => {
  const radius = (size - 12) / 2; // 减去边框宽度
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const colorMap = {
    power: '#00d4ff',   // 青色
    speed: '#ffa940'    // 橙色
  };

  const color = colorMap[type];

  return (
    <div className="circular-indicator" style={{ width: size, height: size }}>
      <div className="progress-ring">
        {/* 背景环 */}
        <svg width={size} height={size} className="progress-ring-svg">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="6"
          />
          {/* 进度环 */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="progress-ring-circle"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        
        {/* 中央内容 */}
        <div className="indicator-content">
          <div className="percentage-value">{value}%</div>
          <div className="display-value">{displayValue}</div>
          <div className="unit-text">{unit}</div>
        </div>
      </div>
      
      {/* 底部标签 */}
      <div className="indicator-label">{label}</div>
    </div>
  );
};

export default CircularIndicator;