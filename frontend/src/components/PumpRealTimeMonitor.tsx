import React, { useEffect, useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import axios from 'axios';
import { Card, Select, DatePicker, Button, Row, Col, Divider, Alert, Tabs, Tab } from 'antd';
import { AreaChartOutlined, AlertOutlined, RefreshOutlined, DownloadOutlined, LineChartOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import _ from 'lodash';
import PumpSpectrumAnalyzer from './PumpSpectrumAnalyzer';

// 定义泵组和信道类型
interface Pump { id: number; name: string; }
interface Channel { id: number; name: string; type: string; unit: string; }
interface PumpData { collectTime: string; value: number; status: string; }

const PumpRealTimeMonitor: React.FC = () => {
  // 状态管理
  const [pumps, setPumps] = useState<Pump[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedPumpId, setSelectedPumpId] = useState<number | undefined>(undefined);
  const [selectedChannelId, setSelectedChannelId] = useState<number | undefined>(undefined);
  const [timeRange, setTimeRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(1, 'hour'),
    dayjs()
  ]);
  const [data, setData] = useState<PumpData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<number>(2000); // 默认2秒刷新一次
  const [maxPoints, setMaxPoints] = useState<number>(100); // 最多显示100个数据点
  const [activeTab, setActiveTab] = useState<string>('time'); // 激活的选项卡: time-时域, frequency-频域
  const [sampleRate, setSampleRate] = useState<number>(1000); // 采样率(Hz)

  // 图表引用
  const chartRef = useRef<ReactECharts | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 获取泵组列表
  useEffect(() => {
    const fetchPumps = async () => {
      try {
        const res = await axios.get('/api/pumps');
        setPumps(res.data);
        if (res.data.length > 0) {
          setSelectedPumpId(res.data[0].id);
        }
      } catch (err) {
        setError('获取泵组列表失败');
        console.error('Failed to fetch pumps:', err);
      }
    };

    fetchPumps();
  }, []);

  // 根据选择的泵组获取信道列表
  useEffect(() => {
    if (!selectedPumpId) return;

    const fetchChannels = async () => {
      try {
        const res = await axios.get(`/api/pumps/${selectedPumpId}/channels`);
        setChannels(res.data);
        if (res.data.length > 0) {
          setSelectedChannelId(res.data[0].id);
        }
      } catch (err) {
        setError('获取信道列表失败');
        console.error('Failed to fetch channels:', err);
      }
    };

    fetchChannels();
  }, [selectedPumpId]);

  // 获取历史数据
  const fetchHistoricalData = async () => {
    if (!selectedPumpId || !selectedChannelId) return;

    setLoading(true);
    setError(null);

    try {
      const res = await axios.get('/api/pump-data/historical', {
        params: {
          pumpId: selectedPumpId,
          channelId: selectedChannelId,
          startTime: timeRange[0].format('YYYY-MM-DD HH:mm:ss'),
          endTime: timeRange[1].format('YYYY-MM-DD HH:mm:ss')
        }
      });

      // 限制数据点数量
      const limitedData = res.data.slice(-maxPoints);
      setData(limitedData);
    } catch (err) {
      setError('获取历史数据失败');
      console.error('Failed to fetch historical data:', err);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载历史数据
  useEffect(() => {
    if (selectedPumpId && selectedChannelId) {
      fetchHistoricalData();
    }
  }, [selectedPumpId, selectedChannelId, timeRange]);

  // 启动实时数据更新
  useEffect(() => {
    if (!selectedPumpId || !selectedChannelId) return;

    // 清除之前的定时器
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // 创建新的定时器
    timerRef.current = setInterval(async () => {
      try {
        const res = await axios.get('/api/pump-data/realtime', {
          params: {
            pumpId: selectedPumpId,
            channelId: selectedChannelId
          }
        });

        if (res.data && res.data.length > 0) {
          // 更新数据，保持最大数据点数量
          setData(prevData => {
            const newData = [...prevData, ...res.data].slice(-maxPoints);
            return newData;
          });
        }
      } catch (err) {
        console.error('Failed to fetch realtime data:', err);
      }
    }, refreshInterval);

    // 组件卸载时清除定时器
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [selectedPumpId, selectedChannelId, refreshInterval, maxPoints]);

  // 导出数据
  const exportData = () => {
    if (data.length === 0) {
      setError('没有可导出的数据');
      return;
    }

    // 转换为CSV格式
    const headers = 'collectTime,value,status\n';
    const csvContent = headers + data.map(item => `${item.collectTime},${item.value},${item.status}`).join('\n');

    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pump_data_${selectedPumpId}_channel_${selectedChannelId}_${dayjs().format('YYYYMMDDHHmmss')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 获取当前选中的信道
  const selectedChannel = channels.find(channel => channel.id === selectedChannelId);

  // 图表配置
  const getChartOption = () => ({
    title: {
      text: `${selectedPumpId ? pumps.find(p => p.id === selectedPumpId)?.name : '未选择泵组'} - ${selectedChannel ? selectedChannel.name : '未选择信道'} 实时监控`,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: function(params: any) {
        const data = params[0].data;
        return `
时间: ${data[0]}
数值: ${data[1]} ${selectedChannel ? selectedChannel.unit : ''}
状态: ${data[2] === 'normal' ? '正常' : data[2] === 'warning' ? '警告' : '错误'}
`;
      }
    },
    legend: {
      data: ['信号值'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'time',
      name: '时间',
      axisLabel: {
        formatter: '{HH}:{mm}:{ss}'
      }
    },
    yAxis: {
      type: 'value',
      name: selectedChannel ? `${selectedChannel.name} (${selectedChannel.unit})` : '数值',
      // 根据数据动态调整Y轴范围
      min: data.length > 0 ? Math.min(...data.map(item => item.value)) * 0.9 : 0,
      max: data.length > 0 ? Math.max(...data.map(item => item.value)) * 1.1 : 100
    },
    series: [{
      name: '信号值',
      type: 'line',
      data: data.map(item => [item.collectTime, item.value, item.status]),
      smooth: true,
      lineStyle: {
        width: 2
      },
      symbol: 'circle',
      symbolSize: 6,
      // 根据状态设置点的颜色
      itemStyle: {
        color: function(params: any) {
          const status = params.data[2];
          return status === 'normal' ? '#52c41a' : status === 'warning' ? '#faad14' : '#f5222d';
        }
      },
      // 标记异常值
      markPoint: {
        data: [
          { type: 'max', name: '最大值' },
          { type: 'min', name: '最小值' },
          ...data
            .filter(item => item.status !== 'normal')
            .map(item => ({
              name: item.status === 'warning' ? '警告' : '错误',
              coord: [item.collectTime, item.value],
              itemStyle: {
                color: item.status === 'warning' ? '#faad14' : '#f5222d'
              }
            }))
        ]
      }
    }]
  });

  return (
    <div style={{ padding: '20px' }}>
      <Card title={<div><AreaChartOutlined /> 泵组信号实时监控</div>} bordered={true}>
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: '16px' }} />}

        <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
          <Col span={6}>
            <Select
              placeholder="选择泵组"
              value={selectedPumpId}
              onChange={setSelectedPumpId}
              style={{ width: '100%' }}
              loading={loading}
            >
              {pumps.map(pump => (
                <Select.Option key={pump.id} value={pump.id}>{pump.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="选择信道"
              value={selectedChannelId}
              onChange={setSelectedChannelId}
              style={{ width: '100%' }}
              disabled={!selectedPumpId}
              loading={loading}
            >
              {channels.map(channel => (
                <Select.Option key={channel.id} value={channel.id}>{channel.name} ({channel.type})</Select.Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <DatePicker.RangePicker
              value={timeRange}
              onChange={setTimeRange}
              showTime
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={6}>
            <Row gutter={[8, 0]}>
              <Col flex="auto">
                <Button
                  type="primary"
                  icon={<RefreshOutlined />}
                  onClick={fetchHistoricalData}
                  loading={loading}
                >
                  刷新数据
                </Button>
              </Col>
              <Col flex="auto">
                <Button
                  icon={<DownloadOutlined />}
                  onClick={exportData}
                  disabled={data.length === 0}
                >
                  导出数据
                </Button>
              </Col>
            </Row>
          </Col>
        </Row>

        <Divider />

        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key)}
          style={{ marginBottom: '16px' }}
          items={[
            {
              key: 'time',
              label: <div><AreaChartOutlined /> 时域波形</div>,
            },
            {
              key: 'frequency',
              label: <div><LineChartOutlined /> 频域频谱</div>,
            },
          ]}
        />

        {activeTab === 'time' ? (
          <div style={{ height: '500px' }}>
            <ReactECharts
              ref={chartRef}
              option={getChartOption()}
              style={{ width: '100%', height: '100%' }}
              notMerge={true}
              lazyUpdate={true}
            />
          </div>
        ) : (
          <div style={{ height: '500px' }}>
            <PumpSpectrumAnalyzer
              timeDomainData={data.map(item => item.value)}
              sampleRate={sampleRate}
            />
          </div>
        )}

        <Divider />

        <Row gutter={[16, 0]} style={{ marginTop: '16px' }}>
          <Col span={8}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '8px' }}>刷新间隔:</span>
              <Select
                value={refreshInterval}
                onChange={setRefreshInterval}
                style={{ width: '100px' }}
              >
                <Select.Option value={1000}>1秒</Select.Option>
                <Select.Option value={2000}>2秒</Select.Option>
                <Select.Option value={5000}>5秒</Select.Option>
                <Select.Option value={10000}>10秒</Select.Option>
              </Select>
            </div>
          </Col>
          <Col span={8}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '8px' }}>最大数据点:</span>
              <Select
                value={maxPoints}
                onChange={setMaxPoints}
                style={{ width: '100px' }}
              >
                <Select.Option value={50}>50</Select.Option>
                <Select.Option value={100}>100</Select.Option>
                <Select.Option value={200}>200</Select.Option>
                <Select.Option value={500}>500</Select.Option>
              </Select>
            </div>
          </Col>
          <Col span={8}>
            <Alert
              icon={<AlertOutlined />}
              message="提示"
              description="实时数据每2秒自动更新一次，点击刷新按钮可手动刷新历史数据"
              type="info"
              showIcon
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default PumpRealTimeMonitor;