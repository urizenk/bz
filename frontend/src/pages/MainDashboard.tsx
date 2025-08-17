import React, { useState, useEffect } from 'react';
import { Button, Space, Checkbox, Progress, Modal, Drawer } from 'antd';
import { ExpandOutlined, SettingOutlined, BarChartOutlined } from '@ant-design/icons';
import OrbitChart from '../components/visualization/OrbitChart';
import VibrationChart from '../components/visualization/VibrationChart';
import SpectrumChart from '../components/visualization/SpectrumChart';
import WaveformChart from '../components/visualization/WaveformChart';
import './MainDashboard.scss';

// 生成轴心轨迹数据
const generateOrbitData = () => {
    const points = 100;
    const data = { x: [], y: [] };
    for (let i = 0; i < points; i++) {
        const angle = (i / points) * 2 * Math.PI;
        const radius = 50 + Math.sin(angle * 3) * 15 + Math.random() * 8;
        data.x.push(radius * Math.cos(angle) + (Math.random() - 0.5) * 5);
        data.y.push(radius * Math.sin(angle) + (Math.random() - 0.5) * 5);
    }
    return data;
};

// 生成振动趋势数据
const generateVibrationTrendData = () => {
    const points = 50;
    const data = [];
    for (let i = 0; i < points; i++) {
        data.push(50 + Math.sin(i * 0.2) * 20 + Math.random() * 15);
    }
    return data;
};

// 生成频谱数据
const generateSpectrumData = () => {
    const data = [];
    for (let i = 0; i < 100; i++) {
        const frequency = i * 10;
        let amplitude = Math.random() * 50;

        // 在特定频率添加峰值
        if (i === 15) amplitude += 80; // 150Hz 峰值
        if (i === 30) amplitude += 60; // 300Hz 峰值
        if (i === 50) amplitude += 40; // 500Hz 峰值

        data.push({ frequency, amplitude });
    }
    return data;
};

// 生成波形数据
const generateWaveformData = () => {
    const points = 200;
    const data = [];
    const now = Date.now();

    for (let i = 0; i < points; i++) {
        const time = now - (points - i) * 50; // 50ms 间隔
        const value =
            Math.sin(i * 0.1) * 30 +           // 主频
            Math.sin(i * 0.3) * 15 +           // 二次谐波
            Math.sin(i * 0.05) * 10 +          // 低频成分
            (Math.random() - 0.5) * 8;         // 噪声

        data.push({ time, value });
    }
    return data;
};

// 生成小波形数据（用于测点显示）
const generateMiniWaveformData = (baseFreq = 1, amplitude = 1) => {
    const points = 100;
    const data = [];

    for (let i = 0; i < points; i++) {
        const value =
            Math.sin(i * 0.1 * baseFreq) * amplitude * 30 +
            Math.sin(i * 0.3 * baseFreq) * amplitude * 15 +
            (Math.random() - 0.5) * 5;

        data.push({ x: i, y: value });
    }
    return data;
};

// 生成小频谱数据（用于测点显示）
const generateMiniSpectrumData = (peakFreq = 150) => {
    const data = [];
    for (let i = 0; i < 50; i++) {
        const frequency = i * 20; // 0-1000Hz
        let amplitude = Math.random() * 20;

        // 在特定频率添加峰值
        if (Math.abs(frequency - peakFreq) < 20) amplitude += 60;
        if (Math.abs(frequency - peakFreq * 2) < 20) amplitude += 40;

        data.push({ x: frequency, y: amplitude });
    }
    return data;
};

