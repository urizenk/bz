import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface ProgressRingProps {
    title: string;
    value: number;
    max: number;
    unit: string;
}

const ProgressRing: React.FC<ProgressRingProps> = ({ title, value, max, unit }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                // 计算百分比
                const percent = Math.min(value / max * 100, 100);

                // 根据百分比确定颜色
                const getColor = () => {
                    if (percent < 60) return '#52c41a';
                    if (percent < 80) return '#faad14';
                    return '#f5222d';
                };

                const option = {
                    series: [
                        {
                            type: 'gauge',
                            startAngle: 90,
                            endAngle: -270,
                            pointer: {
                                show: false
                            },
                            progress: {
                                show: true,
                                overlap: false,
                                roundCap: true,
                                clip: false,
                                itemStyle: {
                                    color: getColor()
                                }
                            },
                            axisLine: {
                                lineStyle: {
                                    width: 10
                                }
                            },
                            splitLine: {
                                show: false
                            },
                            axisTick: {
                                show: false
                            },
                            axisLabel: {
                                show: false
                            },
                            data: [
                                {
                                    value: percent,
                                    name: title,
                                    title: {
                                        offsetCenter: ['0%', '-30%']
                                    },
                                    detail: {
                                        valueAnimation: true,
                                        offsetCenter: ['0%', '0%']
                                    }
                                }
                            ],
                            title: {
                                fontSize: 14
                            },
                            detail: {
                                width: 50,
                                height: 14,
                                fontSize: 14,
                                color: 'inherit',
                                formatter: `{value} ${unit}`
                            }
                        }
                    ]
                };

                // 更新数据
                option.series[0].data[0].value = value;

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
    }, [title, value, max, unit]);

    return <div ref={chartRef} style={{ width: '100%', height: '150px' }} />;
};

export default ProgressRing; 