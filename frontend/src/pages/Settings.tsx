import React, { useState } from 'react';
import { Card, Form, Input, Button, Select, Switch, InputNumber, Tabs, Table, Popconfirm, message, Divider } from 'antd';
import { SaveOutlined, PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import './Settings.scss';

const { Option } = Select;
const { TabPane } = Tabs;

// 模拟阈值设置数据
const initialThresholds = [
    { id: 1, pumpId: 1, channelId: 1, channelName: '轴承温度', warning: 60, error: 70, unit: '°C' },
    { id: 2, pumpId: 1, channelId: 2, channelName: '振动位移', warning: 2.5, error: 3.5, unit: 'mm/s' },
    { id: 3, pumpId: 1, channelId: 3, channelName: '轴向位移', warning: 1.0, error: 1.5, unit: 'mm' },
    { id: 4, pumpId: 2, channelId: 1, channelName: '轴承温度', warning: 65, error: 75, unit: '°C' },
    { id: 5, pumpId: 2, channelId: 2, channelName: '振动位移', warning: 2.8, error: 3.8, unit: 'mm/s' },
];

// 模拟用户数据
const initialUsers = [
    { id: 1, username: 'admin', name: '管理员', role: 'admin', email: 'admin@example.com', phone: '13800138000' },
    { id: 2, username: 'operator', name: '操作员', role: 'operator', email: 'operator@example.com', phone: '13800138001' },
    { id: 3, username: 'viewer', name: '查看员', role: 'viewer', email: 'viewer@example.com', phone: '13800138002' },
];

const Settings: React.FC = () => {
    const [systemForm] = Form.useForm();
    const [thresholdForm] = Form.useForm();
    const [userForm] = Form.useForm();

    const [thresholds, setThresholds] = useState(initialThresholds);
    const [users, setUsers] = useState(initialUsers);
    const [editingThresholdId, setEditingThresholdId] = useState<number | null>(null);
    const [editingUserId, setEditingUserId] = useState<number | null>(null);

    // 系统设置保存
    const handleSystemSave = () => {
        systemForm.validateFields().then(values => {
            console.log('系统设置:', values);
            message.success('系统设置保存成功');
        });
    };

    // 阈值设置保存
    const handleThresholdSave = () => {
        thresholdForm.validateFields().then(values => {
            if (editingThresholdId) {
                // 更新现有阈值
                setThresholds(thresholds.map(item =>
                    item.id === editingThresholdId ? { ...item, ...values } : item
                ));
                message.success('阈值更新成功');
            } else {
                // 添加新阈值
                const newThreshold = {
                    id: Math.max(...thresholds.map(t => t.id)) + 1,
                    ...values,
                    channelName: values.channelId === 1 ? '轴承温度' :
                        values.channelId === 2 ? '振动位移' :
                            values.channelId === 3 ? '轴向位移' :
                                values.channelId === 4 ? '出口压力' :
                                    values.channelId === 5 ? '电机电流' : '轴功率',
                    unit: values.channelId === 1 ? '°C' :
                        values.channelId === 2 ? 'mm/s' :
                            values.channelId === 3 ? 'mm' :
                                values.channelId === 4 ? 'MPa' :
                                    values.channelId === 5 ? 'A' : 'kW',
                };
                setThresholds([...thresholds, newThreshold]);
                message.success('阈值添加成功');
            }

            setEditingThresholdId(null);
            thresholdForm.resetFields();
        });
    };

    // 用户设置保存
    const handleUserSave = () => {
        userForm.validateFields().then(values => {
            if (editingUserId) {
                // 更新现有用户
                setUsers(users.map(user =>
                    user.id === editingUserId ? { ...user, ...values } : user
                ));
                message.success('用户信息更新成功');
            } else {
                // 添加新用户
                const newUser = {
                    id: Math.max(...users.map(u => u.id)) + 1,
                    ...values,
                };
                setUsers([...users, newUser]);
                message.success('用户添加成功');
            }

            setEditingUserId(null);
            userForm.resetFields();
        });
    };

    // 编辑阈值
    const handleEditThreshold = (record: any) => {
        setEditingThresholdId(record.id);
        thresholdForm.setFieldsValue(record);
    };

    // 删除阈值
    const handleDeleteThreshold = (id: number) => {
        setThresholds(thresholds.filter(item => item.id !== id));
        message.success('阈值删除成功');
    };

    // 编辑用户
    const handleEditUser = (record: any) => {
        setEditingUserId(record.id);
        userForm.setFieldsValue(record);
    };

    // 删除用户
    const handleDeleteUser = (id: number) => {
        setUsers(users.filter(user => user.id !== id));
        message.success('用户删除成功');
    };

    // 阈值表格列定义
    const thresholdColumns = [
        { title: '泵组ID', dataIndex: 'pumpId', key: 'pumpId' },
        { title: '信道名称', dataIndex: 'channelName', key: 'channelName' },
        { title: '警告阈值', dataIndex: 'warning', key: 'warning', render: (text: number, record: any) => `${text} ${record.unit}` },
        { title: '错误阈值', dataIndex: 'error', key: 'error', render: (text: number, record: any) => `${text} ${record.unit}` },
        {
            title: '操作',
            key: 'action',
            render: (_: any, record: any) => (
                <span>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEditThreshold(record)}
                    >
                        编辑
                    </Button>
                    <Divider type="vertical" />
                    <Popconfirm
                        title="确定要删除此阈值设置吗？"
                        onConfirm={() => handleDeleteThreshold(record.id)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
                    </Popconfirm>
                </span>
            ),
        },
    ];

    // 用户表格列定义
    const userColumns = [
        { title: '用户名', dataIndex: 'username', key: 'username' },
        { title: '姓名', dataIndex: 'name', key: 'name' },
        {
            title: '角色', dataIndex: 'role', key: 'role',
            render: (text: string) => text === 'admin' ? '管理员' : text === 'operator' ? '操作员' : '查看员'
        },
        { title: '邮箱', dataIndex: 'email', key: 'email' },
        { title: '电话', dataIndex: 'phone', key: 'phone' },
        {
            title: '操作',
            key: 'action',
            render: (_: any, record: any) => (
                <span>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEditUser(record)}
                    >
                        编辑
                    </Button>
                    <Divider type="vertical" />
                    <Popconfirm
                        title="确定要删除此用户吗？"
                        onConfirm={() => handleDeleteUser(record.id)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
                    </Popconfirm>
                </span>
            ),
        },
    ];

    return (
        <div className="settings-page">
            <Tabs defaultActiveKey="system">
                <Tabs.TabPane tab="系统设置" key="system">
                    <Card
                        title="基本设置"
                        style={{
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.2)'
                        }}
                        headStyle={{
                            color: 'white',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
                        }}
                        bodyStyle={{ color: 'white' }}
                    >
                        <Form
                            form={systemForm}
                            layout="horizontal"
                            labelCol={{ span: 6 }}
                            wrapperCol={{ span: 14 }}
                            initialValues={{
                                systemName: '泵组可视化监控系统',
                                dataRefreshInterval: 5,
                                enableAlarm: true,
                                alarmMethod: ['sound', 'popup'],
                                dataRetentionDays: 90,
                            }}
                        >
                            <Form.Item
                                name="systemName"
                                label="系统名称"
                                rules={[{ required: true, message: '请输入系统名称' }]}
                            >
                                <Input />
                            </Form.Item>

                            <Form.Item
                                name="dataRefreshInterval"
                                label="数据刷新间隔(秒)"
                                rules={[{ required: true, message: '请输入数据刷新间隔' }]}
                            >
                                <InputNumber min={1} max={60} />
                            </Form.Item>

                            <Form.Item
                                name="enableAlarm"
                                label="启用告警"
                                valuePropName="checked"
                            >
                                <Switch />
                            </Form.Item>

                            <Form.Item
                                name="alarmMethod"
                                label="告警方式"
                                rules={[{ required: true, message: '请选择告警方式' }]}
                            >
                                <Select mode="multiple" placeholder="请选择告警方式">
                                    <Option value="sound">声音</Option>
                                    <Option value="popup">弹窗</Option>
                                    <Option value="email">邮件</Option>
                                    <Option value="sms">短信</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="dataRetentionDays"
                                label="数据保留天数"
                                rules={[{ required: true, message: '请输入数据保留天数' }]}
                            >
                                <InputNumber min={1} max={365} />
                            </Form.Item>

                            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                                <Button
                                    type="primary"
                                    icon={<SaveOutlined />}
                                    onClick={handleSystemSave}
                                >
                                    保存设置
                                </Button>
                            </Form.Item>
                        </Form>
                    </Card>
                </Tabs.TabPane>

                <Tabs.TabPane tab="阈值设置" key="threshold">
                    <Card title="阈值列表" style={{ marginBottom: 20 }}>
                        <Table
                            columns={thresholdColumns}
                            dataSource={thresholds}
                            rowKey="id"
                            pagination={{ pageSize: 5 }}
                        />
                    </Card>

                    <Card title={editingThresholdId ? "编辑阈值" : "添加阈值"}>
                        <Form
                            form={thresholdForm}
                            layout="horizontal"
                            labelCol={{ span: 6 }}
                            wrapperCol={{ span: 14 }}
                        >
                            <Form.Item
                                name="pumpId"
                                label="泵组ID"
                                rules={[{ required: true, message: '请选择泵组' }]}
                            >
                                <Select placeholder="请选择泵组">
                                    <Option value={1}>1号泵组</Option>
                                    <Option value={2}>2号泵组</Option>
                                    <Option value={3}>3号泵组</Option>
                                    <Option value={4}>4号泵组</Option>
                                    <Option value={5}>5号泵组</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="channelId"
                                label="信道"
                                rules={[{ required: true, message: '请选择信道' }]}
                            >
                                <Select placeholder="请选择信道">
                                    <Option value={1}>轴承温度</Option>
                                    <Option value={2}>振动位移</Option>
                                    <Option value={3}>轴向位移</Option>
                                    <Option value={4}>出口压力</Option>
                                    <Option value={5}>电机电流</Option>
                                    <Option value={6}>轴功率</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="warning"
                                label="警告阈值"
                                rules={[{ required: true, message: '请输入警告阈值' }]}
                            >
                                <InputNumber />
                            </Form.Item>

                            <Form.Item
                                name="error"
                                label="错误阈值"
                                rules={[{ required: true, message: '请输入错误阈值' }]}
                            >
                                <InputNumber />
                            </Form.Item>

                            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                                <Button
                                    type="primary"
                                    icon={editingThresholdId ? <SaveOutlined /> : <PlusOutlined />}
                                    onClick={handleThresholdSave}
                                >
                                    {editingThresholdId ? '更新阈值' : '添加阈值'}
                                </Button>
                                {editingThresholdId && (
                                    <Button
                                        style={{ marginLeft: 8 }}
                                        onClick={() => {
                                            setEditingThresholdId(null);
                                            thresholdForm.resetFields();
                                        }}
                                    >
                                        取消
                                    </Button>
                                )}
                            </Form.Item>
                        </Form>
                    </Card>
                </Tabs.TabPane>

                <Tabs.TabPane tab="用户管理" key="user">
                    <Card title="用户列表" style={{ marginBottom: 20 }}>
                        <Table
                            columns={userColumns}
                            dataSource={users}
                            rowKey="id"
                            pagination={{ pageSize: 5 }}
                        />
                    </Card>

                    <Card title={editingUserId ? "编辑用户" : "添加用户"}>
                        <Form
                            form={userForm}
                            layout="horizontal"
                            labelCol={{ span: 6 }}
                            wrapperCol={{ span: 14 }}
                        >
                            <Form.Item
                                name="username"
                                label="用户名"
                                rules={[{ required: true, message: '请输入用户名' }]}
                            >
                                <Input />
                            </Form.Item>

                            <Form.Item
                                name="name"
                                label="姓名"
                                rules={[{ required: true, message: '请输入姓名' }]}
                            >
                                <Input />
                            </Form.Item>

                            <Form.Item
                                name="role"
                                label="角色"
                                rules={[{ required: true, message: '请选择角色' }]}
                            >
                                <Select placeholder="请选择角色">
                                    <Option value="admin">管理员</Option>
                                    <Option value="operator">操作员</Option>
                                    <Option value="viewer">查看员</Option>
                                </Select>
                            </Form.Item>

                            <Form.Item
                                name="email"
                                label="邮箱"
                                rules={[
                                    { required: true, message: '请输入邮箱' },
                                    { type: 'email', message: '请输入有效的邮箱地址' }
                                ]}
                            >
                                <Input />
                            </Form.Item>

                            <Form.Item
                                name="phone"
                                label="电话"
                                rules={[{ required: true, message: '请输入电话' }]}
                            >
                                <Input />
                            </Form.Item>

                            <Form.Item
                                name="password"
                                label="密码"
                                rules={[{ required: !editingUserId, message: '请输入密码' }]}
                            >
                                <Input.Password placeholder={editingUserId ? "不修改请留空" : "请输入密码"} />
                            </Form.Item>

                            <Form.Item wrapperCol={{ offset: 6, span: 14 }}>
                                <Button
                                    type="primary"
                                    icon={editingUserId ? <SaveOutlined /> : <PlusOutlined />}
                                    onClick={handleUserSave}
                                >
                                    {editingUserId ? '更新用户' : '添加用户'}
                                </Button>
                                {editingUserId && (
                                    <Button
                                        style={{ marginLeft: 8 }}
                                        onClick={() => {
                                            setEditingUserId(null);
                                            userForm.resetFields();
                                        }}
                                    >
                                        取消
                                    </Button>
                                )}
                            </Form.Item>
                        </Form>
                    </Card>
                </Tabs.TabPane>
            </Tabs>
        </div>
    );
};

export default Settings; 