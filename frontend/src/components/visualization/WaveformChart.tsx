import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface WaveformChartProps {
    data: { time: number; value: number }[];
}

const WaveformChart: React.FC<WaveformChartProps> = ({ data }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                const times = data.map(item => item.time);
                const values = data.map(item => item.value);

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
                            type: 'cross',
                            label: {
                                backgroundColor: '#6a7985'
                            }
                        }
                    },
                    xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: times,
                        name: '时间 (ms)',
                        nameLocation: 'middle',
                        nameGap: 30,
                        axisLine: {
                            lineStyle: {
                                color: '#999'
                            }
                        },
                        axisLabel: {
                            color: '#666'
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
                            name: '波形',
                            type: 'line',
                            sampling: 'average',
                            itemStyle: {
                                color: '#1890ff'
                            },
                            areaStyle: {
                                color: {
                                    type: 'linear',
                                    x: 0,
                                    y: 0,
                                    x2: 0,
                                    y2: 1,
                                    colorStops: [
                                        {
                                            offset: 0,
                                            color: 'rgba(24, 144, 255, 0.3)'
                                        },
                                        {
                                            offset: 1,
                                            color: 'rgba(24, 144, 255, 0)'
                                        }
                                    ]
                                }
                            },
                            data: values
                        }
                    ]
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

export default WaveformChart; 