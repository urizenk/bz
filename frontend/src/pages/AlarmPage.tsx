import React, { useState } from 'react';
import { Tabs, Button, Space } from 'antd';
import { BarChartOutlined, UnorderedListOutlined, HistoryOutlined, ExportOutlined } from '@ant-design/icons';
import TestAlarmStatistics from '../components/TestAlarmStatistics';
import TestAlarmManagement from '../components/TestAlarmManagement';
import './AlarmPage.scss';

const { TabPane } = Tabs;

const AlarmPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('overview');

    const handleExport = () => {
        // 导出告警数据的逻辑
        console.log('导出告警数据');
    };

    const handleRefresh = () => {
        // 刷新数据的逻辑
        console.log('刷新数据');
    };

    return (
        <div className="alarm-page">
            <div className="page-header">
                <div className="header-left">
                    <h1>泵组数字孪生智慧调控平台</h1>
                    <div className="breadcrumb">
                        <span>当前告警</span>
                        <span className="separator">/</span>
                        <span>历史查询</span>
                    </div>
                </div>
                <div className="header-right">
                    <Space>
                        <Button 
                            type="primary" 
                            icon={<ExportOutlined />}
                            onClick={handleExport}
                        >
                            导出
                        </Button>
                        <Button 
                            icon={<HistoryOutlined />}
                            onClick={handleRefresh}
                        >
                            刷新
                        </Button>
                    </Space>
                </div>
            </div>

            <div className="page-content">
                <Tabs 
                    activeKey={activeTab} 
                    onChange={setActiveTab}
                    className="alarm-tabs"
                    size="large"
                >
                    <TabPane 
                        tab={
                            <span>
                                <BarChartOutlined />
                                告警概览
                            </span>
                        } 
                        key="overview"
                    >
                        <TestAlarmStatistics />
                    </TabPane>
                    
                    <TabPane 
                        tab={
                            <span>
                                <UnorderedListOutlined />
                                当前告警
                            </span>
                        } 
                        key="current"
                    >
                        <TestAlarmManagement />
                    </TabPane>
                    
                    <TabPane 
                        tab={
                            <span>
                                <HistoryOutlined />
                                历史查询
                            </span>
                        } 
                        key="history"
                    >
                        <TestAlarmManagement />
                    </TabPane>
                </Tabs>
            </div>
        </div>
    );
};

export default AlarmPage;
