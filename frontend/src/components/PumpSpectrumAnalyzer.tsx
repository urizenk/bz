import React, { useEffect, useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Select, Button, Divider, Alert } from 'antd';
import { FFTUtil } from '../utils/fft';
import { LineChartOutlined, RefreshOutlined, SettingsOutlined, InfoOutlined } from '@ant-design/icons';

interface Props {
  timeDomainData: number[]; // 时域数据
  sampleRate: number; // 采样率(Hz)
}

const PumpSpectrumAnalyzer: React.FC<Props> = ({ timeDomainData, sampleRate = 1000 }) => {
  // 状态管理
  const [fftSize, setFftSize] = useState<number>(1024); // FFT点数
  const [windowFunction, setWindowFunction] = useState<string>('none'); // 窗函数
  const [spectrumData, setSpectrumData] = useState<[number, number][]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 图表引用
  const chartRef = useRef<ReactECharts | null>(null);

  // 窗函数类型
  const windowFunctions = [
    { value: 'none', label: '无窗' },
    { value: 'hamming', label: '汉明窗' },
    { value: 'hanning', label: '汉宁窗' },
    { value: 'blackman', label: '布莱克曼窗' },
  ];

  // 应用窗函数
  const applyWindow = (data: number[]): number[] => {
    if (windowFunction === 'none') return data;

    const N = data.length;
    const windowedData = [...data];

    for (let i = 0; i < N; i++) {
      switch (windowFunction) {
        case 'hamming':
          windowedData[i] *= 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (N - 1));
          break;
        case 'hanning':
          windowedData[i] *= 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
          break;
        case 'blackman':
          windowedData[i] *= 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (N - 1));
          break;
        default:
          break;
      }
    }

    return windowedData;
  };

  // 执行FFT分析
  const performFFT = () => {
    if (timeDomainData.length === 0) {
      setError('没有可用的时域数据');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // 确保数据长度是FFT点数的整数倍
      let processedData = [...timeDomainData];
      while (processedData.length % fftSize !== 0) {
        processedData.pop();
      }

      // 应用窗函数
      processedData = applyWindow(processedData);

      // 执行FFT
      const spectrum = FFTUtil.simpleFFT(processedData);
      setSpectrumData(spectrum);

      // 更新图表
      if (chartRef.current) {
        FFTUtil.plotSpectrum(processedData, chartRef, sampleRate);
      }
    } catch (err) {
      setError('FFT分析失败: ' + (err instanceof Error ? err.message : String(err)));
      console.error('FFT processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // 初始FFT分析
  useEffect(() => {
    if (timeDomainData.length > 0) {
      performFFT();
    }
  }, [timeDomainData]);

  // 图表配置
  const getChartOption = () => ({
    title: { text: '泵组信号频谱分析' },
    tooltip: {
      trigger: 'axis',
      formatter: function(params: any) {
        return `
频率: ${params[0].data[0].toFixed(2)} Hz
幅值: ${params[0].data[1].toFixed(4)}
`;
      }
    },
    xAxis: {
      type: 'value',
      name: '频率 (Hz)',
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      name: '幅值',
      scale: true
    },
    series: [{
      name: '频谱',
      type: 'line',
      data: spectrumData,
      smooth: true,
      lineStyle: { width: 2 }
    }]
  });

  return (
    <Card title={<div><LineChartOutlined /> 泵组信号频谱分析</div>} bordered={true}>
      {error && <Alert message={error} type="error" showIcon style={{ marginBottom: '16px' }} />}

      <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
        <Col span={8}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '8px' }}>FFT点数:</span>
            <Select
              value={fftSize}
              onChange={(value) => setFftSize(Number(value))}
              style={{ width: '120px' }}
            >
              <Select.Option value={256}>256</Select.Option>
              <Select.Option value={512}>512</Select.Option>
              <Select.Option value={1024}>1024</Select.Option>
              <Select.Option value={2048}>2048</Select.Option>
              <Select.Option value={4096}>4096</Select.Option>
            </Select>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '8px' }}>窗函数:</span>
            <Select
              value={windowFunction}
              onChange={setWindowFunction}
              style={{ width: '120px' }}
            >
              {windowFunctions.map(option => (
                <Select.Option key={option.value} value={option.value}>{option.label}</Select.Option>
              ))}
            </Select>
          </div>
        </Col>
        <Col span={8}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '8px' }}>采样率:</span>
            <span>{sampleRate} Hz</span>
          </div>
        </Col>
      </Row>

      <Button
        type="primary"
        icon={<RefreshOutlined />}
        onClick={performFFT}
        loading={isProcessing}
        style={{ marginBottom: '16px' }}
      >
        重新计算FFT
      </Button>

      <Divider />

      <div style={{ height: '400px' }}>
        <ReactECharts
          ref={chartRef}
          option={getChartOption()}
          style={{ width: '100%', height: '100%' }}
          notMerge={true}
          lazyUpdate={true}
        />
      </div>

      <Divider />

      <Alert
        icon={<InfoOutlined />}
        message="频谱分析说明"
        description="通过快速傅里叶变换(FFT)将时域信号转换为频域信号，可以帮助识别泵组运行中的异常频率成分，提前发现潜在故障。"
        type="info"
        showIcon
      />
    </Card>
  );
};

export default PumpSpectrumAnalyzer;