# 泵组可视化网站

## 项目概述
本项目是一个泵组实时监控与数据可视化系统，用于展示泵组运行状态、各信道数据波形、频谱分析及告警信息。系统通过实时数据采集，为设备运维人员提供直观的设备状态监控界面。

## 功能特点
- 实时数据监控：展示泵组运行状态和关键参数
- 波形与频谱分析：支持信道波形、频谱实时显示
- 轴心轨迹监测：直观展示轴心运动轨迹
- 历史数据查询：支持历史数据回溯与分析
- 告警管理：异常数据实时告警与通知
- 系统配置：支持灵活的系统参数配置

## 技术栈
### 前端
- React 18
- TypeScript
- Ant Design 5.x
- ECharts 5.x (数据可视化)
- WebSocket/SSE (实时数据传输)

### 后端
- Spring Boot 3.x
- MySQL 8.0
- Redis (数据缓存)
- WebSocket/SSE (实时数据推送)
- MyBatis Plus (ORM框架)

## 项目结构
```
bz-full/
├── frontend/          # 前端代码
│   ├── public/        # 静态资源
│   └── src/           # 源代码
│       ├── assets/    # 图片等资源
│       ├── components/# 组件
│       ├── pages/     # 页面
│       ├── services/  # API服务
│       └── utils/     # 工具函数
├── backend/           # 后端代码
│   ├── src/           # 源代码
│   │   ├── main/      # 主代码
│   │   │   ├── java/  # Java代码
│   │   │   └── resources/ # 配置文件
│   │   └── test/      # 测试代码
│   └── pom.xml        # Maven配置
└── docs/              # 项目文档
    ├── api/           # API文档
    ├── database/      # 数据库设计
    └── deployment/    # 部署文档
```

## 开发与部署
详细的开发和部署指南请参考 `docs/deployment/` 目录下的文档。 