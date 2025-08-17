import React, { useState } from 'react';
import { Card, Row, Col, Typography, Button, Space, message, ColorPicker } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import type { Color } from 'antd/es/color-picker';
import './PageSettings.scss';

const { Text } = Typography;

interface PageConfig {
    normalColor: string; // 正常颜色
    warningColor: string; // 预警颜色
    alarmColor: string; // 轴心轨迹颜色
}

const PageSettings: React.FC = () => {
    const [config, setConfig] = useState<PageConfig>({
        normalColor: '#52c41a', // 绿色
        warningColor: '#faad14', // 黄色
        alarmColor: '#1890ff'  // 蓝色
    });

    const [loading, setLoading] = useState(false);

    const handleColorChange = (key: keyof PageConfig, color: Color) => {
        setConfig(prev => ({
            ...prev,
            [key]: color.toHexString()
        }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            // 模拟保存配置的API调用
            await new Promise(resolve => setTimeout(resolve, 1000));
            message.success('页面设置保存成功');
        } catch (error) {
            message.error('页面设置保存失败');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setConfig({
            normalColor: '#52c41a',
            warningColor: '#faad14',
            alarmColor: '#1890ff'
        });
        message.info('页面设置已重置为默认值');
    };

    return (
        <div className="page-settings">
            <Card 
                title="页面设置" 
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
                    <Col span={8}>
                        <div className="color-setting-item">
                            <Text strong className="setting-label">正常颜色：</Text>
                            <div className="color-control">
                                <ColorPicker
                                    value={config.normalColor}
                                    onChange={(color) => handleColorChange('normalColor', color)}
                                    showText
                                    size="large"
                                    className="color-picker"
                                />
                                <div 
                                    className="color-preview"
                                    style={{ backgroundColor: config.normalColor }}
                                />
                            </div>
                        </div>
                    </Col>

                    <Col span={8}>
                        <div className="color-setting-item">
                            <Text strong className="setting-label">预警颜色：</Text>
                            <div className="color-control">
                                <ColorPicker
                                    value={config.warningColor}
                                    onChange={(color) => handleColorChange('warningColor', color)}
                                    showText
                                    size="large"
                                    className="color-picker"
                                />
                                <div 
                                    className="color-preview"
                                    style={{ backgroundColor: config.warningColor }}
                                />
                            </div>
                        </div>
                    </Col>

                    <Col span={8}>
                        <div className="color-setting-item">
                            <Text strong className="setting-label">轴心轨迹颜色：</Text>
                            <div className="color-control">
                                <ColorPicker
                                    value={config.alarmColor}
                                    onChange={(color) => handleColorChange('alarmColor', color)}
                                    showText
                                    size="large"
                                    className="color-picker"
                                />
                                <div 
                                    className="color-preview"
                                    style={{ backgroundColor: config.alarmColor }}
                                />
                            </div>
                        </div>
                    </Col>
                </Row>

                <div className="color-preview-section">
                    <Text strong>颜色预览效果：</Text>
                    <div className="preview-container">
                        <div className="preview-item">
                            <div 
                                className="preview-circle"
                                style={{ backgroundColor: config.normalColor }}
                            />
                            <Text>正常状态</Text>
                        </div>
                        <div className="preview-item">
                            <div 
                                className="preview-circle"
                                style={{ backgroundColor: config.warningColor }}
                            />
                            <Text>预警状态</Text>
                        </div>
                        <div className="preview-item">
                            <div 
                                className="preview-circle"
                                style={{ backgroundColor: config.alarmColor }}
                            />
                            <Text>轴心轨迹</Text>
                        </div>
                    </div>
                </div>

                <div className="settings-description">
                    <Text type="secondary">
                        * 正常颜色：设备正常运行时的显示颜色<br/>
                        * 预警颜色：设备出现预警时的显示颜色<br/>
                        * 轴心轨迹颜色：轴心轨迹图表的显示颜色
                    </Text>
                </div>
            </Card>
        </div>
    );
};

export default PageSettings;
