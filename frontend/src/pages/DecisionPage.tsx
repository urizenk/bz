import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Alert } from 'antd';
import { TrophyOutlined, BulbOutlined, BarChartOutlined } from '@ant-design/icons';

const DecisionPage: React.FC = () => {
    // 模拟决策建议数据
    const decisionData = [
        {
            key: '1',
            type: '运行优化',
            description: '建议调整1号泵组转速至85%',
            priority: 'high',
            impact: '节能15%',
            status: '待执行'
        },
        {
            key: '2',
            type: '维护计划',
            description: '2号泵组轴承需要在下次停机时更换',
            priority: 'medium',
            impact: '避免故障',
            status: '已安排'
        },
        {
            key: '3',
            type: '性能提升',
            description: '优化管道压力设置可提升整体效率',
            priority: 'low',
            impact: '效率提升8%',
            status: '评估中'
        }
    ];

    const columns = [
        {
            title: '决策类型',
            dataIndex: 'type',
            key: 'type',
            render: (text: string) => <span style={{ color: 'white' }}>{text}</span>
        },
        {
            title: '建议描述',
            dataIndex: 'description',
            key: 'description',
            render: (text: string) => <span style={{ color: 'rgba(255, 255, 255, 0.8)' }}>{text}</span>
        },
        {
            title: '优先级',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority: string) => {
                const color = priority === 'high' ? 'red' : priority === 'medium' ? 'orange' : 'green';
                const text = priority === 'high' ? '高' : priority === 'medium' ? '中' : '低';
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '预期影响',
            dataIndex: 'impact',
            key: 'impact',
            render: (text: string) => <span style={{ color: '#52c41a' }}>{text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const color = status === '待执行' ? 'blue' : status === '已安排' ? 'green' : 'orange';
                return <Tag color={color}>{status}</Tag>;
            }
        }
    ];

    return (
        <div style={{ padding: '24px', background: 'transparent' }}>
            <Row gutter={[16, 16]}>
                <Col span={24}>
                    <Alert
                        message="辅助决策平台"
                        description="基于数据分析的智能决策支持系统，提供运行优化和维护建议"
                        type="success"
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="优化建议" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <BulbOutlined style={{ fontSize: 48, color: '#faad14', marginBottom: 16 }} />
                            <Statistic
                                title="待处理建议"
                                value={5}
                                suffix="项"
                                valueStyle={{ color: '#faad14' }}
                            />
                        </div>
                    </Card>
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="节能效果" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <BarChartOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                            <Statistic
                                title="本月节能"
                                value={12.5}
                                suffix="%"
                                valueStyle={{ color: '#52c41a' }}
                            />
                        </div>
                    </Card>
                </Col>
                
                <Col span={8}>
                    <Card 
                        title="决策评分" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <TrophyOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                            <Statistic
                                title="决策准确率"
                                value={92}
                                suffix="%"
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </div>
                    </Card>
                </Col>
            </Row>
            
            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col span={24}>
                    <Card 
                        title="决策建议列表" 
                        style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        headStyle={{ color: 'white', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <Table
                            columns={columns}
                            dataSource={decisionData}
                            pagination={false}
                            style={{ 
                                background: 'transparent',
                            }}
                            className="decision-table"
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DecisionPage;
