# 泵组可视化网站 API 接口文档

## 1. 基本说明

### 1.1 接口规范

- 接口基础路径: `/api`
- 请求方式: RESTful API 风格
- 数据格式: JSON
- 认证方式: JWT Token (在请求头中添加 `Authorization: Bearer {token}`)

### 1.2 通用响应格式

```json
{
  "code": 200,           // 状态码: 200成功, 非200失败
  "message": "操作成功",  // 消息
  "data": {},            // 数据
  "success": true,       // 是否成功
  "timestamp": 1629782400000  // 时间戳
}
```

### 1.3 状态码说明

- 200: 成功
- 400: 请求参数错误
- 401: 未授权
- 403: 权限不足
- 404: 资源不存在
- 500: 服务器内部错误

## 2. 认证接口

### 2.1 用户登录

- 请求路径: `/auth/login`
- 请求方式: POST
- 请求参数:

```json
{
  "username": "admin",
  "password": "123456"
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "name": "管理员",
      "role": "admin"
    }
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 2.2 退出登录

- 请求路径: `/auth/logout`
- 请求方式: POST
- 请求头: `Authorization: Bearer {token}`
- 响应结果:

```json
{
  "code": 200,
  "message": "退出成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

## 3. 泵组信息接口

### 3.1 获取泵组列表

- 请求路径: `/pump/list`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "name": "1号泵组",
      "model": "ZW-100-200",
      "manufacturer": "某某泵业有限公司",
      "installDate": "2022-05-15",
      "lastMaintenanceDate": "2023-06-20",
      "status": "normal"
    },
    {
      "id": 2,
      "name": "2号泵组",
      "model": "ZW-100-200",
      "manufacturer": "某某泵业有限公司",
      "installDate": "2022-05-15",
      "lastMaintenanceDate": "2023-05-10",
      "status": "warning"
    }
  ],
  "success": true,
  "timestamp": 1629782400000
}
```

### 3.2 获取泵组详情

- 请求路径: `/pump/{id}`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 路径参数: `id` - 泵组ID
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "name": "1号泵组",
    "model": "ZW-100-200",
    "manufacturer": "某某泵业有限公司",
    "installDate": "2022-05-15",
    "lastMaintenanceDate": "2023-06-20",
    "status": "normal",
    "parameters": {
      "temperature": 42.5,
      "pressure": 5.8,
      "vibration": 1.2,
      "flow": 120.5,
      "speed": 1450,
      "power": 75.3,
      "efficiency": 87.2
    },
    "channels": [
      {
        "id": 1,
        "name": "轴承温度",
        "type": "temperature",
        "value": 42.5,
        "unit": "°C",
        "status": "normal",
        "warningThreshold": 60,
        "errorThreshold": 70
      },
      {
        "id": 2,
        "name": "振动位移",
        "type": "vibration",
        "value": 1.2,
        "unit": "mm/s",
        "status": "normal",
        "warningThreshold": 2.5,
        "errorThreshold": 3.5
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

## 4. 信道数据接口

### 4.1 获取信道实时数据

- 请求路径: `/channel/realtime`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID
  - `channelId`: 信道ID
  - `limit`: 数据点数量，默认100
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "channelInfo": {
      "id": 1,
      "name": "轴承温度",
      "type": "temperature",
      "unit": "°C",
      "warningThreshold": 60,
      "errorThreshold": 70
    },
    "data": [
      {
        "time": "2023-08-15T14:30:00.123",
        "value": 42.5,
        "status": "normal"
      },
      {
        "time": "2023-08-15T14:30:01.123",
        "value": 42.6,
        "status": "normal"
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 4.2 获取信道波形数据

- 请求路径: `/channel/waveform`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID
  - `channelId`: 信道ID
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "channelInfo": {
      "id": 1,
      "name": "轴承温度",
      "type": "temperature",
      "unit": "°C"
    },
    "waveform": [
      {
        "time": 0,
        "value": 0.5
      },
      {
        "time": 1,
        "value": 0.8
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 4.3 获取信道频谱数据

- 请求路径: `/channel/spectrum`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID
  - `channelId`: 信道ID
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "channelInfo": {
      "id": 1,
      "name": "轴承温度",
      "type": "temperature",
      "unit": "°C"
    },
    "spectrum": [
      {
        "frequency": 0,
        "amplitude": 0.1
      },
      {
        "frequency": 10,
        "amplitude": 5.2
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 4.4 获取轴心轨迹数据

- 请求路径: `/channel/axis-trajectory`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "trajectory": [
      {
        "x": 0.1,
        "y": 0.2
      },
      {
        "x": 0.15,
        "y": 0.25
      }
    ],
    "parameters": {
      "radius": 0.52,
      "eccentricity": 0.15,
      "phaseAngle": 32.5,
      "rotationDirection": "clockwise"
    }
  },
  "success": true,
  "timestamp": 1629782400000
}
```

