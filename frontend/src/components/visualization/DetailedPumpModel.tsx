import React, { useRef, useEffect, useState } from 'react';
import './DetailedPumpModel.scss';

interface DetailedPumpModelProps {
    pumpData: any;
    width?: number;
    height?: number;
}

const DetailedPumpModel: React.FC<DetailedPumpModelProps> = ({
    pumpData,
    width = 600,
    height = 500
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [pumpImage, setPumpImage] = useState<HTMLImageElement | null>(null);

    // 创建泵体图片
    useEffect(() => {
        const img = new Image();
        img.onload = () => {
            setPumpImage(img);
        };
        // 使用SVG数据URL创建泵体图片
        img.src = createPumpSVG();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !pumpImage) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // 设置画布尺寸
        canvas.width = width;
        canvas.height = height;

        // 清除画布
        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;

        // 绘制泵体图片
        drawPumpImage(ctx, centerX, centerY);

        // 绘制连接线到监测点
        drawConnectionLines(ctx, centerX, centerY);

    }, [pumpData, width, height, pumpImage]);

    // 创建泵体SVG图片
    const createPumpSVG = () => {
        const svg = `
            <svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="metalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#E8E8E8;stop-opacity:1" />
                        <stop offset="50%" style="stop-color:#C0C0C0;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#A0A0A0;stop-opacity:1" />
                    </linearGradient>
                    <linearGradient id="motorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#4A90E2;stop-opacity:1" />
                        <stop offset="50%" style="stop-color:#357ABD;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#2E5984;stop-opacity:1" />
                    </linearGradient>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.3)"/>
                    </filter>
                </defs>

                <!-- 电机外壳 -->
                <rect x="120" y="50" width="160" height="100" rx="10" fill="url(#motorGradient)" stroke="#2E5984" stroke-width="2" filter="url(#shadow)"/>

                <!-- 电机散热片 -->
                <rect x="130" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="150" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="170" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="190" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="210" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="230" y="35" width="15" height="15" fill="#357ABD"/>
                <rect x="250" y="35" width="15" height="15" fill="#357ABD"/>

                <!-- 主轴 -->
                <rect x="190" y="150" width="20" height="300" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="1"/>

                <!-- 泵体蜗壳 -->
                <circle cx="200" cy="350" r="80" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2" filter="url(#shadow)"/>
                <ellipse cx="250" cy="350" rx="60" ry="40" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2"/>

                <!-- 叶轮 -->
                <circle cx="200" cy="350" r="45" fill="#D4AF37" stroke="#B8860B" stroke-width="2"/>
                <circle cx="200" cy="350" r="35" fill="#DAA520" stroke="#B8860B" stroke-width="1"/>

                <!-- 叶轮叶片 -->
                <g stroke="#B8860B" stroke-width="3" fill="none">
                    <path d="M 200 315 A 35 35 0 0 1 235 350"/>
                    <path d="M 235 350 A 35 35 0 0 1 200 385"/>
                    <path d="M 200 385 A 35 35 0 0 1 165 350"/>
                    <path d="M 165 350 A 35 35 0 0 1 200 315"/>
                    <path d="M 225 325 A 35 35 0 0 1 225 375"/>
                    <path d="M 175 325 A 35 35 0 0 1 175 375"/>
                </g>

                <!-- 进水口 -->
                <circle cx="100" cy="350" r="30" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2"/>
                <rect x="130" y="330" width="40" height="40" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="1"/>

                <!-- 出水口 -->
                <circle cx="300" cy="350" r="30" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2"/>
                <rect x="270" y="330" width="40" height="40" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="1"/>

                <!-- 下导轴承 -->
                <rect x="160" y="480" width="80" height="50" rx="8" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2" filter="url(#shadow)"/>
                <rect x="170" y="485" width="60" height="15" fill="#C0C0C0"/>

                <!-- 基础底座 -->
                <rect x="80" y="550" width="240" height="30" rx="5" fill="url(#metalGradient)" stroke="#A0A0A0" stroke-width="2"/>
            </svg>
        `;

        return 'data:image/svg+xml;base64,' + btoa(svg);
    };

    const drawPumpImage = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
        if (!pumpImage) return;

        // 计算图片绘制位置和尺寸
        const imgWidth = 400;
        const imgHeight = 600;
        const scale = Math.min(width * 0.6 / imgWidth, height * 0.8 / imgHeight);
        const scaledWidth = imgWidth * scale;
        const scaledHeight = imgHeight * scale;

        const x = centerX - scaledWidth / 2;
        const y = centerY - scaledHeight / 2;

        // 绘制泵体图片
        ctx.drawImage(pumpImage, x, y, scaledWidth, scaledHeight);
    };



    const drawConnectionLines = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);

        // 根据泵体图片的实际位置计算连接点
        const scale = Math.min(width * 0.6 / 400, height * 0.8 / 600);
        const imgCenterX = centerX;
        const imgCenterY = centerY;

        // 连接线到各个监测点位置（基于SVG图片中的实际位置）
        const connections = [
            // 电机上端轴向 - 连接到电机顶部
            { from: [imgCenterX, imgCenterY - 180 * scale], to: [50, 100] },
            // 电机下端轴向 - 连接到电机底部
            { from: [imgCenterX, imgCenterY - 120 * scale], to: [50, 200] },
            // 水导轴向 - 连接到泵体中心
            { from: [imgCenterX, imgCenterY], to: [50, 300] },
            // 水导径向 - 连接到泵体侧面
            { from: [imgCenterX - 60 * scale, imgCenterY], to: [50, 400] },
            // 下导轴承 - 连接到轴承位置
            { from: [imgCenterX, imgCenterY + 130 * scale], to: [width - 50, 200] },
            // 下导径向 - 连接到轴承侧面
            { from: [imgCenterX + 40 * scale, imgCenterY + 130 * scale], to: [width - 50, 300] }
        ];

        connections.forEach(({ from, to }) => {
            ctx.beginPath();
            ctx.moveTo(from[0], from[1]);
            ctx.lineTo(to[0], to[1]);
            ctx.stroke();

            // 在连接点绘制小圆点
            ctx.fillStyle = 'rgba(0, 255, 136, 0.8)';
            ctx.beginPath();
            ctx.arc(from[0], from[1], 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        ctx.setLineDash([]);
    };

    return (
        <div className="detailed-pump-model">
            <canvas ref={canvasRef} />
            <div className="model-label">
                <span className="pump-name">{pumpData.name}</span>
                <span className="pump-model">{pumpData.parameters?.model}</span>
            </div>
        </div>
    );
};

export default DetailedPumpModel;
