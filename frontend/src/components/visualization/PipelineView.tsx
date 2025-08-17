import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface PipelineViewProps {
    pumpData: any;
}

const PipelineView: React.FC<PipelineViewProps> = ({ pumpData }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (chartRef.current) {
            chartInstance.current = echarts.init(chartRef.current);

            const updateChart = () => {
                // 获取泵组状态对应的颜色
                const getStatusColor = (status: string) => {
                    switch (status) {
                        case 'normal': return '#52c41a';
                        case 'warning': return '#faad14';
                        case 'error': return '#f5222d';
                        default: return '#1890ff';
                    }
                };

                // 根据泵组参数生成节点数据
                const nodes = [
                    {
                        name: '入口',
                        value: [50, 200],
                        symbol: 'circle',
                        symbolSize: 20,
                        itemStyle: {
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: '入口'
                        }
                    },
                    {
                        name: '泵体',
                        value: [250, 200],
                        symbol: 'rect',
                        symbolSize: [80, 60],
                        itemStyle: {
                            color: getStatusColor(pumpData.status)
                        },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: `泵体\n${pumpData.parameters.temperature}°C`
                        }
                    },
                    {
                        name: '电机',
                        value: [400, 200],
                        symbol: 'rect',
                        symbolSize: [60, 40],
                        itemStyle: {
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: `电机\n${pumpData.parameters.power}kW`
                        }
                    },
                    {
                        name: '出口',
                        value: [550, 200],
                        symbol: 'circle',
                        symbolSize: 20,
                        itemStyle: {
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: '出口'
                        }
                    }
                ];

                // 定义连接线
                const links = [
                    {
                        source: '入口',
                        target: '泵体',
                        lineStyle: {
                            width: 8,
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            formatter: `${pumpData.parameters.flow} m³/h`
                        }
                    },
                    {
                        source: '泵体',
                        target: '电机',
                        lineStyle: {
                            width: 5,
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            formatter: `${pumpData.parameters.speed} rpm`
                        }
                    },
                    {
                        source: '电机',
                        target: '出口',
                        lineStyle: {
                            width: 8,
                            color: '#1890ff'
                        },
                        label: {
                            show: true,
                            formatter: `${pumpData.parameters.pressure} MPa`
                        }
                    }
                ];

                const option = {
                    title: {
                        show: false
                    },
                    tooltip: {
                        trigger: 'item',
                        formatter: (params: any) => {
                            if (params.dataType === 'node') {
                                return `${params.name}<br/>状态: ${params.name === '泵体' ?
                                        (pumpData.status === 'normal' ? '正常' :
                                            pumpData.status === 'warning' ? '警告' : '异常') : '正常'
                                    }`;
                            } else {
                                return `${params.data.source} → ${params.data.target}`;
                            }
                        }
                    },
                    series: [
                        {
                            type: 'graph',
                            layout: 'none',
                            coordinateSystem: 'cartesian2d',
                            symbolSize: 40,
                            roam: false,
                            label: {
                                show: true
                            },
                            edgeSymbol: ['none', 'arrow'],
                            edgeSymbolSize: [0, 10],
                            data: nodes,
                            links: links,
                            lineStyle: {
                                opacity: 0.9,
                                width: 2,
                                curveness: 0
                            }
                        }
                    ],
                    xAxis: {
                        type: 'value',
                        show: false,
                        min: 0,
                        max: 600
                    },
                    yAxis: {
                        type: 'value',
                        show: false,
                        min: 0,
                        max: 400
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
    }, [pumpData]);

    return <div ref={chartRef} style={{ width: '100%', height: '300px' }} />;
};

export default PipelineView; 