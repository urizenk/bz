import React from 'react';
import './VibrationMonitor.scss';

interface VibrationData {
    axialUp: number;
    axialDown: number;
    radialHorizontal: number;
    radialVertical: number;
}

interface Position {
    x: number;
    y: number;
}

interface VibrationMonitorProps {
    vibrationData: VibrationData;
    positions: {
        axialUp: Position;
        axialDown: Position;
        radialHorizontal: Position;
        radialVertical: Position;
    };
}

const VibrationMonitor: React.FC<VibrationMonitorProps> = ({
    vibrationData,
    positions
}) => {
    const getStatusColor = (value: number) => {
        if (value < 1.0) return '#2ecc71'; // 正常 - 绿色
        if (value < 2.0) return '#f39c12'; // 警告 - 橙色
        return '#e74c3c'; // 危险 - 红色
    };

    const getStatusText = (value: number) => {
        if (value < 1.0) return '正常';
        if (value < 2.0) return '警告';
        return '危险';
    };

    const renderMonitorPoint = (
        key: keyof VibrationData,
        label: string,
        position: Position
    ) => {
        const value = vibrationData[key];
        const color = getStatusColor(value);
        const status = getStatusText(value);

        return (
            <div
                key={key}
                className="vibration-point"
                style={{
                    position: 'absolute',
                    left: position.x,
                    top: position.y,
                    transform: 'translate(-50%, -50%)'
                }}
            >
                <div className="point-indicator" style={{ borderColor: color }}>
                    <div 
                        className="point-center" 
                        style={{ backgroundColor: color }}
                    />
                    <div className="pulse-ring" style={{ borderColor: color }} />
                </div>
                <div className="point-info">
                    <div className="point-label">{label}</div>
                    <div className="point-value" style={{ color }}>
                        {value.toFixed(1)} mm/s
                    </div>
                    <div className="point-status" style={{ color }}>
                        {status}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="vibration-monitor">
            {renderMonitorPoint('axialUp', '轴向上', positions.axialUp)}
            {renderMonitorPoint('axialDown', '轴向下', positions.axialDown)}
            {renderMonitorPoint('radialHorizontal', '径向水平', positions.radialHorizontal)}
            {renderMonitorPoint('radialVertical', '径向垂直', positions.radialVertical)}
        </div>
    );
};

export default VibrationMonitor;
