import React from 'react';
import { Table, Tag, Button, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface AlarmRecord {
    key: string;
    time: string;
    device: string;
    type: string;
    level: string;
    description: string;
    status: string;
}

const TestAlarmManagement: React.FC = () => {
    const columns: ColumnsType<AlarmRecord> = [
        {
            title: '时间',
            dataIndex: 'time',
            key: 'time',
        },
        {
            title: '设备',
            dataIndex: 'device',
            key: 'device',
        },
        {
            title: '告警类型',
            dataIndex: 'type',
            key: 'type',
        },
        {
            title: '告警等级',
            dataIndex: 'level',
            key: 'level',
            render: (level: string) => {
                let color = level === '严重' ? 'red' : level === '警告' ? 'orange' : 'blue';
                return <Tag color={color}>{level}</Tag>;
            },
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = status === '已处理' ? 'green' : 'red';
                return <Tag color={color}>{status}</Tag>;
            },
        },
        {
            title: '操作',
            key: 'action',
            render: () => (
                <Space size="middle">
                    <Button type="link" size="small">查看</Button>
                    <Button type="link" size="small">处理</Button>
                </Space>
            ),
        },
    ];

    const data: AlarmRecord[] = [
        {
            key: '1',
            time: '2024-01-15 14:30:25',
            device: '泵组1',
            type: '振动异常',
            level: '严重',
            description: '上导轴承振动值超过阈值',
            status: '未处理',
        },
        {
            key: '2',
            time: '2024-01-15 14:25:10',
            device: '泵组2',
            type: '温度异常',
            level: '警告',
            description: '轴承温度偏高',
            status: '已处理',
        },
        {
            key: '3',
            time: '2024-01-15 14:20:05',
            device: '泵组3',
            type: '压力异常',
            level: '提醒',
            description: '出口压力波动',
            status: '未处理',
        },
    ];

    return (
        <div style={{ padding: '24px' }}>
            <Table 
                columns={columns} 
                dataSource={data} 
                pagination={{ pageSize: 10 }}
                size="small"
            />
        </div>
    );
};

export default TestAlarmManagement;
