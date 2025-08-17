import React, { useRef, useEffect } from 'react';
import './OrbitChart.scss';

interface OrbitChartProps {
    title: string;
    data: {
        x: number[];
        y: number[];
    };
    size?: number;
    color?: string;
}

const OrbitChart: React.FC<OrbitChartProps> = ({
    title,
    data,
    size = 150,
    color = '#00ff88'
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 设置画布尺寸
        canvas.width = size;
        canvas.height = size;

        // 清除画布
        ctx.clearRect(0, 0, size, size);

        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size * 0.4;

        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;

        // X轴
        ctx.beginPath();
        ctx.moveTo(10, centerY);
        ctx.lineTo(size - 10, centerY);
        ctx.stroke();

        // Y轴
        ctx.beginPath();
        ctx.moveTo(centerX, 10);
        ctx.lineTo(centerX, size - 10);
        ctx.stroke();

        // 绘制刻度圆圈
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.2)';
        for (let i = 1; i <= 3; i++) {
            const r = (radius / 3) * i;
            ctx.beginPath();
            ctx.arc(centerX, centerY, r, 0, 2 * Math.PI);
            ctx.stroke();
        }

        // 绘制刻度标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';

        // 上下左右标签
        ctx.fillText('150', centerX, 15);
        ctx.fillText('-150', centerX, size - 5);
        ctx.textAlign = 'left';
        ctx.fillText('150', size - 25, centerY - 5);
        ctx.textAlign = 'right';
        ctx.fillText('-150', 25, centerY - 5);

        // 绘制轴心轨迹
        if (data.x.length > 0 && data.y.length > 0) {
            const maxX = Math.max(...data.x.map(Math.abs));
            const maxY = Math.max(...data.y.map(Math.abs));
            const scale = radius / Math.max(maxX, maxY, 1);

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();

            data.x.forEach((x: number, index: number) => {
                if (index < data.y.length) {
                    const plotX = centerX + x * scale;
                    const plotY = centerY - data.y[index] * scale; // 反转Y轴

                    if (index === 0) {
                        ctx.moveTo(plotX, plotY);
                    } else {
                        ctx.lineTo(plotX, plotY);
                    }
                }
            });

            ctx.stroke();

            // 绘制起点标记
            if (data.x.length > 0 && data.y.length > 0) {
                const startX = centerX + data.x[0] * scale;
                const startY = centerY - data.y[0] * scale;
                
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(startX, startY, 3, 0, 2 * Math.PI);
                ctx.fill();
            }
        }

        // 绘制边框
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, size, size);

    }, [data, size, color]);

    return (
        <div className="orbit-chart">
            <div className="chart-title">{title}</div>
            <div className="chart-container">
                <canvas ref={canvasRef} />
            </div>
        </div>
    );
};

export default OrbitChart;
