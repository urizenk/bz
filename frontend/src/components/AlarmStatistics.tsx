import React from 'react';
import { Card, Row, Col, Statistic, Progress } from 'antd';
import { ExclamationCircleOutlined, WarningOutlined, InfoCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import './AlarmStatistics.scss';

interface AlarmStatisticsProps {
    data?: {
        total: number;
        critical: number;
        warning: number;
        info: number;
        recovered: number;
        active: number;
    };
}

const AlarmStatistics: React.FC<AlarmStatisticsProps> = ({ data }) => {
    // 默认数据
    const defaultData = {
        total: 7,
        critical: 7,
        warning: 0,
        info: 0,
        recovered: 7,
        active: 0
    };

    const stats = data || defaultData;
    const recoveryRate = stats.total > 0 ? Math.round((stats.recovered / stats.total) * 100) : 0;

    return (
        <div className="alarm-statistics">
            <Row gutter={16}>
                {/* 总告警数 */}
                <Col span={6}>
                    <Card className="stat-card total-card">
                        <Statistic
                            title="总告警数"
                            value={stats.total}
                            prefix={<ExclamationCircleOutlined />}
                            valueStyle={{ color: '#ffffff', fontSize: '24px' }}
                        />
                    </Card>
                </Col>

                {/* 严重告警 */}
                <Col span={6}>
                    <Card className="stat-card critical-card">
                        <Statistic
                            title="严重告警"
                            value={stats.critical}
                            prefix={<ExclamationCircleOutlined />}
                            valueStyle={{ color: '#ff4d4f', fontSize: '24px' }}
                        />
                    </Card>
                </Col>

                {/* 预警 */}
                <Col span={6}>
                    <Card className="stat-card warning-card">
                        <Statistic
                            title="预警"
                            value={stats.warning}
                            prefix={<WarningOutlined />}
                            valueStyle={{ color: '#faad14', fontSize: '24px' }}
                        />
                    </Card>
                </Col>

                {/* 信息 */}
                <Col span={6}>
                    <Card className="stat-card info-card">
                        <Statistic
                            title="信息"
                            value={stats.info}
                            prefix={<InfoCircleOutlined />}
                            valueStyle={{ color: '#1890ff', fontSize: '24px' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={16} style={{ marginTop: 16 }}>
                {/* 活动告警 */}
                <Col span={8}>
                    <Card className="stat-card active-card">
                        <Statistic
                            title="活动告警"
                            value={stats.active}
                            prefix={<ExclamationCircleOutlined />}
                            valueStyle={{ color: '#ff4d4f', fontSize: '20px' }}
                        />
                    </Card>
                </Col>

                {/* 已恢复告警 */}
                <Col span={8}>
                    <Card className="stat-card recovered-card">
                        <Statistic
                            title="已恢复"
                            value={stats.recovered}
                            prefix={<CheckCircleOutlined />}
                            valueStyle={{ color: '#52c41a', fontSize: '20px' }}
                        />
                    </Card>
                </Col>

                {/* 恢复率 */}
                <Col span={8}>
                    <Card className="stat-card recovery-card">
                        <div className="recovery-rate">
                            <div className="rate-title">恢复率</div>
                            <Progress
                                type="circle"
                                percent={recoveryRate}
                                size={80}
                                strokeColor={{
                                    '0%': '#52c41a',
                                    '100%': '#73d13d',
                                }}
                                trailColor="rgba(255, 255, 255, 0.1)"
                                format={(percent) => (
                                    <span style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                                        {percent}%
                                    </span>
                                )}
                            />
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 告警趋势图表区域 */}
            <Row gutter={16} style={{ marginTop: 16 }}>
                <Col span={24}>
                    <Card className="trend-card">
                        <div className="trend-header">
                            <h3>告警趋势</h3>
                            <div className="trend-legend">
                                <span className="legend-item critical">
                                    <span className="legend-color"></span>
                                    严重告警
                                </span>
                                <span className="legend-item warning">
                                    <span className="legend-color"></span>
                                    预警
                                </span>
                                <span className="legend-item info">
                                    <span className="legend-color"></span>
                                    信息
                                </span>
                            </div>
                        </div>
                        <div className="trend-content">
                            <div className="trend-placeholder">
                                <p>告警趋势图表将在此处显示</p>
                                <p>可以显示最近24小时、7天或30天的告警趋势</p>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AlarmStatistics;