// 模拟测点数据
const generateMeasurementPoints = () => {
    return [
        {
            id: 'motor_x',
            name: '电机X下支承点',
            value: (1.2 + (Math.random() - 0.5) * 0.4).toFixed(1),
            unit: 'mm/s',
            waveform: generateMiniWaveformData(1.2, 1),
            spectrum: generateMiniSpectrumData(150),
            position: { top: '25%', left: '15%' }
        },
        {
            id: 'motor_y',
            name: '电机Y下支承点',
            value: (1.2 + (Math.random() - 0.5) * 0.4).toFixed(1),
            unit: 'mm/s',
            waveform: generateMiniWaveformData(1.1, 1),
            spectrum: generateMiniSpectrumData(150),
            position: { top: '35%', left: '15%' }
        },
        {
            id: 'pump_x',
            name: '水泵X振动',
            value: (0.6 + (Math.random() - 0.5) * 0.2).toFixed(1),
            unit: 'mm/s',
            waveform: generateMiniWaveformData(0.8, 0.6),
            spectrum: generateMiniSpectrumData(120),
            position: { top: '45%', left: '15%' }
        },
        {
            id: 'pump_y',
            name: '水泵Y振动',
            value: (0.5 + (Math.random() - 0.5) * 0.2).toFixed(1),
            unit: 'mm/s',
            waveform: generateMiniWaveformData(0.7, 0.5),
            spectrum: generateMiniSpectrumData(120),
            position: { top: '55%', left: '15%' }
        },
        {
            id: 'upper_x',
            name: '下导X振动',
            value: (1.2 + (Math.random() - 0.5) * 0.3).toFixed(1) + 'μm',
            unit: '',
            waveform: generateMiniWaveformData(1.0, 0.8),
            spectrum: generateMiniSpectrumData(180),
            position: { top: '25%', right: '15%' }
        },
        {
            id: 'upper_y',
            name: '下导Y振动',
            value: (1.3 + (Math.random() - 0.5) * 0.3).toFixed(1) + 'μm',
            unit: '',
            waveform: generateMiniWaveformData(1.1, 0.8),
            spectrum: generateMiniSpectrumData(180),
            position: { top: '35%', right: '15%' }
        },
        {
            id: 'outlet_pressure',
            name: '泵出口压力脉动',
            value: (300 + (Math.random() - 0.5) * 50).toFixed(0) + 'kPa',
            unit: '',
            waveform: generateMiniWaveformData(0.5, 1.2),
            spectrum: generateMiniSpectrumData(100),
            position: { top: '45%', right: '15%' }
        }
    ];
};

// 模拟实时数据
const generateMockData = () => {
    return {
        power: (86.45 + (Math.random() - 0.5) * 2).toFixed(2),
        powerUnit: '218kw',
        speed: (86.45 + (Math.random() - 0.5) * 2).toFixed(2),
        speedUnit: '301.51rpm',
        temperature: '20-28°C'
    };
};

