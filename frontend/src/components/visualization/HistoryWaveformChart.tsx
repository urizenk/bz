import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface HistoryWaveformChartProps {
    data: { time: string; value: number; alert?: string }[];
}

const HistoryWaveformChart: React.FC<HistoryWaveformChartProps> = ({ data }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                const times = data.map(item => item.time);
                const values = data.map(item => item.value);

                // 处理告警标记点
                const markPoints = data
                    .filter(item => item.alert && item.alert !== 'normal')
                    .map(item => ({
                        name: item.alert === 'warning' ? '警告' : '错误',
                        value: item.value,
                        xAxis: item.time,
                        yAxis: item.value,
                        itemStyle: {
                            color: item.alert === 'warning' ? '#faad14' : '#f5222d'
                        }
                    }));

                const option = {
                    title: {
                        text: '历史数据趋势',
                        left: 'center'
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
                    legend: {
                        data: ['数据值'],
                        top: 30
                    },
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true
                    },
                    xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: times,
                        axisLabel: {
                            rotate: 45
                        }
                    },
                    yAxis: {
                        type: 'value',
                        name: '数值',
                        nameLocation: 'middle',
                        nameGap: 40
                    },
                    dataZoom: [
                        {
                            type: 'inside',
                            start: 0,
                            end: 100
                        },
                        {
                            start: 0,
                            end: 100
                        }
                    ],
                    series: [
                        {
                            name: '数据值',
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
                            data: values,
                            markPoint: {
                                data: markPoints
                            },
                            markLine: {
                                data: [
                                    { type: 'average', name: '平均值' }
                                ]
                            }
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

    return <div ref={chartRef} style={{ width: '100%', height: '500px' }} />;
};

export default HistoryWaveformChart; 