import React, { useRef, useEffect } from 'react';
import { Checkbox } from 'antd';
import './VibrationChart.scss';

interface VibrationChartProps {
    title: string;
    value: number;
    unit: string;
    data: number[];
    color?: string;
    width?: number;
    height?: number;
    showCheckbox?: boolean;
    checked?: boolean;
    onCheckChange?: (checked: boolean) => void;
}

const VibrationChart: React.FC<VibrationChartProps> = ({
    title,
    value,
    unit,
    data,
    color = '#00ff88',
    width = 300,
    height = 80,
    showCheckbox = true,
    checked = false,
    onCheckChange
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 设置画布尺寸
        canvas.width = width;
        canvas.height = height;

        // 清除画布
        ctx.clearRect(0, 0, width, height);

        // 绘制背景网格
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.1)';
        ctx.lineWidth = 1;

        // 垂直网格线
        for (let i = 0; i <= 10; i++) {
            const x = (i / 10) * width;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        // 水平网格线
        for (let i = 0; i <= 4; i++) {
            const y = (i / 4) * height;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // 绘制波形
        if (data.length > 0) {
            const maxValue = Math.max(...data);
            const minValue = Math.min(...data);
            const range = maxValue - minValue || 1;

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();

            data.forEach((point, index) => {
                const x = (index / (data.length - 1)) * width;
                const y = height - ((point - minValue) / range) * height;

                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });

            ctx.stroke();
        }

        // 绘制边框
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, width, height);

    }, [data, color, width, height]);

    return (
        <div className="vibration-chart">
            <div className="chart-header">
                <div className="chart-title">
                    <span className="title-text">{title}</span>
                    <span className="value-text">{value.toFixed(1)}{unit}</span>
                </div>
                {showCheckbox && (
                    <Checkbox 
                        checked={checked}
                        onChange={(e) => onCheckChange?.(e.target.checked)}
                    />
                )}
            </div>
            <div className="chart-container">
                <canvas ref={canvasRef} />
            </div>
        </div>
    );
};

export default VibrationChart;
