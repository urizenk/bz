import React from 'react';
import { Card, Row, Col, Statistic, Progress, Alert } from 'antd';
import { ExclamationCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';

const DiagnosisPage: React.FC = () => {
    return (
        <div style={{ padding: '24px', background: 'transparent' }}>
            <Row gutter={[16, 16]}>
                <Col span={24}>
                    <Alert
                        message="智能诊断平台"
                        description="基于AI算法的设备状态智能诊断与预测性维护"
                        type="info"
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="设备健康度" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <Progress
                            type="circle"
                            percent={85}
                            format={percent => `${percent}%`}
                            strokeColor={{
                                '0%': '#108ee9',
                                '100%': '#87d068',
                            }}
                        />
                        <div style={{ textAlign: 'center', marginTop: 16 }}>
                            <Statistic
                                title="综合健康度"
                                value={85}
                                suffix="%"
                                valueStyle={{ color: '#3f8600' }}
                            />
                        </div>
                    </Card>
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="故障预警" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <ExclamationCircleOutlined style={{ fontSize: 48, color: '#faad14', marginBottom: 16 }} />
                            <Statistic
                                title="预警数量"
                                value={3}
                                suffix="个"
                                valueStyle={{ color: '#faad14' }}
                            />
                        </div>
                    </Card>
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="维护建议" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                            <Statistic
                                title="待执行任务"
                                value={2}
                                suffix="项"
                                valueStyle={{ color: '#52c41a' }}
                            />
                        </div>
                    </Card>
                </Col>
            </Row>
            
            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col span={24}>
                    <Card 
                        title="诊断详情" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center', padding: '60px 0' }}>
                            <h3 style={{ color: 'rgba(255, 255, 255, 0.8)' }}>智能诊断模块开发中...</h3>
                            <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                将集成机器学习算法进行设备状态分析和故障预测
                            </p>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DiagnosisPage;
