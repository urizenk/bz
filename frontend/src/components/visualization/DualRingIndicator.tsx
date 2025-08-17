import React, { useRef, useEffect } from 'react';
import './DualRingIndicator.scss';

interface RingData {
    label: string;
    percentage: number;
    value: number;
    unit: string;
    color: string;
}

interface DualRingIndicatorProps {
    topRing: RingData;
    bottomRing: RingData;
    size?: number;
}

const DualRingIndicator: React.FC<DualRingIndicatorProps> = ({
    topRing,
    bottomRing,
    size = 160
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

        // 绘制双环
        drawRing(ctx, centerX, centerY, size * 0.35, size * 0.05, topRing);
        drawRing(ctx, centerX, centerY, size * 0.25, size * 0.05, bottomRing);

        // 绘制中心文字
        drawCenterText(ctx, centerX, centerY, topRing, bottomRing);

    }, [topRing, bottomRing, size]);

    const drawRing = (
        ctx: CanvasRenderingContext2D,
        centerX: number,
        centerY: number,
        radius: number,
        thickness: number,
        ringData: RingData
    ) => {
        const startAngle = -Math.PI / 2; // 从顶部开始
        const endAngle = startAngle + (ringData.percentage / 100) * 2 * Math.PI;

        // 绘制背景环
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.lineWidth = thickness;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.stroke();

        // 绘制进度环
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.lineWidth = thickness;
        ctx.strokeStyle = ringData.color;
        ctx.lineCap = 'round';
        ctx.stroke();

        // 绘制发光效果
        ctx.shadowColor = ringData.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.lineWidth = thickness * 0.5;
        ctx.strokeStyle = ringData.color;
        ctx.stroke();
        ctx.shadowBlur = 0;
    };

    const drawCenterText = (
        ctx: CanvasRenderingContext2D,
        centerX: number,
        centerY: number,
        topRing: RingData,
        bottomRing: RingData
    ) => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';

        // 顶部环标签和数值
        ctx.font = `${size * 0.08}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillText(topRing.label, centerX, centerY - size * 0.12);

        ctx.font = `bold ${size * 0.12}px Arial`;
        ctx.fillStyle = topRing.color;
        ctx.fillText(`${topRing.percentage.toFixed(1)}`, centerX, centerY - size * 0.02);

        ctx.font = `${size * 0.06}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fillText(`${topRing.value}${topRing.unit}`, centerX, centerY + size * 0.05);

        // 底部环标签和数值
        ctx.font = `${size * 0.08}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillText(bottomRing.label, centerX, centerY + size * 0.15);

        ctx.font = `bold ${size * 0.12}px Arial`;
        ctx.fillStyle = bottomRing.color;
        ctx.fillText(`${bottomRing.percentage.toFixed(1)}`, centerX, centerY + size * 0.25);

        ctx.font = `${size * 0.06}px Arial`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fillText(`${bottomRing.value}${bottomRing.unit}`, centerX, centerY + size * 0.32);
    };

    return (
        <div className="dual-ring-indicator">
            <canvas ref={canvasRef} />
        </div>
    );
};

export default DualRingIndicator;
