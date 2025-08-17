import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface SpectrumChartProps {
    data: { frequency: number; amplitude: number }[];
}

const SpectrumChart: React.FC<SpectrumChartProps> = ({ data }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                const frequencies = data.map(item => item.frequency);
                const amplitudes = data.map(item => item.amplitude);

                // 找出最大值和对应的频率
                const maxAmplitude = Math.max(...amplitudes);
                const maxFrequency = frequencies[amplitudes.indexOf(maxAmplitude)];

                const option = {
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true
                    },
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        },
                        formatter: function (params: any) {
                            const dataIndex = params[0].dataIndex;
                            return `频率: ${frequencies[dataIndex]} Hz<br/>幅值: ${amplitudes[dataIndex].toFixed(2)}`;
                        }
                    },
                    xAxis: {
                        type: 'category',
                        data: frequencies,
                        name: '频率 (Hz)',
                        nameLocation: 'middle',
                        nameGap: 30,
                        axisLine: {
                            lineStyle: {
                                color: '#999'
                            }
                        },
                        axisLabel: {
                            color: '#666',
                            interval: Math.ceil(frequencies.length / 10)
                        }
                    },
                    yAxis: {
                        type: 'value',
                        name: '幅值',
                        nameLocation: 'middle',
                        nameGap: 40,
                        axisLine: {
                            lineStyle: {
                                color: '#999'
                            }
                        },
                        axisLabel: {
                            color: '#666'
                        },
                        splitLine: {
                            lineStyle: {
                                color: '#eee'
                            }
                        }
                    },
                    series: [
                        {
                            name: '频谱',
                            type: 'bar',
                            barWidth: '60%',
                            data: amplitudes.map((value, index) => {
                                return {
                                    value: value,
                                    // 主频标记为红色
                                    itemStyle: {
                                        color: frequencies[index] === maxFrequency ? '#f5222d' : '#1890ff'
                                    }
                                };
                            })
                        },
                        {
                            name: '包络线',
                            type: 'line',
                            smooth: true,
                            symbol: 'none',
                            lineStyle: {
                                width: 2,
                                color: 'rgba(255, 140, 0, 0.7)'
                            },
                            data: amplitudes
                        }
                    ],
                    visualMap: {
                        show: false,
                        dimension: 0,
                        pieces: [
                            {
                                lte: frequencies.indexOf(maxFrequency),
                                gt: frequencies.indexOf(maxFrequency) - 1,
                                color: '#f5222d'
                            }
                        ]
                    },
                    markPoint: {
                        data: [
                            { type: 'max', name: '最大值' }
                        ]
                    }
                };

                chartInstance.current?.setOption(option);
            };

            updateChart();

            const handleResize = () => {
                chartInstance.current?.resize();
            };

            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
                chartInstance.current?.dispose();
            };
        }
    }, [data]);

    return <div ref={chartRef} style={{ width: '100%', height: '300px' }} />;
};

export default SpectrumChart; 