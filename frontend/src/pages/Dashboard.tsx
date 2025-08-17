import React, { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { useOutletContext } from 'react-router-dom';
import PipelineSystem from '../components/visualization/PipelineSystem';
import PowerDisplay from '../components/visualization/PowerDisplay';
import './Dashboard.scss';

// 模拟泵组功率数据
const mockPumpPowerData = [
    { id: 1, name: '1号泵组', power: 120, maxPower: 150, status: 'normal', position: { x: 200, y: 100 } },
    { id: 2, name: '2号泵组', power: 120, maxPower: 150, status: 'normal', position: { x: 400, y: 100 } },
    { id: 3, name: '3号泵组', power: 100, maxPower: 150, status: 'normal', position: { x: 600, y: 100 } },
    { id: 4, name: '4号泵组', power: 0, maxPower: 150, status: 'stopped', position: { x: 800, y: 100 } },
];

interface LayoutContext {
    currentUnit: string;
    currentPlatform: string;
}

const Dashboard: React.FC = () => {
    const { currentUnit = 'overall' } = useOutletContext<LayoutContext>();
    const [pumpData, setPumpData] = useState(mockPumpPowerData);
    const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);

    // 模拟实时数据更新
    useEffect(() => {
        const interval = setInterval(() => {
            setPumpData(prevData =>
                prevData.map(pump => ({
                    ...pump,
                    power: pump.status === 'stopped' ? 0 :
                           Math.max(80, Math.min(150, pump.power + (Math.random() - 0.5) * 10))
                }))
            );
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    // 处理智能诊断模块点击
    const handleDiagnosisClick = () => {
        setShowDiagnosisModal(true);
    };

    // 根据当前选中的机组过滤数据
    const getFilteredPumpData = () => {
        if (currentUnit === 'overall') {
            return pumpData;
        }

        const unitNumber = currentUnit.replace('unit', '');
        return pumpData.filter(pump => pump.id.toString() === unitNumber);
    };

    const filteredPumpData = getFilteredPumpData();

    return (
        <div className="dashboard">
            {/* 3D管道系统展示区域 */}
            <div className="pipeline-container">
                <PipelineSystem
                    pumpData={filteredPumpData}
                    onDiagnosisClick={handleDiagnosisClick}
                    currentUnit={currentUnit}
                />

                {/* 功率显示组件 */}
                {filteredPumpData.map(pump => (
                    <PowerDisplay
                        key={pump.id}
                        power={pump.power}
                        maxPower={pump.maxPower}
                        status={pump.status}
                        position={pump.position}
                        unit="kW"
                    />
                ))}
            </div>

            {/* 智能诊断模块对话框 */}
            <Modal
                title="智能诊断模块"
                open={showDiagnosisModal}
                onOk={() => setShowDiagnosisModal(false)}
                onCancel={() => setShowDiagnosisModal(false)}
                okText="确定"
                cancelText="取消"
            >
                <p>未安装智能诊断模块</p>
                <p>请联系系统管理员安装相关模块以启用智能诊断功能。</p>
            </Modal>
        </div>
    );
};

export default Dashboard; 