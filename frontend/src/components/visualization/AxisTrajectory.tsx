import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface AxisTrajectoryProps {
    data: { x: number; y: number }[];
}

const AxisTrajectory: React.FC<AxisTrajectoryProps> = ({ data }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                // 提取X和Y坐标
                const points = data.map(item => [item.x, item.y]);

                // 计算边界
                const xValues = data.map(item => item.x);
                const yValues = data.map(item => item.y);
                const maxX = Math.max(...xValues);
                const minX = Math.min(...xValues);
                const maxY = Math.max(...yValues);
                const minY = Math.min(...yValues);

                // 确保坐标轴范围对称，以便轨迹居中显示
                const maxRange = Math.max(
                    Math.abs(maxX),
                    Math.abs(minX),
                    Math.abs(maxY),
                    Math.abs(minY)
                ) * 1.2;

                const option = {
                    title: {
                        text: '轴心轨迹',
                        left: 'center'
                    },
                    tooltip: {
                        formatter: function (params: any) {
                            const dataIndex = params.dataIndex;
                            return `X: ${data[dataIndex].x.toFixed(3)} mm<br/>Y: ${data[dataIndex].y.toFixed(3)} mm`;
                        }
                    },
                    grid: {
                        top: 60,
                        bottom: 30,
                        left: 30,
                        right: 30,
                        containLabel: true
                    },
                    xAxis: {
                        type: 'value',
                        name: 'X (mm)',
                        nameLocation: 'middle',
                        nameGap: 30,
                        min: -maxRange,
                        max: maxRange,
                        splitLine: {
                            lineStyle: {
                                type: 'dashed'
                            }
                        }
                    },
                    yAxis: {
                        type: 'value',
                        name: 'Y (mm)',
                        nameLocation: 'middle',
                        nameGap: 30,
                        min: -maxRange,
                        max: maxRange,
                        splitLine: {
                            lineStyle: {
                                type: 'dashed'
                            }
                        }
                    },
                    series: [
                        {
                            name: '轨迹',
                            type: 'scatter',
                            data: points,
                            symbolSize: 6,
                            itemStyle: {
                                color: '#1890ff'
                            }
                        },
                        {
                            name: '轨迹线',
                            type: 'line',
                            data: [...points, points[0]], // 闭合轨迹
                            symbol: 'none',
                            lineStyle: {
                                color: '#1890ff',
                                width: 2
                            }
                        },
                        {
                            name: '中心点',
                            type: 'scatter',
                            data: [[0, 0]],
                            symbolSize: 10,
                            itemStyle: {
                                color: '#f5222d'
                            }
                        },
                        {
                            name: '参考圆',
                            type: 'custom',
                            renderItem: function (params: any, api: any) {
                                const radius = maxRange * 0.8;
                                return {
                                    type: 'circle',
                                    shape: {
                                        cx: api.coord([0, 0])[0],
                                        cy: api.coord([0, 0])[1],
                                        r: api.size([radius * 2, 0])[0]
                                    },
                                    style: {
                                        stroke: '#999',
                                        fill: 'none',
                                        lineWidth: 1,
                                        lineDash: [4, 4]
                                    }
                                };
                            },
                            data: [0]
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

export default AxisTrajectory; 