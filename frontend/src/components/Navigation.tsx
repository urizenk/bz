import React from 'react';
import { Button, Space } from 'antd';
import { HomeOutlined, DashboardOutlined, AlertOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { path: '/', label: '首页', icon: <HomeOutlined /> },
        { path: '/dashboard', label: '主仪表板', icon: <DashboardOutlined /> },
        { path: '/alarm', label: '告警管理', icon: <AlertOutlined /> },
        { path: '/config', label: '平台配置', icon: <SettingOutlined /> },
    ];

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 1000,
            background: 'rgba(0, 10, 20, 0.8)',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid rgba(74, 144, 226, 0.3)',
            backdropFilter: 'blur(10px)'
        }}>
            <Space>
                {navItems.map((item) => (
                    <Button
                        key={item.path}
                        type={location.pathname === item.path ? 'primary' : 'default'}
                        icon={item.icon}
                        onClick={() => navigate(item.path)}
                        style={{
                            background: location.pathname === item.path 
                                ? 'rgba(74, 144, 226, 0.8)' 
                                : 'rgba(74, 144, 226, 0.2)',
                            borderColor: location.pathname === item.path 
                                ? '#4a90e2' 
                                : 'rgba(74, 144, 226, 0.4)',
                            color: '#ffffff'
                        }}
                    >
                        {item.label}
                    </Button>
                ))}
            </Space>
        </div>
    );
};

export default Navigation;
