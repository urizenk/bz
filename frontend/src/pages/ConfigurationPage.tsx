import React, { useState } from 'react';
import { Tabs, Button, Space, Modal, message } from 'antd';
import { SettingOutlined, DatabaseOutlined, BgColorsOutlined, AimOutlined, SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import DataProcessingSettings from '../components/DataProcessingSettings';
import PageSettings from '../components/PageSettings';
import MeasurementPointSettings from '../components/MeasurementPointSettings';
import './ConfigurationPage.scss';

const { TabPane } = Tabs;

const ConfigurationPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('data-processing');
    const [loading, setLoading] = useState(false);

    const handleSaveAll = async () => {
        Modal.confirm({
            title: '保存所有配置',
            content: '确定要保存所有配置项吗？这将覆盖当前的系统设置。',
            okText: '确定',
            cancelText: '取消',
            className: 'config-confirm-modal',
            onOk: async () => {
                setLoading(true);
                try {
                    // 模拟保存所有配置的API调用
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    message.success('所有配置保存成功');
                } catch (error) {
                    message.error('配置保存失败');
                } finally {
                    setLoading(false);
                }
            }
        });
    };

    const handleResetAll = () => {
        Modal.confirm({
            title: '重置所有配置',
            content: '确定要重置所有配置项为默认值吗？此操作不可撤销。',
            okText: '确定',
            cancelText: '取消',
            className: 'config-confirm-modal',
            onOk: () => {
                message.info('所有配置已重置为默认值');
                // 这里可以触发各个子组件的重置方法
            }
        });
    };

    const handleExportConfig = () => {
        // 导出配置的逻辑
        const config = {
            dataProcessing: {
                dataInterval: 5,
                calculationInterval: 8,
                dataRetention: 0.125,
                dataUpdateInterval: 2,
                samplingFrequency: 512
            },
            pageSettings: {
                normalColor: '#52c41a',
                warningColor: '#faad14',
                alarmColor: '#1890ff'
            },
            measurementPoints: [
                { id: 1, name: '上导X振度', pointId: '244978', lowerLimit: 0, warningValue: 160, stopValue: 250 },
                { id: 2, name: '上导Y振度', pointId: '244979', lowerLimit: 0, warningValue: 160, stopValue: 250 },
                { id: 3, name: '下导X振度', pointId: '244980', lowerLimit: 0, warningValue: 180, stopValue: 260 },
                { id: 4, name: '下导Y振度', pointId: '244981', lowerLimit: 0, warningValue: 180, stopValue: 260 }
            ]
        };

        const dataStr = JSON.stringify(config, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `platform-config-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        message.success('配置文件导出成功');
    };

    return (
        <div className="configuration-page">
            <div className="page-header">
                <div className="header-left">
                    <h1>平台配置</h1>
                    <div className="breadcrumb">
                        <span>系统设置</span>
                        <span className="separator">/</span>
                        <span>平台配置</span>
                    </div>
                </div>
                <div className="header-right">
                    <Space>
                        <Button 
                            icon={<ReloadOutlined />}
                            onClick={handleResetAll}
                        >
                            重置全部
                        </Button>
                        <Button 
                            type="default"
                            onClick={handleExportConfig}
                        >
                            导出配置
                        </Button>
                        <Button 
                            type="primary" 
                            icon={<SaveOutlined />}
                            onClick={handleSaveAll}
                            loading={loading}
                        >
                            保存全部
                        </Button>
                    </Space>
                </div>
            </div>

            <div className="page-content">
                <Tabs 
                    activeKey={activeTab} 
                    onChange={setActiveTab}
                    className="config-tabs"
                    size="large"
                    tabPosition="left"
                >
                    <TabPane 
                        tab={
                            <span>
                                <DatabaseOutlined />
                                数据处理设置
                            </span>
                        } 
                        key="data-processing"
                    >
                        <DataProcessingSettings />
                    </TabPane>
                    
                    <TabPane 
                        tab={
                            <span>
                                <BgColorsOutlined />
                                页面设置
                            </span>
                        } 
                        key="page-settings"
                    >
                        <PageSettings />
                    </TabPane>
                    
                    <TabPane 
                        tab={
                            <span>
                                <AimOutlined />
                                测点配置
                            </span>
                        } 
                        key="measurement-points"
                    >
                        <MeasurementPointSettings />
                    </TabPane>
                </Tabs>
            </div>
        </div>
    );
};

export default ConfigurationPage;
