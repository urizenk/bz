import React, { useState, useEffect } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { Card, Switch, Checkbox, Select, Button } from 'antd';
import DualRingIndicator from '../components/visualization/DualRingIndicator';
import VibrationChart from '../components/visualization/VibrationChart';
import OrbitChart from '../components/visualization/OrbitChart';
import DetailedPumpModel from '../components/visualization/DetailedPumpModel';
import VibrationMonitor from '../components/visualization/VibrationMonitor';
import ConfigurationPanel from '../components/visualization/ConfigurationPanel';
import './PumpDetailView.scss';

const { Option } = Select;

interface LayoutContext {
    currentUnit: string;
    currentPlatform: string;
}

interface VibrationPoint {
    name: string;
    value: number;
    unit: string;
    data: number[];
}

interface PumpDetailData {
    id: number;
    name: string;
    power: {
        percentage: number;
        value: number;
        unit: string;
    };
    speed: {
        percentage: number;
        value: number;
        unit: string;
    };
    vibrationPoints: {
        leftSide: VibrationPoint[];
        rightSide: VibrationPoint[];
    };
    orbitData: {
        left: { x: number[]; y: number[] };
        right: { x: number[]; y: number[] };
    };
    parameters: {
        model: string;
        ratedPower: number;
        ratedVoltage: number;
        ratedCurrent: number;
        ratedFrequency: number;
        ratedSpeed: number;
    };
}

