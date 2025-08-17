import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ConfigProvider, Button, Typography } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import MainDashboard from './pages/MainDashboard';
import AlarmPage from './pages/AlarmPage';
import ConfigurationPage from './pages/ConfigurationPage';
import DigitalTwinPumpSystem from './pages/DigitalTwinPumpSystem';
import Navigation from './components/Navigation';

const { Title, Paragraph } = Typography;

// 主页组件
const HomePage: React.FC = () => {
    return (
        <div style={{
            padding: '50px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #1a2332 0%, #2d3748 100%)',
            minHeight: '100vh',
            color: '#ffffff'
        }}>
            <Title style={{ color: '#ffffff', marginBottom: '30px' }}>
                泵组数字孪生智慧调控平台
            </Title>
            <Paragraph style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '16px', marginBottom: '40px' }}>
                欢迎使用泵组数字孪生智慧调控平台，这是一个现代化的工业设备监控和管理系统。
            </Paragraph>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                    type="primary"
                    size="large"
                    onClick={() => window.location.href = '/dashboard'}
                    style={{
                        background: 'rgba(74, 144, 226, 0.8)',
                        borderColor: '#4a90e2',
                        height: '50px',
                        padding: '0 30px',
                        fontSize: '16px'
                    }}
                >
                    主仪表板
                </Button>
                <Button
                    type="primary"
                    size="large"
                    onClick={() => window.location.href = '/alarm'}
                    style={{
                        background: 'rgba(74, 144, 226, 0.8)',
                        borderColor: '#4a90e2',
                        height: '50px',
                        padding: '0 30px',
                        fontSize: '16px'
                    }}
                >
                    告警管理
                </Button>
                <Button
                    type="primary"
                    size="large"
                    onClick={() => window.location.href = '/config'}
                    style={{
                        background: 'rgba(74, 144, 226, 0.8)',
                        borderColor: '#4a90e2',
                        height: '50px',
                        padding: '0 30px',
                        fontSize: '16px'
                    }}
                >
                    平台配置
                </Button>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    return (
        <ConfigProvider locale={zhCN}>
            <Routes>
                <Route path="/" element={<DigitalTwinPumpSystem />} />
                <Route path="/dashboard" element={
                    <>
                        <Navigation />
                        <MainDashboard />
                    </>
                } />
                <Route path="/alarm" element={
                    <>
                        <Navigation />
                        <AlarmPage />
                    </>
                } />
                <Route path="/config" element={
                    <>
                        <Navigation />
                        <ConfigurationPage />
                    </>
                } />
                <Route path="/welcome" element={
                    <>
                        <Navigation />
                        <HomePage />
                    </>
                } />
                <Route path="*" element={
                    <>
                        <Navigation />
                        <div style={{
                            padding: '50px',
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, #1a2332 0%, #2d3748 100%)',
                            minHeight: '100vh',
                            color: '#ffffff'
                        }}>
                            <Title style={{ color: '#ffffff' }}>404 - 页面未找到</Title>
                            <Button
                                type="primary"
                                onClick={() => window.location.href = '/'}
                                style={{
                                    background: 'rgba(74, 144, 226, 0.8)',
                                    borderColor: '#4a90e2'
                                }}
                            >
                                返回首页
                            </Button>
                        </div>
                    </>
                } />
            </Routes>
        </ConfigProvider>
    );
};

export default App;