import React, { useState } from 'react';
import { Card, Switch, Checkbox, Select, Button, Row, Col } from 'antd';
import { SettingOutlined, EyeOutlined, BarChartOutlined, ZoomInOutlined } from '@ant-design/icons';
import SpectrumModal from '../charts/SpectrumModal';
import './ConfigurationPanel.scss';

const { Option } = Select;

interface ConfigurationPanelProps {
    pumpData: any;
    config: {
        showIndicators: boolean;
        vibrationDirections: {
            upDown: boolean;
            leftRight: boolean;
            axialUp: boolean;
            axialDown: boolean;
            radialHorizontal: boolean;
            radialVertical: boolean;
        };
        vibrationParams: {
            waterLevel: string;
            frequency: string;
            amplitude: string;
            phase: string;
        };
    };
    onConfigChange: (config: any) => void;
}

const ConfigurationPanel: React.FC<ConfigurationPanelProps> = ({
    pumpData,
    config,
    onConfigChange
}) => {
    const [spectrumModalVisible, setSpectrumModalVisible] = useState(false);
    const handleSwitchChange = (key: string, checked: boolean) => {
        onConfigChange({
            ...config,
            [key]: checked
        });
    };

    const handleVibrationDirectionChange = (direction: string, checked: boolean) => {
        onConfigChange({
            ...config,
            vibrationDirections: {
                ...config.vibrationDirections,
                [direction]: checked
            }
        });
    };

    const handleParamChange = (param: string, value: string) => {
        onConfigChange({
            ...config,
            vibrationParams: {
                ...config.vibrationParams,
                [param]: value
            }
        });
    };

    return (
        <div className="configuration-panel">
            {/* 显示设置 */}
            <Card 
                title={
                    <div className="panel-title">
                        <EyeOutlined />
                        <span>显示设置</span>
                    </div>
                }
                size="small"
                className="config-card"
            >
                <div className="config-item">
                    <span>显示指示器</span>
                    <Switch
                        checked={config.showIndicators}
                        onChange={(checked) => handleSwitchChange('showIndicators', checked)}
                        size="small"
                    />
                </div>
            </Card>

            {/* 振动方向设置 */}
            <Card 
                title={
                    <div className="panel-title">
                        <BarChartOutlined />
                        <span>振动方向</span>
                    </div>
                }
                size="small"
                className="config-card"
            >
                <div className="vibration-directions">
                    <Row gutter={[8, 8]}>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.upDown}
                                onChange={(e) => handleVibrationDirectionChange('upDown', e.target.checked)}
                            >
                                上下
                            </Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.leftRight}
                                onChange={(e) => handleVibrationDirectionChange('leftRight', e.target.checked)}
                            >
                                左右
                            </Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.axialUp}
                                onChange={(e) => handleVibrationDirectionChange('axialUp', e.target.checked)}
                            >
                                轴向上
                            </Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.axialDown}
                                onChange={(e) => handleVibrationDirectionChange('axialDown', e.target.checked)}
                            >
                                轴向下
                            </Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.radialHorizontal}
                                onChange={(e) => handleVibrationDirectionChange('radialHorizontal', e.target.checked)}
                            >
                                径向水平
                            </Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox
                                checked={config.vibrationDirections.radialVertical}
                                onChange={(e) => handleVibrationDirectionChange('radialVertical', e.target.checked)}
                            >
                                径向垂直
                            </Checkbox>
                        </Col>
                    </Row>
                </div>
            </Card>

            {/* 振动参数设置 */}
            <Card 
                title={
                    <div className="panel-title">
                        <SettingOutlined />
                        <span>振动参数</span>
                    </div>
                }
                size="small"
                className="config-card"
            >
                <div className="param-item">
                    <label>水位</label>
                    <Select
                        value={config.vibrationParams.waterLevel}
                        onChange={(value) => handleParamChange('waterLevel', value)}
                        size="small"
                        style={{ width: '100%' }}
                    >
                        <Option value="xxx">xxx</Option>
                        <Option value="high">高</Option>
                        <Option value="medium">中</Option>
                        <Option value="low">低</Option>
                    </Select>
                </div>

                <div className="param-item">
                    <label>频率</label>
                    <Select
                        value={config.vibrationParams.frequency}
                        onChange={(value) => handleParamChange('frequency', value)}
                        size="small"
                        style={{ width: '100%' }}
                    >
                        <Option value="xxx">xxx</Option>
                        <Option value="50Hz">50Hz</Option>
                        <Option value="100Hz">100Hz</Option>
                        <Option value="150Hz">150Hz</Option>
                    </Select>
                </div>

                <div className="param-item">
                    <label>幅值</label>
                    <Select
                        value={config.vibrationParams.amplitude}
                        onChange={(value) => handleParamChange('amplitude', value)}
                        size="small"
                        style={{ width: '100%' }}
                        placeholder="请选择"
                    >
                        <Option value="low">低</Option>
                        <Option value="medium">中</Option>
                        <Option value="high">高</Option>
                    </Select>
                </div>

                <div className="param-item">
                    <label>相位</label>
                    <Select
                        value={config.vibrationParams.phase}
                        onChange={(value) => handleParamChange('phase', value)}
                        size="small"
                        style={{ width: '100%' }}
                        placeholder="请选择"
                    >
                        <Option value="0">0°</Option>
                        <Option value="90">90°</Option>
                        <Option value="180">180°</Option>
                        <Option value="270">270°</Option>
                    </Select>
                </div>
            </Card>

            {/* 设备信息 */}
            <Card 
                title="设备信息"
                size="small"
                className="config-card"
            >
                <div className="device-info">
                    <div className="info-item">
                        <span className="label">型号:</span>
                        <span className="value">{pumpData.parameters?.model}</span>
                    </div>
                    <div className="info-item">
                        <span className="label">额定功率:</span>
                        <span className="value">{pumpData.parameters?.ratedPower}kW</span>
                    </div>
                    <div className="info-item">
                        <span className="label">额定转速:</span>
                        <span className="value">{pumpData.parameters?.ratedSpeed}rpm</span>
                    </div>
                </div>
            </Card>

            {/* 频谱分析 */}
            <Card
                title={
                    <div className="panel-title">
                        <ZoomInOutlined />
                        <span>频谱分析</span>
                    </div>
                }
                size="small"
                className="config-card"
            >
                <div className="spectrum-actions">
                    <Button
                        type="primary"
                        size="small"
                        block
                        icon={<ZoomInOutlined />}
                        onClick={() => setSpectrumModalVisible(true)}
                    >
                        下导振动X频谱
                    </Button>
                    <Button
                        size="small"
                        block
                        style={{ marginTop: 8 }}
                        onClick={() => setSpectrumModalVisible(true)}
                    >
                        下导振动Y频谱
                    </Button>
                    <Button
                        size="small"
                        block
                        style={{ marginTop: 8 }}
                        onClick={() => setSpectrumModalVisible(true)}
                    >
                        水导轴向频谱
                    </Button>
                </div>
            </Card>

            {/* 操作按钮 */}
            <div className="panel-actions">
                <Button type="primary" size="small" block>
                    应用设置
                </Button>
                <Button size="small" block style={{ marginTop: 8 }}>
                    重置
                </Button>
            </div>

            {/* 频谱放大弹窗 */}
            <SpectrumModal
                visible={spectrumModalVisible}
                onClose={() => setSpectrumModalVisible(false)}
                title="下导振动X频谱"
            />
        </div>
    );
};

export default ConfigurationPanel;
