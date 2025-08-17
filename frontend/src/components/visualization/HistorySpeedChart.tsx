import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface HistorySpeedChartProps {
    data: { time: string; value: number }[];
}

const HistorySpeedChart: React.FC<HistorySpeedChartProps> = ({ data }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                const times = data.map(item => item.time);
                const values = data.map(item => item.value);

                // 计算统计值
                const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length;
                const maxValue = Math.max(...values);
                const minValue = Math.min(...values);

                const option = {
                    title: {
                        text: '转速历史趋势',
                        left: 'center'
                    },
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'cross',
                            label: {
                                backgroundColor: '#6a7985'
                            }
                        },
                        formatter: function (params: any) {
                            const dataIndex = params[0].dataIndex;
                            return `时间: ${times[dataIndex]}<br/>转速: ${values[dataIndex].toFixed(0)} rpm`;
                        }
                    },
                    legend: {
                        data: ['转速'],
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
                        name: '转速 (rpm)',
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
                            name: '转速',
                            type: 'line',
                            sampling: 'average',
                            itemStyle: {
                                color: '#1890ff'
                            },
                            lineStyle: {
                                width: 2
                            },
                            data: values,
                            markPoint: {
                                data: [
                                    { type: 'max', name: '最大值' },
                                    { type: 'min', name: '最小值' }
                                ]
                            },
                            markLine: {
                                data: [
                                    { type: 'average', name: '平均值' }
                                ]
                            }
                        }
                    ],
                    visualMap: {
                        show: false,
                        dimension: 1,
                        pieces: [
                            {
                                gt: avgValue * 1.1,
                                lte: maxValue,
                                color: '#faad14'
                            },
                            {
                                gt: avgValue * 0.9,
                                lte: avgValue * 1.1,
                                color: '#1890ff'
                            },
                            {
                                gt: minValue,
                                lte: avgValue * 0.9,
                                color: '#faad14'
                            }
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

    return <div ref={chartRef} style={{ width: '100%', height: '500px' }} />;
};

export default HistorySpeedChart; 