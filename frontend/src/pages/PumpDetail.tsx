import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Tabs, Button, Statistic, Descriptions, Badge, Spin } from 'antd';
import { ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons';

// 导入组件
import PipelineView from '../components/visualization/PipelineView';
import WaveformChart from '../components/visualization/WaveformChart';
import SpectrumChart from '../components/visualization/SpectrumChart';
import ProgressRing from '../components/visualization/ProgressRing';
import AxisTrajectory from '../components/visualization/AxisTrajectory';

// 模拟泵组详细数据
const mockPumpData = {
    1: {
        id: 1,
        name: '1号泵组',
        status: 'normal',
        model: 'ZW-100-200',
        manufacturer: '某某泵业有限公司',
        installDate: '2022-05-15',
        lastMaintenance: '2023-06-20',
        parameters: {
            temperature: 42.5,
            pressure: 5.8,
            vibration: 1.2,
            flow: 120.5,
            speed: 1450,
            power: 75.3,
            efficiency: 87.2,
        },
        channels: [
            { id: 1, name: '轴承温度', value: 42.5, unit: '°C', status: 'normal', threshold: 70 },
            { id: 2, name: '振动位移', value: 1.2, unit: 'mm/s', status: 'normal', threshold: 3.0 },
            { id: 3, name: '轴向位移', value: 0.5, unit: 'mm', status: 'normal', threshold: 1.5 },
            { id: 4, name: '出口压力', value: 5.8, unit: 'MPa', status: 'normal', threshold: 8.0 },
            { id: 5, name: '电机电流', value: 75.3, unit: 'A', status: 'normal', threshold: 100 },
            { id: 6, name: '轴功率', value: 87.2, unit: 'kW', status: 'normal', threshold: 110 },
        ]
    },
    2: {
        id: 2,
        name: '2号泵组',
        status: 'warning',
        model: 'ZW-100-200',
        manufacturer: '某某泵业有限公司',
        installDate: '2022-05-15',
        lastMaintenance: '2023-05-10',
        parameters: {
            temperature: 58.2,
            pressure: 6.2,
            vibration: 2.8,
            flow: 118.3,
            speed: 1455,
            power: 78.5,
            efficiency: 85.1,
        },
        channels: [
            { id: 1, name: '轴承温度', value: 58.2, unit: '°C', status: 'normal', threshold: 70 },
            { id: 2, name: '振动位移', value: 2.8, unit: 'mm/s', status: 'warning', threshold: 3.0 },
            { id: 3, name: '轴向位移', value: 0.7, unit: 'mm', status: 'normal', threshold: 1.5 },
            { id: 4, name: '出口压力', value: 6.2, unit: 'MPa', status: 'normal', threshold: 8.0 },
            { id: 5, name: '电机电流', value: 78.5, unit: 'A', status: 'normal', threshold: 100 },
            { id: 6, name: '轴功率', value: 85.1, unit: 'kW', status: 'normal', threshold: 110 },
        ]
    }
};

// 模拟波形数据
const generateWaveformData = (length = 100) => {
    const data = [];
    for (let i = 0; i < length; i++) {
        data.push({
            time: i,
            value: Math.sin(i / 10) * 3 + Math.random() * 0.5,
        });
    }
    return data;
};

// 模拟频谱数据
const generateSpectrumData = (length = 50) => {
    const data = [];
    for (let i = 0; i < length; i++) {
        let value = 0;
        if (i === 10) value = 5 + Math.random() * 2; // 主频
        else if (i === 20) value = 3 + Math.random() * 1.5; // 二次谐波
        else if (i === 30) value = 1.5 + Math.random() * 1; // 三次谐波
        else value = Math.random() * 0.5;

        data.push({
            frequency: i * 10,
            amplitude: value,
        });
    }
    return data;
};

// 模拟轴心轨迹数据
const generateAxisData = (points = 100) => {
    const data = [];
    const radius = 0.5;
    for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        data.push({
            x: Math.cos(angle) * radius + Math.random() * 0.1,
            y: Math.sin(angle) * radius + Math.random() * 0.1,
        });
    }
    return data;
};

const PumpDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [pumpData, setPumpData] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedChannel, setSelectedChannel] = useState<number | null>(null);

    // 模拟数据加载
    useEffect(() => {
        if (id) {
            setTimeout(() => {
                setPumpData(mockPumpData[parseInt(id) as keyof typeof mockPumpData] || null);
                setLoading(false);
            }, 1000);
        }
    }, [id]);

    // 获取状态对应的标签
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'normal':
                return <Badge status="success" text="正常" />;
            case 'warning':
                return <Badge status="warning" text="警告" />;
            case 'error':
                return <Badge status="error" text="异常" />;
            default:
                return <Badge status="default" text="未知" />;
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (!pumpData) {
        return (
            <div>
                <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
                    返回首页
                </Button>
                <div style={{ marginTop: 20 }}>未找到泵组数据</div>
            </div>
        );
    }

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
                    返回首页
                </Button>
                <Button icon={<ReloadOutlined />} onClick={() => setLoading(true)}>
                    刷新数据
                </Button>
            </div>

            <Card title={`${pumpData.name} 详细信息`} extra={getStatusBadge(pumpData.status)}>
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    items={[
                        {
                            key: 'overview',
                            label: '概览',
                            children: (
                                <>
                                    <Row gutter={16}>
                                        <Col span={16}>
                                            <Card title="泵组管道视图" style={{ marginBottom: 16 }}>
                                                <PipelineView pumpData={pumpData} />
                                            </Card>
                                        </Col>
                                        <Col span={8}>
                                            <Card title="运行参数" style={{ marginBottom: 16 }}>
                                                <Row gutter={[16, 16]}>
                                                    {Object.entries(pumpData.parameters).map(([key, value]: [string, any]) => (
                                                        <Col span={12} key={key}>
                                                            <ProgressRing
                                                                title={key === 'temperature' ? '温度' :
                                                                    key === 'pressure' ? '压力' :
                                                                        key === 'vibration' ? '振动' :
                                                                            key === 'flow' ? '流量' :
                                                                                key === 'speed' ? '转速' :
                                                                                    key === 'power' ? '功率' :
                                                                                        key === 'efficiency' ? '效率' : key}
                                                                value={value}
                                                                max={key === 'temperature' ? 100 :
                                                                    key === 'pressure' ? 10 :
                                                                        key === 'vibration' ? 5 :
                                                                            key === 'flow' ? 200 :
                                                                                key === 'speed' ? 2000 :
                                                                                    key === 'power' ? 150 :
                                                                                        key === 'efficiency' ? 100 : 100}
                                                                unit={key === 'temperature' ? '°C' :
                                                                    key === 'pressure' ? 'MPa' :
                                                                        key === 'vibration' ? 'mm/s' :
                                                                            key === 'flow' ? 'm³/h' :
                                                                                key === 'speed' ? 'rpm' :
                                                                                    key === 'power' ? 'kW' :
                                                                                        key === 'efficiency' ? '%' : ''}
                                                            />
                                                        </Col>
                                                    ))}
                                                </Row>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Card title="泵组基本信息">
                                        <Descriptions bordered column={3}>
                                            <Descriptions.Item label="泵组型号">{pumpData.model}</Descriptions.Item>
                                            <Descriptions.Item label="制造商">{pumpData.manufacturer}</Descriptions.Item>
                                            <Descriptions.Item label="安装日期">{pumpData.installDate}</Descriptions.Item>
                                            <Descriptions.Item label="最近维护">{pumpData.lastMaintenance}</Descriptions.Item>
                                            <Descriptions.Item label="运行状态">{getStatusBadge(pumpData.status)}</Descriptions.Item>
                                        </Descriptions>
                                    </Card>
                                </>
                            ),
                        },
                        {
                            key: 'waveform',
                            label: '波形分析',
                            children: (
                                <Row gutter={16}>
                                    <Col span={6}>
                                        <Card title="信道列表">
                                            <div style={{ maxHeight: 400, overflow: 'auto' }}>
                                                {pumpData.channels.map((channel: any) => (
                                                    <div
                                                        key={channel.id}
                                                        style={{
                                                            padding: '10px',
                                                            margin: '5px 0',
                                                            cursor: 'pointer',
                                                            backgroundColor: selectedChannel === channel.id ? '#e6f7ff' : 'transparent',
                                                            borderLeft: selectedChannel === channel.id ? '3px solid #1890ff' : '3px solid transparent',
                                                        }}
                                                        onClick={() => setSelectedChannel(channel.id)}
                                                    >
                                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                            <span>{channel.name}</span>
                                                            {getStatusBadge(channel.status)}
                                                        </div>
                                                        <div>
                                                            <span style={{ fontSize: 18, fontWeight: 'bold' }}>{channel.value}</span>
                                                            <span style={{ marginLeft: 5 }}>{channel.unit}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </Card>
                                    </Col>
                                    <Col span={18}>
                                        <Card title="波形图" style={{ marginBottom: 16 }}>
                                            <WaveformChart data={generateWaveformData()} />
                                        </Card>
                                        <Card title="频谱图">
                                            <SpectrumChart data={generateSpectrumData()} />
                                        </Card>
                                    </Col>
                                </Row>
                            ),
                        },
                        {
                            key: 'axis',
                            label: '轴心轨迹',
                            children: (
                                <Card title="轴心轨迹分析">
                                    <Row gutter={16}>
                                        <Col span={16}>
                                            <AxisTrajectory data={generateAxisData()} />
                                        </Col>
                                        <Col span={8}>
                                            <Card title="轨迹参数">
                                                <Descriptions bordered column={1}>
                                                    <Descriptions.Item label="轨迹半径">0.52 mm</Descriptions.Item>
                                                    <Descriptions.Item label="偏心率">0.15</Descriptions.Item>
                                                    <Descriptions.Item label="相位角">32.5°</Descriptions.Item>
                                                    <Descriptions.Item label="旋转方向">顺时针</Descriptions.Item>
                                                    <Descriptions.Item label="状态评估">正常</Descriptions.Item>
                                                </Descriptions>
                                            </Card>
                                        </Col>
                                    </Row>
                                </Card>
                            ),
                        },
                    ]}
                />
            </Card>
        </div>
    );
};

export default PumpDetail; 