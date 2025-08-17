import React, { useEffect, useRef } from 'react';
import { Modal } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import * as echarts from 'echarts';
import './SpectrumModal.scss';

interface SpectrumModalProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    data?: {
        frequencies: number[];
        amplitudes: number[];
        peaks?: Array<{
            frequency: number;
            amplitude: number;
            label?: string;
        }>;
    };
}

const SpectrumModal: React.FC<SpectrumModalProps> = ({
    visible,
    onClose,
    title,
    data
}) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    // 默认数据 - 基于图片中的频谱数据
    const defaultData = {
        frequencies: Array.from({ length: 1000 }, (_, i) => i),
        amplitudes: Array.from({ length: 1000 }, (_, i) => {
            // 模拟频谱数据
            let amplitude = Math.random() * 0.01;
            
            // 在特定频率处添加峰值
            if (Math.abs(i - 98) < 5) amplitude += 0.12; // 98.32 Hz峰值
            if (Math.abs(i - 180) < 3) amplitude += 0.07; // 180.22 Hz峰值
            if (Math.abs(i - 260) < 3) amplitude += 0.04; // 260.56 Hz峰值
            
            return amplitude;
        }),
        peaks: [
            { frequency: 98.32, amplitude: 0.123, label: '频率: 98.32 Hz\n幅值: 0.123 mm/s' },
            { frequency: 180.22, amplitude: 0.0733, label: '频率: 180.22 Hz\n幅值: 0.0733 mm/s' },
            { frequency: 260.56, amplitude: 0.0385, label: '频率: 260.56 Hz\n幅值: 0.0385 mm/s' }
        ]
    };

    const chartData = data || defaultData;

    useEffect(() => {
        if (!visible || !chartRef.current) return;

        // 初始化图表
        if (!chartInstance.current) {
            chartInstance.current = echarts.init(chartRef.current);
        }

        const option = {
            backgroundColor: 'transparent',
            grid: {
                left: '8%',
                right: '5%',
                top: '10%',
                bottom: '15%',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                name: '频率 (Hz)',
                nameLocation: 'middle',
                nameGap: 30,
                nameTextStyle: {
                    color: '#ffffff',
                    fontSize: 14
                },
                min: 0,
                max: 1000,
                interval: 100,
                axisLine: {
                    lineStyle: {
                        color: '#4a90e2'
                    }
                },
                axisLabel: {
                    color: '#ffffff',
                    fontSize: 12
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: 'rgba(74, 144, 226, 0.3)',
                        type: 'solid'
                    }
                }
            },
            yAxis: {
                type: 'value',
                name: '振幅 (mm/s)',
                nameLocation: 'middle',
                nameGap: 50,
                nameTextStyle: {
                    color: '#ffffff',
                    fontSize: 14
                },
                min: 0,
                max: 0.25,
                interval: 0.05,
                axisLine: {
                    lineStyle: {
                        color: '#4a90e2'
                    }
                },
                axisLabel: {
                    color: '#ffffff',
                    fontSize: 12,
                    formatter: '{value}'
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: 'rgba(74, 144, 226, 0.3)',
                        type: 'solid'
                    }
                }
            },
            series: [
                {
                    type: 'line',
                    data: chartData.frequencies.map((freq, index) => [freq, chartData.amplitudes[index]]),
                    lineStyle: {
                        color: '#ffff00',
                        width: 1
                    },
                    symbol: 'none',
                    animation: false
                },
                // 峰值标注
                {
                    type: 'scatter',
                    data: chartData.peaks?.map(peak => [peak.frequency, peak.amplitude]) || [],
                    symbolSize: 8,
                    itemStyle: {
                        color: '#ff4444'
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: (params: any) => {
                            const peak = chartData.peaks?.[params.dataIndex];
                            return peak?.label || '';
                        },
                        color: '#ffffff',
                        fontSize: 11,
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        padding: [4, 8],
                        borderRadius: 4
                    }
                }
            ],
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                borderColor: '#4a90e2',
                textStyle: {
                    color: '#ffffff'
                },
                formatter: (params: any) => {
                    const point = params[0];
                    return `频率: ${point.data[0].toFixed(2)} Hz<br/>振幅: ${point.data[1].toFixed(4)} mm/s`;
                }
            }
        };

        chartInstance.current.setOption(option);

        // 处理窗口大小变化
        const handleResize = () => {
            chartInstance.current?.resize();
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [visible, chartData]);

    useEffect(() => {
        return () => {
            if (chartInstance.current) {
                chartInstance.current.dispose();
                chartInstance.current = null;
            }
        };
    }, []);

    return (
        <Modal
            open={visible}
            onCancel={onClose}
            footer={null}
            width="90%"
            style={{ top: 20 }}
            className="spectrum-modal"
            closeIcon={<CloseOutlined style={{ color: '#ffffff', fontSize: '18px' }} />}
            title={
                <div className="spectrum-modal-title">
                    {title}
                </div>
            }
        >
            <div className="spectrum-modal-content">
                <div ref={chartRef} className="spectrum-chart" />
            </div>
        </Modal>
    );
};

export default SpectrumModal;