const PumpDetailView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { currentUnit } = useOutletContext<LayoutContext>();
    
    // 生成模拟波形数据
    const generateWaveformData = (baseValue: number, points: number = 100) => {
        return Array.from({ length: points }, (_, i) =>
            baseValue + Math.sin(i * 0.1) * 0.3 + (Math.random() - 0.5) * 0.2
        );
    };

    // 生成轴心轨迹数据
    const generateOrbitData = (radius: number, points: number = 50) => {
        const x = [];
        const y = [];
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * 2 * Math.PI;
            x.push(radius * Math.cos(angle) + (Math.random() - 0.5) * 0.1);
            y.push(radius * Math.sin(angle) + (Math.random() - 0.5) * 0.1);
        }
        return { x, y };
    };

    // 模拟单机组详细数据
    const [pumpData, setPumpData] = useState<PumpDetailData>({
        id: parseInt(id || '1'),
        name: `${id}号机组`,
        power: {
            percentage: 86.45,
            value: 218,
            unit: 'kW'
        },
        speed: {
            percentage: 86.45,
            value: 301.51,
            unit: 'rpm'
        },
        vibrationPoints: {
            leftSide: [
                { name: '电机上端轴向', value: 1.2, unit: 'mm/s', data: generateWaveformData(1.2) },
                { name: '电机下端轴向', value: 1.2, unit: 'mm/s', data: generateWaveformData(1.2) },
                { name: '水导轴向', value: 0.6, unit: 'mm/s', data: generateWaveformData(0.6) },
                { name: '水导径向', value: 0.5, unit: 'mm/s', data: generateWaveformData(0.5) }
            ],
            rightSide: [
                { name: '下导轴承', value: 120, unit: 'μm', data: generateWaveformData(120) },
                { name: '下导径向', value: 130, unit: 'μm', data: generateWaveformData(130) }
            ]
        },
        orbitData: {
            left: generateOrbitData(0.8),
            right: generateOrbitData(0.9)
        },
        parameters: {
            model: 'DYFYC2500',
            ratedPower: 250,
            ratedVoltage: 380,
            ratedCurrent: 445,
            ratedFrequency: 17.6,
            ratedSpeed: 2970
        }
    });

    // 侧边栏按钮状态
    const [sidebarButtons] = useState([
        { key: 'digital', label: '数字孪生平台', active: true },
        { key: 'history', label: '历史曲线平台', active: false },
        { key: 'diagnosis', label: '智能诊断平台', active: false },
        { key: 'auxiliary', label: '辅助决策平台', active: false }
    ]);

    // 配置状态
    const [config, setConfig] = useState({
        showIndicators: true,
        vibrationDirections: {
            upDown: true,
            leftRight: true,
            axialUp: false,
            axialDown: false,
            radialHorizontal: false,
            radialVertical: false
        },
        vibrationParams: {
            waterLevel: 'xxx',
            frequency: 'xxx',
            amplitude: '',
            phase: ''
        }
    });

    // 模拟实时数据更新
    useEffect(() => {
        const interval = setInterval(() => {
            setPumpData(prev => ({
                ...prev,
                power: {
                    ...prev.power,
                    percentage: Math.max(80, Math.min(95, prev.power.percentage + (Math.random() - 0.5) * 2)),
                    value: Math.max(200, Math.min(240, prev.power.value + (Math.random() - 0.5) * 5))
                },
                speed: {
                    ...prev.speed,
                    percentage: Math.max(80, Math.min(95, prev.speed.percentage + (Math.random() - 0.5) * 2)),
                    value: Math.max(290, Math.min(310, prev.speed.value + (Math.random() - 0.5) * 2))
                },
                vibrationPoints: {
                    leftSide: prev.vibrationPoints.leftSide.map(point => ({
                        ...point,
                        value: Math.max(0.1, point.value + (Math.random() - 0.5) * 0.1),
                        data: [...point.data.slice(1), point.value + (Math.random() - 0.5) * 0.2]
                    })),
                    rightSide: prev.vibrationPoints.rightSide.map(point => ({
                        ...point,
                        value: Math.max(50, point.value + (Math.random() - 0.5) * 10),
                        data: [...point.data.slice(1), point.value + (Math.random() - 0.5) * 20]
                    }))
                },
                orbitData: {
                    left: generateOrbitData(0.8),
                    right: generateOrbitData(0.9)
                }
            }));
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="pump-detail-view">
            {/* 左侧边栏按钮 */}
            <div className="sidebar-buttons">
                {sidebarButtons.map(button => (
                    <div
                        key={button.key}
                        className={`sidebar-button ${button.active ? 'active' : ''}`}
                    >
                        {button.label}
                    </div>
                ))}
            </div>

            {/* 左上角双环形指示器 */}
            <div className="indicators-section">
                <DualRingIndicator
                    topRing={{
                        label: '功率',
                        percentage: pumpData.power.percentage,
                        value: pumpData.power.value,
                        unit: pumpData.power.unit,
                        color: '#00ff88'
                    }}
                    bottomRing={{
                        label: '转速',
                        percentage: pumpData.speed.percentage,
                        value: pumpData.speed.value,
                        unit: pumpData.speed.unit,
                        color: '#ffaa00'
                    }}
                />
            </div>

            {/* 左侧振动波形图 */}
            <div className="left-vibration-charts">
                {pumpData.vibrationPoints.leftSide.map((point, index) => (
                    <VibrationChart
                        key={`left-${index}`}
                        title={point.name}
                        value={point.value}
                        unit={point.unit}
                        data={point.data}
                        color="#00ff88"
                        width={300}
                        height={80}
                    />
                ))}
            </div>

            {/* 中央3D泵体模型 */}
            <div className="pump-model-section">
                <DetailedPumpModel
                    pumpData={pumpData}
                />
            </div>

            {/* 右侧振动波形图 */}
            <div className="right-vibration-charts">
                {pumpData.vibrationPoints.rightSide.map((point, index) => (
                    <VibrationChart
                        key={`right-${index}`}
                        title={point.name}
                        value={point.value}
                        unit={point.unit}
                        data={point.data}
                        color="#00ff88"
                        width={300}
                        height={80}
                    />
                ))}
            </div>

            {/* 底部轴心轨迹图 */}
            <div className="orbit-charts">
                <div className="orbit-chart-container">
                    <OrbitChart
                        title="下导轴承轴心轨迹"
                        data={pumpData.orbitData.left}
                        size={150}
                    />
                </div>
                <div className="orbit-chart-container">
                    <OrbitChart
                        title="水导轴承轴心轨迹"
                        data={pumpData.orbitData.right}
                        size={150}
                    />
                </div>
            </div>

            {/* 底部状态信息 */}
            <div className="status-bar">
                <span>当前信息</span>
                <span className="os-info">Windows</span>
            </div>
        </div>
    );
};

export default PumpDetailView;
