import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Badge, Dropdown, Avatar, Modal, Tabs } from 'antd';
import {
    HomeOutlined,
    SettingOutlined,
    HistoryOutlined,
    BellOutlined,
    LogoutOutlined,
    UserOutlined,
    ExclamationCircleOutlined,
} from '@ant-design/icons';
import './MainLayout.scss';

const { Header, Content } = Layout;

const MainLayout: React.FC = () => {
    const [currentPlatform, setCurrentPlatform] = useState('digital-twin');
    const [currentUnit, setCurrentUnit] = useState('overall');
    const [showExitModal, setShowExitModal] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // 平台列表
    const platforms = [
        { key: 'digital-twin', label: '数字孪生平台' },
        { key: 'history', label: '历史曲线平台' },
        { key: 'diagnosis', label: '智能诊断平台' },
        { key: 'decision', label: '辅助决策平台' },
    ];

    // 机组列表
    const units = [
        { key: 'unit1', label: '一号机组' },
        { key: 'unit2', label: '二号机组' },
        { key: 'unit3', label: '三号机组' },
        { key: 'unit4', label: '四号机组' },
        { key: 'overall', label: '整体' },
    ];

    // 处理平台切换
    const handlePlatformChange = (platform: string) => {
        setCurrentPlatform(platform);
        // 根据平台切换路由
        switch (platform) {
            case 'digital-twin':
                navigate('/');
                break;
            case 'history':
                navigate('/history');
                break;
            case 'diagnosis':
                navigate('/diagnosis');
                break;
            case 'decision':
                navigate('/decision');
                break;
        }
    };

    // 处理机组切换
    const handleUnitChange = (unit: string) => {
        setCurrentUnit(unit);
    };

    // 处理状态项点击
    const handleStatusClick = (type: string) => {
        switch (type) {
            case 'alarm':
                // 跳转到告警页面或显示告警列表
                console.log('查看告警');
                break;
            case 'history':
                handlePlatformChange('history');
                break;
            case 'settings':
                navigate('/settings');
                break;
            case 'exit':
                setShowExitModal(true);
                break;
        }
    };

    const confirmExit = () => {
        setShowExitModal(false);
        // 执行退出逻辑
        console.log('确认退出');
        // 可以在这里添加实际的退出逻辑，比如清除用户会话等
    };

    const cancelExit = () => {
        setShowExitModal(false);
    };

    return (
        <div className="main-layout">
            {/* 顶部导航栏 */}
            <Header className="main-header">
                <div className="header-content">
                    {/* 左侧标题 */}
                    <div className="header-title">
                        泵组数字孪生智慧测控平台
                    </div>

                    {/* 中央机组切换标签 */}
                    <div className="header-tabs">
                        <Tabs
                            activeKey={currentUnit}
                            onChange={handleUnitChange}
                            items={units.map(unit => ({
                                key: unit.key,
                                label: unit.label,
                            }))}
                            size="large"
                        />
                    </div>

                    {/* 右侧状态信息 */}
                    <div className="header-status">
                        <div className="status-item" onClick={() => handleStatusClick('alarm')}>
                            <BellOutlined />
                            <span>告警</span>
                        </div>
                        <div className="status-item" onClick={() => handleStatusClick('history')}>
                            <HistoryOutlined />
                            <span>历史</span>
                        </div>
                        <div className="status-item" onClick={() => handleStatusClick('settings')}>
                            <SettingOutlined />
                            <span>设置</span>
                        </div>
                        <div className="status-item" onClick={() => handleStatusClick('exit')}>
                            <LogoutOutlined />
                            <span>退出</span>
                        </div>
                        <div className="temperature">20-28°C</div>
                    </div>
                </div>
            </Header>

            {/* 主体内容区域 */}
            <div className="main-content">
                {/* 左侧平台切换菜单 */}
                <div className="platform-sidebar">
                    {platforms.map(platform => (
                        <div
                            key={platform.key}
                            className={`platform-item ${currentPlatform === platform.key ? 'active' : ''}`}
                            onClick={() => handlePlatformChange(platform.key)}
                        >
                            {platform.label}
                        </div>
                    ))}
                </div>

                {/* 中央内容区域 */}
                <div className="content-area">
                    <Outlet context={{ currentUnit, currentPlatform }} />
                </div>
            </div>

            {/* 底部状态栏 */}
            <div className="main-footer">
                <div className="footer-content">
                    <span>系统信息</span>
                    <span>Windows</span>
                </div>
            </div>

            {/* 退出确认对话框 */}
            <Modal
                title="确认退出"
                open={showExitModal}
                onOk={confirmExit}
                onCancel={cancelExit}
                okText="确定"
                cancelText="取消"
                icon={<ExclamationCircleOutlined />}
            >
                <p>确定退出?</p>
            </Modal>
        </div>
    );
};

export default MainLayout; 