## 5. 历史数据接口

### 5.1 获取历史数据

- 请求路径: `/history/data`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID
  - `channelId`: 信道ID
  - `startTime`: 开始时间，格式: `yyyy-MM-dd HH:mm:ss`
  - `endTime`: 结束时间，格式: `yyyy-MM-dd HH:mm:ss`
  - `interval`: 时间间隔，可选值: `hour`, `day`, `month`，默认: `hour`
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "channelInfo": {
      "id": 1,
      "name": "轴承温度",
      "type": "temperature",
      "unit": "°C"
    },
    "data": [
      {
        "time": "2023-08-15 14:00:00",
        "value": 42.5,
        "status": "normal"
      },
      {
        "time": "2023-08-15 15:00:00",
        "value": 43.2,
        "status": "normal"
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 5.2 获取历史告警记录

- 请求路径: `/history/alarm`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID，可选
  - `channelId`: 信道ID，可选
  - `startTime`: 开始时间，格式: `yyyy-MM-dd HH:mm:ss`
  - `endTime`: 结束时间，格式: `yyyy-MM-dd HH:mm:ss`
  - `status`: 处理状态，可选值: `unprocessed`, `processed`, `ignored`，可选
  - `page`: 页码，默认: 1
  - `size`: 每页数量，默认: 10
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 100,
    "list": [
      {
        "id": 1,
        "pumpId": 1,
        "pumpName": "1号泵组",
        "channelId": 1,
        "channelName": "轴承温度",
        "alarmType": "warning",
        "alarmValue": 62.5,
        "thresholdValue": 60,
        "message": "轴承温度超过警告阈值",
        "status": "unprocessed",
        "alarmTime": "2023-08-15 14:32:45"
      },
      {
        "id": 2,
        "pumpId": 2,
        "pumpName": "2号泵组",
        "channelId": 2,
        "channelName": "振动位移",
        "alarmType": "error",
        "alarmValue": 3.8,
        "thresholdValue": 3.5,
        "message": "振动位移超过错误阈值",
        "status": "processed",
        "alarmTime": "2023-08-15 13:45:21",
        "processTime": "2023-08-15 15:20:10",
        "processUser": "admin",
        "processNote": "已处理，更换轴承"
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

## 6. 系统设置接口

### 6.1 获取系统配置

- 请求路径: `/system/config`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "systemName": "泵组可视化监控系统",
    "dataRefreshInterval": 5,
    "enableAlarm": true,
    "alarmMethod": ["sound", "popup"],
    "dataRetentionDays": 90
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 6.2 更新系统配置

- 请求路径: `/system/config`
- 请求方式: PUT
- 请求头: `Authorization: Bearer {token}`
- 请求参数:

```json
{
  "systemName": "泵组可视化监控系统",
  "dataRefreshInterval": 5,
  "enableAlarm": true,
  "alarmMethod": ["sound", "popup"],
  "dataRetentionDays": 90
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

### 6.3 获取阈值配置列表

- 请求路径: `/system/threshold`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `pumpId`: 泵组ID，可选
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "pumpId": 1,
      "pumpName": "1号泵组",
      "channelId": 1,
      "channelName": "轴承温度",
      "unit": "°C",
      "warningThreshold": 60,
      "errorThreshold": 70
    },
    {
      "id": 2,
      "pumpId": 1,
      "pumpName": "1号泵组",
      "channelId": 2,
      "channelName": "振动位移",
      "unit": "mm/s",
      "warningThreshold": 2.5,
      "errorThreshold": 3.5
    }
  ],
  "success": true,
  "timestamp": 1629782400000
}
```

### 6.4 更新阈值配置

- 请求路径: `/system/threshold/{id}`
- 请求方式: PUT
- 请求头: `Authorization: Bearer {token}`
- 路径参数: `id` - 阈值配置ID
- 请求参数:

```json
{
  "warningThreshold": 65,
  "errorThreshold": 75
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

## 7. 用户管理接口

### 7.1 获取用户列表

- 请求路径: `/user/list`
- 请求方式: GET
- 请求头: `Authorization: Bearer {token}`
- 请求参数:
  - `page`: 页码，默认: 1
  - `size`: 每页数量，默认: 10
  - `keyword`: 关键字搜索，可选
- 响应结果:

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 3,
    "list": [
      {
        "id": 1,
        "username": "admin",
        "name": "管理员",
        "role": "admin",
        "email": "admin@example.com",
        "phone": "13800138000",
        "status": 1,
        "lastLoginTime": "2023-08-15 14:30:00"
      },
      {
        "id": 2,
        "username": "operator",
        "name": "操作员",
        "role": "operator",
        "email": "operator@example.com",
        "phone": "13800138001",
        "status": 1,
        "lastLoginTime": "2023-08-15 10:20:00"
      }
    ]
  },
  "success": true,
  "timestamp": 1629782400000
}
```

### 7.2 添加用户

- 请求路径: `/user`
- 请求方式: POST
- 请求头: `Authorization: Bearer {token}`
- 请求参数:

```json
{
  "username": "viewer",
  "password": "123456",
  "name": "查看员",
  "role": "viewer",
  "email": "viewer@example.com",
  "phone": "13800138002"
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "添加成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

### 7.3 更新用户

- 请求路径: `/user/{id}`
- 请求方式: PUT
- 请求头: `Authorization: Bearer {token}`
- 路径参数: `id` - 用户ID
- 请求参数:

```json
{
  "name": "查看员2",
  "role": "viewer",
  "email": "viewer2@example.com",
  "phone": "13800138003",
  "status": 1
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "更新成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

### 7.4 删除用户

- 请求路径: `/user/{id}`
- 请求方式: DELETE
- 请求头: `Authorization: Bearer {token}`
- 路径参数: `id` - 用户ID
- 响应结果:

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

### 7.5 修改密码

- 请求路径: `/user/password`
- 请求方式: PUT
- 请求头: `Authorization: Bearer {token}`
- 请求参数:

```json
{
  "oldPassword": "123456",
  "newPassword": "654321"
}
```

- 响应结果:

```json
{
  "code": 200,
  "message": "修改成功",
  "data": null,
  "success": true,
  "timestamp": 1629782400000
}
```

## 8. WebSocket 接口

### 8.1 实时数据推送

- 连接地址: `ws://localhost:8080/api/ws/realtime`
- 认证参数: `token={jwt_token}`
- 订阅主题: `/topic/pump/{pumpId}/realtime`
- 消息格式:

```json
{
  "timestamp": 1629782400000,
  "pumpId": 1,
  "status": "normal",
  "channels": [
    {
      "id": 1,
      "value": 42.5,
      "status": "normal"
    },
    {
      "id": 2,
      "value": 1.2,
      "status": "normal"
    }
  ]
}
```

### 8.2 告警推送

- 连接地址: `ws://localhost:8080/api/ws/alarm`
- 认证参数: `token={jwt_token}`
- 订阅主题: `/topic/alarm`
- 消息格式:

```json
{
  "timestamp": 1629782400000,
  "id": 1,
  "pumpId": 1,
  "pumpName": "1号泵组",
  "channelId": 1,
  "channelName": "轴承温度",
  "alarmType": "warning",
  "alarmValue": 62.5,
  "thresholdValue": 60,
  "message": "轴承温度超过警告阈值",
  "alarmTime": "2023-08-15 14:32:45"
}
``` 