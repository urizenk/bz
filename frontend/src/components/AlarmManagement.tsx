import React, { useState, useEffect } from 'react';
import { Table, Select, DatePicker, Button, Tag, Space, Modal, Typography, Row, Col, Card } from 'antd';
import { ExclamationCircleOutlined, CloseOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import './AlarmManagement.scss';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Text } = Typography;

interface AlarmRecord {
    id: string;
    level: 'critical' | 'warning' | 'info';
    unit: string;
    content: string;
    occurTime: string;
    recoverTime?: string;
    status: 'active' | 'recovered';
}

const AlarmManagement: React.FC = () => {
    const [alarms, setAlarms] = useState<AlarmRecord[]>([]);
    const [filteredAlarms, setFilteredAlarms] = useState<AlarmRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedAlarm, setSelectedAlarm] = useState<AlarmRecord | null>(null);
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    
    // 筛选条件
    const [filters, setFilters] = useState({
        level: 'all',
        unit: 'all',
        dateRange: null as any,
        status: 'all'
    });

    // 模拟告警数据
    const mockAlarms: AlarmRecord[] = [
        {
            id: '1',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组下导轴X速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '2',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组下导轴Y速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '3',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组下导轴Z速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '4',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组推力轴Y速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '5',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组下导轴X速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '6',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组推力轴X速度超保护值',
            occurTime: '2025-02-07 09:37:00',
            recoverTime: '2025-02-07 09:37:30',
            status: 'recovered'
        },
        {
            id: '7',
            level: 'critical',
            unit: '1号机组',
            content: '1号机组推力轴X速度超保护值',
            occurTime: '2025-02-07 09:12:30',
            recoverTime: '2025-02-07 09:13:00',
            status: 'recovered'
        }
    ];

    useEffect(() => {
        loadAlarms();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [alarms, filters]);

    const loadAlarms = () => {
        setLoading(true);
        // 模拟API调用
        setTimeout(() => {
            setAlarms(mockAlarms);
            setLoading(false);
        }, 500);
    };

    const applyFilters = () => {
        let filtered = [...alarms];

        // 按级别筛选
        if (filters.level !== 'all') {
            filtered = filtered.filter(alarm => alarm.level === filters.level);
        }

        // 按机组筛选
        if (filters.unit !== 'all') {
            filtered = filtered.filter(alarm => alarm.unit === filters.unit);
        }

        // 按状态筛选
        if (filters.status !== 'all') {
            filtered = filtered.filter(alarm => alarm.status === filters.status);
        }

        // 按时间范围筛选
        if (filters.dateRange && filters.dateRange.length === 2) {
            const [start, end] = filters.dateRange;
            filtered = filtered.filter(alarm => {
                const occurTime = dayjs(alarm.occurTime);
                return occurTime.isAfter(start) && occurTime.isBefore(end);
            });
        }

        setFilteredAlarms(filtered);
    };

    const getLevelTag = (level: string) => {
        const levelConfig = {
            critical: { color: '#ff4d4f', text: '告警' },
            warning: { color: '#faad14', text: '预警' },
            info: { color: '#1890ff', text: '信息' }
        };
        const config = levelConfig[level as keyof typeof levelConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
    };

    const getStatusTag = (status: string) => {
        return status === 'active' ? 
            <Tag color="#ff4d4f">活动</Tag> : 
            <Tag color="#52c41a">已恢复</Tag>;
    };

    const columns: ColumnsType<AlarmRecord> = [
        {
            title: '级别',
            dataIndex: 'level',
            key: 'level',
            width: 80,
            render: (level) => getLevelTag(level)
        },
        {
            title: '机组',
            dataIndex: 'unit',
            key: 'unit',
            width: 100
        },
        {
            title: '内容',
            dataIndex: 'content',
            key: 'content',
            ellipsis: true
        },
        {
            title: '发生时间',
            dataIndex: 'occurTime',
            key: 'occurTime',
            width: 150
        },
        {
            title: '恢复时间',
            dataIndex: 'recoverTime',
            key: 'recoverTime',
            width: 150,
            render: (time) => time || '-'
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 80,
            render: (status) => getStatusTag(status)
        },
        {
            title: '操作',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Button 
                    type="link" 
                    size="small"
                    onClick={() => showAlarmDetail(record)}
                >
                    详情
                </Button>
            )
        }
    ];

    const showAlarmDetail = (alarm: AlarmRecord) => {
        setSelectedAlarm(alarm);
        setDetailModalVisible(true);
    };

    const handleFilterChange = (key: string, value: any) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const resetFilters = () => {
        setFilters({
            level: 'all',
            unit: 'all',
            dateRange: null,
            status: 'all'
        });
    };

    return (
        <div className="alarm-management">
            {/* 筛选条件 */}
            <Card className="filter-card" size="small">
                <Row gutter={16} align="middle">
                    <Col span={4}>
                        <Text strong style={{ color: '#ffffff' }}>告警级别：</Text>
                        <Select
                            value={filters.level}
                            onChange={(value) => handleFilterChange('level', value)}
                            style={{ width: '100%' }}
                            size="small"
                        >
                            <Option value="all">全部</Option>
                            <Option value="critical">告警</Option>
                            <Option value="warning">预警</Option>
                            <Option value="info">信息</Option>
                        </Select>
                    </Col>
                    <Col span={4}>
                        <Text strong style={{ color: '#ffffff' }}>机组：</Text>
                        <Select
                            value={filters.unit}
                            onChange={(value) => handleFilterChange('unit', value)}
                            style={{ width: '100%' }}
                            size="small"
                        >
                            <Option value="all">全部</Option>
                            <Option value="1号机组">1号机组</Option>
                            <Option value="2号机组">2号机组</Option>
                            <Option value="3号机组">3号机组</Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Text strong style={{ color: '#ffffff' }}>时间范围：</Text>
                        <RangePicker
                            value={filters.dateRange}
                            onChange={(dates) => handleFilterChange('dateRange', dates)}
                            style={{ width: '100%' }}
                            size="small"
                            showTime
                        />
                    </Col>
                    <Col span={4}>
                        <Text strong style={{ color: '#ffffff' }}>状态：</Text>
                        <Select
                            value={filters.status}
                            onChange={(value) => handleFilterChange('status', value)}
                            style={{ width: '100%' }}
                            size="small"
                        >
                            <Option value="all">全部</Option>
                            <Option value="active">活动</Option>
                            <Option value="recovered">已恢复</Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Space>
                            <Button 
                                type="primary" 
                                icon={<SearchOutlined />} 
                                size="small"
                                onClick={applyFilters}
                            >
                                查询
                            </Button>
                            <Button 
                                icon={<ReloadOutlined />} 
                                size="small"
                                onClick={resetFilters}
                            >
                                重置
                            </Button>
                            <Button 
                                icon={<ReloadOutlined />} 
                                size="small"
                                onClick={loadAlarms}
                            >
                                刷新
                            </Button>
                        </Space>
                    </Col>
                </Row>
            </Card>

            {/* 告警列表 */}
            <Card className="table-card" size="small">
                <Table
                    columns={columns}
                    dataSource={filteredAlarms}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        total: filteredAlarms.length,
                        pageSize: 10,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        showTotal: (total) => `共 ${total} 条记录`
                    }}
                    size="small"
                />
            </Card>

            {/* 告警详情弹窗 */}
            <Modal
                title="告警详情"
                open={detailModalVisible}
                onCancel={() => setDetailModalVisible(false)}
                footer={null}
                width={600}
                className="alarm-detail-modal"
                closeIcon={<CloseOutlined style={{ color: '#ffffff' }} />}
            >
                {selectedAlarm && (
                    <div className="alarm-detail">
                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <Text strong>告警级别：</Text>
                                {getLevelTag(selectedAlarm.level)}
                            </Col>
                            <Col span={12}>
                                <Text strong>状态：</Text>
                                {getStatusTag(selectedAlarm.status)}
                            </Col>
                            <Col span={24}>
                                <Text strong>机组：</Text>
                                <Text>{selectedAlarm.unit}</Text>
                            </Col>
                            <Col span={24}>
                                <Text strong>告警内容：</Text>
                                <Text>{selectedAlarm.content}</Text>
                            </Col>
                            <Col span={12}>
                                <Text strong>发生时间：</Text>
                                <Text>{selectedAlarm.occurTime}</Text>
                            </Col>
                            <Col span={12}>
                                <Text strong>恢复时间：</Text>
                                <Text>{selectedAlarm.recoverTime || '未恢复'}</Text>
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AlarmManagement;