const MainDashboard: React.FC = () => {
    const [isRunning, setIsRunning] = useState(true);
    const [realTimeData, setRealTimeData] = useState(generateMockData());
    const [orbitData, setOrbitData] = useState(generateOrbitData());
    const [vibrationData, setVibrationData] = useState(generateVibrationTrendData());
    const [spectrumData, setSpectrumData] = useState(generateSpectrumData());
    const [waveformData, setWaveformData] = useState(generateWaveformData());
    const [measurementPoints, setMeasurementPoints] = useState(generateMeasurementPoints());

    // 控制各种弹窗和抽屉的显示状态
    const [showOrbitModal, setShowOrbitModal] = useState(false);
    const [showVibrationDrawer, setShowVibrationDrawer] = useState(false);
    const [showSpectrumModal, setShowSpectrumModal] = useState(false);
    const [showWaveformModal, setShowWaveformModal] = useState(false);
    const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
    const [selectedPoint, setSelectedPoint] = useState(null);

    // 模拟实时数据更新
    useEffect(() => {
        if (!isRunning) return;

        const interval = setInterval(() => {
            setRealTimeData(generateMockData());
            setOrbitData(generateOrbitData());
            setVibrationData(generateVibrationTrendData());
            setSpectrumData(generateSpectrumData());
            setWaveformData(generateWaveformData());
            setMeasurementPoints(generateMeasurementPoints());
        }, 2000);

        return () => clearInterval(interval);
    }, [isRunning]);

    return (
        <div className="pump-dashboard">
            {/* 顶部标题栏 */}
            <div className="header">
                <div className="header-left">
                    <div className="nav-tabs">
                        <Button className="nav-tab active">数字孪生</Button>
                        <Button className="nav-tab">三维模型</Button>
                        <Button className="nav-tab">专家诊断</Button>
                        <Button className="nav-tab">历史曲线</Button>
                        <Button className="nav-tab">更多</Button>
                    </div>
                </div>
                <div className="header-center">
                    <h1 className="title">泵组数字孪生智慧测控平台</h1>
                </div>
                <div className="header-right">
                    <div className="weather-info">
                        <span className="weather-icon">☁️</span>
                        <span className="temperature">{realTimeData.temperature}</span>
                    </div>
                    <div className="control-buttons">
                        <Button
                            className="control-btn"
                            icon={<ExpandOutlined />}
                            onClick={() => setShowWaveformModal(true)}
                        >
                            显示模式
                        </Button>
                        <Button
                            className="control-btn"
                            icon={<SettingOutlined />}
                            onClick={() => setShowSettingsDrawer(true)}
                        >
                            设置
                        </Button>
                        <Button className="control-btn">帮助</Button>
                    </div>
                </div>
            </div>

            {/* 主要内容区域 */}
            <div className="main-content">
                {/* 左侧控制面板 */}
                <div className="left-panel">
                    {/* 功率指示器 */}
                    <div className="circular-indicator power">
                        <div className="circle-progress">
                            <div className="circle-value">
                                <span className="value">{realTimeData.power}</span>
                                <span className="unit">{realTimeData.powerUnit}</span>
                            </div>
                        </div>
                        <div className="indicator-label">功率</div>
                    </div>

                    {/* 转速指示器 */}
                    <div className="circular-indicator speed">
                        <div className="circle-progress">
                            <div className="circle-value">
                                <span className="value">{realTimeData.speed}</span>
                                <span className="unit">{realTimeData.speedUnit}</span>
                            </div>
                        </div>
                        <div className="indicator-label">转速</div>
                    </div>

                    {/* 平台按钮 */}
                    <div className="platform-buttons">
                        <Button
                            className="platform-btn"
                            onClick={() => setShowOrbitModal(true)}
                        >
                            数字孪生平台
                        </Button>
                        <Button
                            className="platform-btn"
                            onClick={() => setShowVibrationDrawer(true)}
                        >
                            历史曲线平台
                        </Button>
                        <Button
                            className="platform-btn"
                            onClick={() => setShowSpectrumModal(true)}
                        >
                            智能诊断平台
                        </Button>
                        <Button className="platform-btn">辅助决策平台</Button>
                    </div>
                </div>

                {/* 中间泵组模型区域 */}
                <div className="center-model">
                    {/* 左侧测点波形显示 */}
                    <div className="left-measurement-points">
                        {measurementPoints.slice(0, 4).map((point, index) => (
                            <div key={point.id} className="measurement-point-card">
                                <div className="point-header">
                                    <Checkbox size="small" />
                                    <span className="point-name">{point.name}: {point.value}{point.unit}</span>
                                </div>
                                <div className="mini-chart-container">
                                    <div className="mini-waveform">
                                        <svg width="120" height="40" viewBox="0 0 120 40">
                                            <polyline
                                                fill="none"
                                                stroke="#00ff88"
                                                strokeWidth="1"
                                                points={point.waveform.map((d, i) => `${i * 1.2},${20 + d.y * 0.3}`).join(' ')}
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 中央泵组图片/模型 */}
                    <div className="pump-model">
                        <div className="pump-image">
                            {/* 这里可以放置实际的泵组图片 */}
                            <img
                                src="/api/placeholder/400/300"
                                alt="泵组设备"
                                className="pump-equipment-image"
                                onError={(e) => {
                                    // 如果图片加载失败，显示占位符
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                            />
                            <div className="model-placeholder" style={{ display: 'flex' }}>
                                <div className="pump-icon">⚙️</div>
                                <p>泵组设备图</p>
                                <p>点击测点查看详细分析</p>
                            </div>
                        </div>

                        {/* 测点连接线和标注 */}
                        {measurementPoints.map((point, index) => (
                            <div
                                key={point.id}
                                className={`measurement-point-indicator ${point.id}`}
                                style={point.position}
                                onClick={() => {
                                    setSelectedPoint(point);
                                    setShowWaveformModal(true);
                                }}
                            >
                                <div className="point-dot"></div>
                                <div className="point-line"></div>
                            </div>
                        ))}
                    </div>

                    {/* 右侧测点波形显示 */}
                    <div className="right-measurement-points">
                        {measurementPoints.slice(4).map((point, index) => (
                            <div key={point.id} className="measurement-point-card">
                                <div className="point-header">
                                    <span className="point-name">{point.name}: {point.value}</span>
                                    <Checkbox size="small" />
                                </div>
                                <div className="mini-chart-container">
                                    <div className="mini-waveform">
                                        <svg width="120" height="40" viewBox="0 0 120 40">
                                            <polyline
                                                fill="none"
                                                stroke="#00ff88"
                                                strokeWidth="1"
                                                points={point.waveform.map((d, i) => `${i * 1.2},${20 + d.y * 0.3}`).join(' ')}
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 底部轴心轨迹图 */}
                    <div className="bottom-orbit-charts">
                        <div className="orbit-chart-item">
                            <div className="orbit-header">
                                <Checkbox size="small" />
                                <span>下导轴心轨迹</span>
                            </div>
                            <div className="mini-orbit">
                                <OrbitChart
                                    title=""
                                    data={orbitData}
                                    size={80}
                                    color="#00ff88"
                                />
                                <div className="orbit-scale">
                                    <span>-200</span>
                                    <span>200</span>
                                </div>
                            </div>
                        </div>
                        <div className="orbit-chart-item">
                            <div className="orbit-header">
                                <Checkbox size="small" />
                                <span>水导轴心轨迹</span>
                            </div>
                            <div className="mini-orbit">
                                <OrbitChart
                                    title=""
                                    data={orbitData}
                                    size={80}
                                    color="#ff9500"
                                />
                                <div className="orbit-scale">
                                    <span>-200</span>
                                    <span>200</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 告警信息 */}
                    <div className="alarm-info">
                        <div className="alarm-status">
                            <span className="status-dot online"></span>
                            <span>告警信息</span>
                        </div>
                        <div className="status-right">
                            <span>当前: Windows</span>
                        </div>
                    </div>
                </div>

                {/* 右侧控制面板 */}
                <div className="right-panel">
                    {/* 指标显示设置 */}
                    <div className="indicator-settings">
                        <h3>指标显示设置</h3>
                        <div className="settings-content">
                            <div className="setting-item">
                                <span>水泵电机运行状态监测机组</span>
                                <span>运行</span>
                            </div>
                            <div className="setting-item">
                                <span>型号: XYXXX2000</span>
                                <span>压力</span>
                            </div>
                            <div className="setting-item">
                                <span>额定功率: 250 kW</span>
                                <span>压力脉动</span>
                            </div>
                            <div className="setting-item">
                                <span>额定电流: 445 A</span>
                            </div>
                            <div className="setting-item">
                                <span>转速: 0-70 r/min</span>
                                <span>当前转速: 70 r/min</span>
                            </div>
                            <div className="setting-item">
                                <span>出厂日期: 2024-07</span>
                            </div>
                        </div>

                        {/* 振动控制选项 */}
                        <div className="vibration-controls">
                            <div className="control-row">
                                <Checkbox>上导振动</Checkbox>
                                <Checkbox>上导振动</Checkbox>
                            </div>
                            <div className="control-row">
                                <Checkbox>下导振动</Checkbox>
                                <Checkbox>下导振动</Checkbox>
                            </div>
                            <div className="control-row">
                                <Checkbox>水导振动</Checkbox>
                                <Checkbox>水导振动</Checkbox>
                            </div>
                        </div>

                        {/* 摆度参数 */}
                        <div className="swing-params">
                            <h4>摆度参数</h4>
                            <div className="param-display">
                                <div className="param-item">
                                    <span>水导</span>
                                    <div className="param-details">
                                        <span>主导: xxx</span>
                                        <span>从导: xxx</span>
                                        <span>总摆度: xxx</span>
                                        <span>Elev: xxx(m)</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 水导轨迹图 */}
                        <div className="orbit-section">
                            <div className="orbit-header">
                                <Checkbox>水导</Checkbox>
                                <span>全部/反选</span>
                            </div>
                            <div className="orbit-charts">
                                <div className="orbit-chart-container">
                                    <OrbitChart
                                        title=""
                                        data={orbitData}
                                        size={120}
                                        color="#00ff88"
                                    />
                                    <span className="chart-label">-200 200</span>
                                </div>
                                <div className="orbit-chart-container">
                                    <OrbitChart
                                        title=""
                                        data={orbitData}
                                        size={120}
                                        color="#00ff88"
                                    />
                                    <span className="chart-label">-200 200</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 底部状态栏 */}
            <div className="bottom-status">
                <span>合肥信息</span>
                <span className="status-right">当前: Windows</span>
            </div>

            {/* 轴心轨迹弹窗 */}
            <Modal
                title="轴心轨迹分析"
                open={showOrbitModal}
                onCancel={() => setShowOrbitModal(false)}
                width={800}
                footer={null}
                className="chart-modal"
            >
                <div style={{ display: 'flex', gap: '20px', height: '400px' }}>
                    <div style={{ flex: 1 }}>
                        <h4>上导轴承轨迹</h4>
                        <OrbitChart
                            title="上导轴承"
                            data={orbitData}
                            size={300}
                            color="#00ff88"
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h4>下导轴承轨迹</h4>
                        <OrbitChart
                            title="下导轴承"
                            data={orbitData}
                            size={300}
                            color="#ff9500"
                        />
                    </div>
                </div>
            </Modal>

            {/* 振动趋势抽屉 */}
            <Drawer
                title="振动趋势分析"
                placement="right"
                open={showVibrationDrawer}
                onClose={() => setShowVibrationDrawer(false)}
                width={600}
                className="chart-drawer"
            >
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <h4>电机振动趋势</h4>
                        <VibrationChart
                            title="电机振动"
                            value={parseFloat((Math.max(...vibrationData)).toFixed(1))}
                            unit="mm/s"
                            data={vibrationData}
                            color="#ff9500"
                            width={550}
                            height={120}
                            showCheckbox={false}
                        />
                    </div>
                    <div>
                        <h4>水泵振动趋势</h4>
                        <VibrationChart
                            title="水泵振动"
                            value={parseFloat((Math.max(...vibrationData) * 0.6).toFixed(1))}
                            unit="mm/s"
                            data={vibrationData.map(v => v * 0.6)}
                            color="#00ff88"
                            width={550}
                            height={120}
                            showCheckbox={false}
                        />
                    </div>
                </div>
            </Drawer>

            {/* 频谱分析弹窗 */}
            <Modal
                title="频谱分析"
                open={showSpectrumModal}
                onCancel={() => setShowSpectrumModal(false)}
                width={900}
                footer={null}
                className="chart-modal"
            >
                <div style={{ height: '500px' }}>
                    <SpectrumChart data={spectrumData} />
                </div>
            </Modal>

            {/* 测点详细分析弹窗 */}
            <Modal
                title={selectedPoint ? `${selectedPoint.name} - 详细分析` : "测点分析"}
                open={showWaveformModal}
                onCancel={() => {
                    setShowWaveformModal(false);
                    setSelectedPoint(null);
                }}
                width={1000}
                footer={null}
                className="chart-modal"
            >
                {selectedPoint && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '500px' }}>
                        <div style={{ display: 'flex', gap: '20px', height: '200px' }}>
                            <div style={{ flex: 1 }}>
                                <h4>时域波形</h4>
                                <div style={{ height: '160px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(100,150,200,0.3)', borderRadius: '4px', padding: '10px' }}>
                                    <svg width="100%" height="100%" viewBox="0 0 400 140">
                                        <polyline
                                            fill="none"
                                            stroke="#00ff88"
                                            strokeWidth="2"
                                            points={selectedPoint.waveform.map((d, i) => `${i * 4},${70 + d.y}`).join(' ')}
                                        />
                                        <text x="10" y="20" fill="rgba(255,255,255,0.7)" fontSize="12">
                                            {selectedPoint.value}{selectedPoint.unit}
                                        </text>
                                    </svg>
                                </div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4>频域频谱</h4>
                                <div style={{ height: '160px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(100,150,200,0.3)', borderRadius: '4px', padding: '10px' }}>
                                    <svg width="100%" height="100%" viewBox="0 0 400 140">
                                        {selectedPoint.spectrum.map((d, i) => (
                                            <rect
                                                key={i}
                                                x={i * 8}
                                                y={140 - d.y}
                                                width="6"
                                                height={d.y}
                                                fill="#ff9500"
                                                opacity="0.8"
                                            />
                                        ))}
                                        <text x="10" y="20" fill="rgba(255,255,255,0.7)" fontSize="12">
                                            频率 (Hz)
                                        </text>
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div style={{ flex: 1 }}>
                            <h4>完整时域波形</h4>
                            <div style={{ height: '240px' }}>
                                <WaveformChart data={waveformData} />
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* 设置抽屉 */}
            <Drawer
                title="系统设置"
                placement="right"
                open={showSettingsDrawer}
                onClose={() => setShowSettingsDrawer(false)}
                width={400}
                className="settings-drawer"
            >
                <div className="settings-content">
                    <div className="setting-section">
                        <h4>显示设置</h4>
                        <div className="setting-item">
                            <Checkbox defaultChecked>显示振动数据</Checkbox>
                        </div>
                        <div className="setting-item">
                            <Checkbox defaultChecked>显示温度信息</Checkbox>
                        </div>
                        <div className="setting-item">
                            <Checkbox>显示告警信息</Checkbox>
                        </div>
                    </div>

                    <div className="setting-section">
                        <h4>数据更新</h4>
                        <div className="setting-item">
                            <span>更新频率: </span>
                            <Button size="small" onClick={() => setIsRunning(!isRunning)}>
                                {isRunning ? '停止' : '开始'}
                            </Button>
                        </div>
                    </div>

                    <div className="setting-section">
                        <h4>图表设置</h4>
                        <div className="setting-item">
                            <Button
                                block
                                onClick={() => {
                                    setShowOrbitModal(true);
                                    setShowSettingsDrawer(false);
                                }}
                            >
                                打开轴心轨迹
                            </Button>
                        </div>
                        <div className="setting-item">
                            <Button
                                block
                                onClick={() => {
                                    setShowVibrationDrawer(true);
                                    setShowSettingsDrawer(false);
                                }}
                            >
                                打开振动分析
                            </Button>
                        </div>
                        <div className="setting-item">
                            <Button
                                block
                                onClick={() => {
                                    setShowSpectrumModal(true);
                                    setShowSettingsDrawer(false);
                                }}
                            >
                                打开频谱分析
                            </Button>
                        </div>
                    </div>
                </div>
            </Drawer>
        </div>
    );
};

export default MainDashboard;
