import React, { useState } from 'react';
import { Card, Row, Col, InputNumber, Typography, Button, Space, message } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import './DataProcessingSettings.scss';

const { Text } = Typography;

interface DataProcessingConfig {
    dataInterval: number; // 数据间隔 (s)
    calculationInterval: number; // 计算间隔 (s)
    dataRetention: number; // 数据保留 (天)
    dataUpdateInterval: number; // 数据更新间隔 (s)
    samplingFrequency: number; // 采样频率 (Hz)
}

const DataProcessingSettings: React.FC = () => {
    const [config, setConfig] = useState<DataProcessingConfig>({
        dataInterval: 5,
        calculationInterval: 8,
        dataRetention: 0.125, // 3小时 = 0.125天
        dataUpdateInterval: 2,
        samplingFrequency: 512
    });

    const [loading, setLoading] = useState(false);

    const handleConfigChange = (key: keyof DataProcessingConfig, value: number | null) => {
        if (value !== null) {
            setConfig(prev => ({
                ...prev,
                [key]: value
            }));
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            // 模拟保存配置的API调用
            await new Promise(resolve => setTimeout(resolve, 1000));
            message.success('配置保存成功');
        } catch (error) {
            message.error('配置保存失败');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setConfig({
            dataInterval: 5,
            calculationInterval: 8,
            dataRetention: 0.125,
            dataUpdateInterval: 2,
            samplingFrequency: 512
        });
        message.info('配置已重置为默认值');
    };

    return (
        <div className="data-processing-settings">
            <Card 
                title="数据处理设置" 
                className="settings-card"
                extra={
                    <Space>
                        <Button 
                            icon={<ReloadOutlined />} 
                            onClick={handleReset}
                            size="small"
                        >
                            重置
                        </Button>
                        <Button 
                            type="primary" 
                            icon={<SaveOutlined />} 
                            onClick={handleSave}
                            loading={loading}
                            size="small"
                        >
                            保存
                        </Button>
                    </Space>
                }
            >
                <Row gutter={[24, 24]}>
                    <Col span={12}>
                        <div className="setting-item">
                            <Text strong className="setting-label">数据间隔：</Text>
                            <div className="setting-control">
                                <InputNumber
                                    value={config.dataInterval}
                                    onChange={(value) => handleConfigChange('dataInterval', value)}
                                    min={1}
                                    max={60}
                                    step={1}
                                    className="setting-input"
                                />
                                <Text className="setting-unit">s</Text>
                            </div>
                        </div>
                    </Col>

                    <Col span={12}>
                        <div className="setting-item">
                            <Text strong className="setting-label">计算间隔：</Text>
                            <div className="setting-control">
                                <InputNumber
                                    value={config.calculationInterval}
                                    onChange={(value) => handleConfigChange('calculationInterval', value)}
                                    min={1}
                                    max={60}
                                    step={1}
                                    className="setting-input"
                                />
                                <Text className="setting-unit">s</Text>
                            </div>
                        </div>
                    </Col>

                    <Col span={12}>
                        <div className="setting-item">
                            <Text strong className="setting-label">数据保留：</Text>
                            <div className="setting-control">
                                <InputNumber
                                    value={config.dataRetention}
                                    onChange={(value) => handleConfigChange('dataRetention', value)}
                                    min={0.01}
                                    max={365}
                                    step={0.125}
                                    precision={3}
                                    className="setting-input"
                                />
                                <Text className="setting-unit">天</Text>
                            </div>
                        </div>
                    </Col>

                    <Col span={12}>
                        <div className="setting-item">
                            <Text strong className="setting-label">数据更新间隔：</Text>
                            <div className="setting-control">
                                <InputNumber
                                    value={config.dataUpdateInterval}
                                    onChange={(value) => handleConfigChange('dataUpdateInterval', value)}
                                    min={1}
                                    max={60}
                                    step={1}
                                    className="setting-input"
                                />
                                <Text className="setting-unit">s</Text>
                            </div>
                        </div>
                    </Col>

                    <Col span={12}>
                        <div className="setting-item">
                            <Text strong className="setting-label">采样频率：</Text>
                            <div className="setting-control">
                                <InputNumber
                                    value={config.samplingFrequency}
                                    onChange={(value) => handleConfigChange('samplingFrequency', value)}
                                    min={1}
                                    max={10000}
                                    step={1}
                                    className="setting-input"
                                />
                                <Text className="setting-unit">Hz</Text>
                            </div>
                        </div>
                    </Col>
                </Row>

                <div className="settings-description">
                    <Text type="secondary">
                        * 数据间隔：系统采集数据的时间间隔<br/>
                        * 计算间隔：数据处理和计算的时间间隔<br/>
                        * 数据保留：历史数据在系统中保留的时间<br/>
                        * 数据更新间隔：界面数据刷新的时间间隔<br/>
                        * 采样频率：传感器数据采样的频率
                    </Text>
                </div>
            </Card>
        </div>
    );
};

export default DataProcessingSettings;
