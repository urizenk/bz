import React, { useState } from 'react';
import { Card, Table, Button, Space, Modal, Form, Input, InputNumber, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import './MeasurementPointSettings.scss';

const { Option } = Select;

interface MeasurementPoint {
    id: number;
    name: string;
    pointId: string;
    lowerLimit: number;
    warningValue: number;
    stopValue: number;
}

const MeasurementPointSettings: React.FC = () => {
    const [points, setPoints] = useState<MeasurementPoint[]>([
        { id: 1, name: '上导X振度', pointId: '244978', lowerLimit: 0, warningValue: 160, stopValue: 250 },
        { id: 2, name: '上导Y振度', pointId: '244979', lowerLimit: 0, warningValue: 160, stopValue: 250 },
        { id: 3, name: '下导X振度', pointId: '244980', lowerLimit: 0, warningValue: 180, stopValue: 260 },
        { id: 4, name: '下导Y振度', pointId: '244981', lowerLimit: 0, warningValue: 180, stopValue: 260 },
    ]);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingPoint, setEditingPoint] = useState<MeasurementPoint | null>(null);
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const columns: ColumnsType<MeasurementPoint> = [
        {
            title: '序号',
            dataIndex: 'id',
            key: 'id',
            width: 80,
            align: 'center'
        },
        {
            title: '测点名',
            dataIndex: 'name',
            key: 'name',
            width: 150
        },
        {
            title: '测点号',
            dataIndex: 'pointId',
            key: 'pointId',
            width: 120
        },
        {
            title: '下限值',
            dataIndex: 'lowerLimit',
            key: 'lowerLimit',
            width: 100,
            align: 'center'
        },
        {
            title: '告警值',
            dataIndex: 'warningValue',
            key: 'warningValue',
            width: 100,
            align: 'center'
        },
        {
            title: '停机值',
            dataIndex: 'stopValue',
            key: 'stopValue',
            width: 100,
            align: 'center'
        },
        {
            title: '操作',
            key: 'action',
            width: 150,
            align: 'center',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        size="small"
                    >
                        编辑
                    </Button>
                    <Popconfirm
                        title="确定要删除这个测点吗？"
                        onConfirm={() => handleDelete(record.id)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button
                            type="link"
                            danger
                            icon={<DeleteOutlined />}
                            size="small"
                        >
                            删除
                        </Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    const handleAdd = () => {
        setEditingPoint(null);
        form.resetFields();
        setModalVisible(true);
    };

    const handleEdit = (point: MeasurementPoint) => {
        setEditingPoint(point);
        form.setFieldsValue(point);
        setModalVisible(true);
    };

    const handleDelete = (id: number) => {
        setPoints(prev => prev.filter(point => point.id !== id));
        message.success('测点删除成功');
    };

    const handleModalOk = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            if (editingPoint) {
                // 编辑模式
                setPoints(prev => prev.map(point => 
                    point.id === editingPoint.id ? { ...point, ...values } : point
                ));
                message.success('测点更新成功');
            } else {
                // 新增模式
                const newId = Math.max(...points.map(p => p.id)) + 1;
                setPoints(prev => [...prev, { id: newId, ...values }]);
                message.success('测点添加成功');
            }

            setModalVisible(false);
            form.resetFields();
        } catch (error) {
            console.error('表单验证失败:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleModalCancel = () => {
        setModalVisible(false);
        form.resetFields();
        setEditingPoint(null);
    };

    const handleSaveAll = async () => {
        setLoading(true);
        try {
            // 模拟保存所有配置的API调用
            await new Promise(resolve => setTimeout(resolve, 1000));
            message.success('测点配置保存成功');
        } catch (error) {
            message.error('测点配置保存失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="measurement-point-settings">
            <Card 
                title="测点配置" 
                className="settings-card"
                extra={
                    <Space>
                        <Button 
                            type="primary" 
                            icon={<PlusOutlined />} 
                            onClick={handleAdd}
                            size="small"
                        >
                            新增测点
                        </Button>
                        <Button 
                            type="primary" 
                            icon={<SaveOutlined />} 
                            onClick={handleSaveAll}
                            loading={loading}
                            size="small"
                        >
                            保存配置
                        </Button>
                    </Space>
                }
            >
                <Table
                    columns={columns}
                    dataSource={points}
                    rowKey="id"
                    pagination={{
                        total: points.length,
                        pageSize: 15,
                        showSizeChanger: false,
                        showQuickJumper: false,
                        showTotal: (total) => `共 ${total} 个测点`
                    }}
                    size="small"
                    className="points-table"
                />
            </Card>

            <Modal
                title={editingPoint ? '编辑测点' : '新增测点'}
                open={modalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                confirmLoading={loading}
                width={500}
                className="point-modal"
            >
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                        lowerLimit: 0,
                        warningValue: 160,
                        stopValue: 250
                    }}
                >
                    <Form.Item
                        name="name"
                        label="测点名"
                        rules={[{ required: true, message: '请输入测点名' }]}
                    >
                        <Input placeholder="请输入测点名" />
                    </Form.Item>

                    <Form.Item
                        name="pointId"
                        label="测点号"
                        rules={[{ required: true, message: '请输入测点号' }]}
                    >
                        <Input placeholder="请输入测点号" />
                    </Form.Item>

                    <Form.Item
                        name="lowerLimit"
                        label="下限值"
                        rules={[{ required: true, message: '请输入下限值' }]}
                    >
                        <InputNumber
                            placeholder="请输入下限值"
                            min={0}
                            style={{ width: '100%' }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="warningValue"
                        label="告警值"
                        rules={[{ required: true, message: '请输入告警值' }]}
                    >
                        <InputNumber
                            placeholder="请输入告警值"
                            min={0}
                            style={{ width: '100%' }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="stopValue"
                        label="停机值"
                        rules={[{ required: true, message: '请输入停机值' }]}
                    >
                        <InputNumber
                            placeholder="请输入停机值"
                            min={0}
                            style={{ width: '100%' }}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default MeasurementPointSettings;
