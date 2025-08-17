import React, { useState } from 'react';
import { Card, Form, Select, DatePicker, Button, Tabs, Radio, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import './HistoryData.scss';

// 导入组件
import HistoryWaveformChart from '../components/visualization/HistoryWaveformChart';
import HistorySpeedChart from '../components/visualization/HistorySpeedChart';

const { Option } = Select;
const { RangePicker } = DatePicker;

// 模拟泵组列表
const pumpOptions = [
    { value: '1', label: '1号泵组' },
    { value: '2', label: '2号泵组' },
    { value: '3', label: '3号泵组' },
    { value: '4', label: '4号泵组' },
    { value: '5', label: '5号泵组' },
];

// 模拟信道列表
const channelOptions = [
    { value: '1', label: '轴承温度' },
    { value: '2', label: '振动位移' },
    { value: '3', label: '轴向位移' },
    { value: '4', label: '出口压力' },
    { value: '5', label: '电机电流' },
    { value: '6', label: '轴功率' },
];

// 生成历史波形数据
const generateHistoryData = (days: number, interval: string) => {
    const data = [];
    const now = dayjs();
    const points = interval === 'hour' ? 24 : interval === 'day' ? days : 30;

    for (let i = 0; i < points; i++) {
        const time = interval === 'hour'
            ? now.subtract(i, 'hour').format('HH:00')
            : interval === 'day'
                ? now.subtract(i, 'day').format('MM-DD')
                : now.subtract(i, 'month').format('YYYY-MM');

        const baseValue = 40 + Math.random() * 20;
        const withNoise = baseValue + Math.sin(i / 5) * 10;

        data.push({
            time,
            value: withNoise,
            alert: withNoise > 60 ? 'warning' : withNoise > 70 ? 'error' : 'normal',
        });
    }

    return data.reverse();
};

// 生成历史转速数据
const generateSpeedData = (days: number, interval: string) => {
    const data = [];
    const now = dayjs();
    const points = interval === 'hour' ? 24 : interval === 'day' ? days : 30;

    for (let i = 0; i < points; i++) {
        const time = interval === 'hour'
            ? now.subtract(i, 'hour').format('HH:00')
            : interval === 'day'
                ? now.subtract(i, 'day').format('MM-DD')
                : now.subtract(i, 'month').format('YYYY-MM');

        const baseValue = 1450 + Math.random() * 50;

        data.push({
            time,
            value: baseValue,
        });
    }

    return data.reverse();
};

const HistoryData: React.FC = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [dataType, setDataType] = useState<'channel' | 'speed'>('channel');
    const [timeInterval, setTimeInterval] = useState<'hour' | 'day' | 'month'>('day');
    const [historyData, setHistoryData] = useState<any[]>([]);
    const [hasData, setHasData] = useState(false);

    // 查询历史数据
    const handleSearch = () => {
        form.validateFields().then(values => {
            setLoading(true);

            // 模拟API请求延迟
            setTimeout(() => {
                const { dateRange } = values;
                const days = dateRange ? dateRange[1].diff(dateRange[0], 'day') + 1 : 7;

                if (dataType === 'channel') {
                    setHistoryData(generateHistoryData(days, timeInterval));
                } else {
                    setHistoryData(generateSpeedData(days, timeInterval));
                }

                setHasData(true);
                setLoading(false);
            }, 1000);
        });
    };

    return (
        <div className="history-data-page">
            <Card
                title="历史数据查询"
                style={{
                    marginBottom: 20,
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
                headStyle={{
                    color: 'white',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
                }}
                bodyStyle={{ color: 'white' }}
            >
                <Form
                    form={form}
                    layout="horizontal"
                    initialValues={{
                        pumpId: '1',
                        channelId: '1',
                        dateRange: [dayjs().subtract(7, 'day'), dayjs()],
                    }}
                >
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                        <Form.Item name="pumpId" label="泵组选择" style={{ minWidth: '200px' }}>
                            <Select placeholder="请选择泵组">
                                {pumpOptions.map(option => (
                                    <Option key={option.value} value={option.value}>{option.label}</Option>
                                ))}
                            </Select>
                        </Form.Item>

                        <Form.Item name="dataType" label="数据类型" style={{ minWidth: '200px' }}>
                            <Radio.Group
                                options={[
                                    { label: '信道数据', value: 'channel' },
                                    { label: '转速数据', value: 'speed' },
                                ]}
                                onChange={e => setDataType(e.target.value)}
                                value={dataType}
                                optionType="button"
                                buttonStyle="solid"
                            />
                        </Form.Item>

                        {dataType === 'channel' && (
                            <Form.Item name="channelId" label="信道选择" style={{ minWidth: '200px' }}>
                                <Select placeholder="请选择信道">
                                    {channelOptions.map(option => (
                                        <Option key={option.value} value={option.value}>{option.label}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        )}

                        <Form.Item name="dateRange" label="时间范围" style={{ minWidth: '350px' }}>
                            <RangePicker />
                        </Form.Item>

                        <Form.Item name="timeInterval" label="时间间隔" style={{ minWidth: '200px' }}>
                            <Radio.Group
                                options={[
                                    { label: '小时', value: 'hour' },
                                    { label: '天', value: 'day' },
                                    { label: '月', value: 'month' },
                                ]}
                                onChange={e => setTimeInterval(e.target.value)}
                                value={timeInterval}
                                optionType="button"
                                buttonStyle="solid"
                            />
                        </Form.Item>

                        <Form.Item style={{ marginLeft: 'auto' }}>
                            <Button
                                type="primary"
                                icon={<SearchOutlined />}
                                onClick={handleSearch}
                                loading={loading}
                            >
                                查询
                            </Button>
                        </Form.Item>
                    </div>
                </Form>
            </Card>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <Spin size="large" />
                </div>
            ) : hasData ? (
                <Card
                    title="历史数据图表"
                    style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}
                    headStyle={{
                        color: 'white',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
                    }}
                    bodyStyle={{ color: 'white' }}
                >
                    {dataType === 'channel' ? (
                        <HistoryWaveformChart data={historyData} />
                    ) : (
                        <HistorySpeedChart data={historyData} />
                    )}
                </Card>
            ) : (
                <div style={{ textAlign: 'center', padding: '50px', color: 'rgba(255, 255, 255, 0.6)' }}>
                    请选择查询条件并点击查询按钮
                </div>
            )}
        </div>
    );
};

export default HistoryData; 