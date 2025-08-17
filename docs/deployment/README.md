# 泵组可视化监控系统部署指南

## 系统要求

### 硬件要求
- CPU: 4核心以上
- 内存: 8GB以上
- 存储: 100GB以上可用空间
- 网络: 千兆以太网

### 软件要求
- 操作系统: CentOS 7/8, Ubuntu 18.04/20.04, RHEL 7/8
- Java: OpenJDK 17或Oracle JDK 17
- MySQL: 8.0+
- Redis: 6.0+
- InfluxDB: 2.0+
- Nginx: 1.18+（可选，用于反向代理）

## 安装步骤

### 1. 环境准备

#### 1.1 安装Java 17
```bash
# CentOS/RHEL
sudo yum install java-17-openjdk java-17-openjdk-devel

# Ubuntu
sudo apt update
sudo apt install openjdk-17-jdk

# 验证安装
java -version
```

#### 1.2 安装MySQL 8.0
```bash
# CentOS/RHEL
sudo yum install mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld

# Ubuntu
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql

# 安全配置
sudo mysql_secure_installation
```

#### 1.3 安装Redis
```bash
# CentOS/RHEL
sudo yum install redis
sudo systemctl start redis
sudo systemctl enable redis

# Ubuntu
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### 1.4 安装InfluxDB 2.0
```bash
# 下载并安装InfluxDB
wget https://dl.influxdata.com/influxdb/releases/influxdb2-2.7.1-linux-amd64.tar.gz
tar xvfz influxdb2-2.7.1-linux-amd64.tar.gz
sudo cp influxdb2-2.7.1-linux-amd64/influxd /usr/local/bin/

# 创建服务文件
sudo tee /etc/systemd/system/influxdb.service > /dev/null <<EOF
[Unit]
Description=InfluxDB is an open-source, distributed, time series database
Documentation=https://docs.influxdata.com/influxdb/
After=network-online.target

[Service]
User=influxdb
Group=influxdb
ExecStart=/usr/local/bin/influxd
KillMode=control-group
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

# 创建用户和目录
sudo useradd --system --home-dir /var/lib/influxdb --shell /bin/false influxdb
sudo mkdir -p /var/lib/influxdb
sudo chown influxdb:influxdb /var/lib/influxdb

# 启动服务
sudo systemctl daemon-reload
sudo systemctl start influxdb
sudo systemctl enable influxdb
```

### 2. 数据库配置

#### 2.1 MySQL配置
```sql
-- 创建数据库
CREATE DATABASE pump_visualization CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'pump_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON pump_visualization.* TO 'pump_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 2.2 InfluxDB配置
```bash
# 初始化InfluxDB
influx setup \
  --username admin \
  --password your_password \
  --org pump-monitoring \
  --bucket pump-data \
  --retention 90d \
  --force

# 创建API Token
influx auth create \
  --org pump-monitoring \
  --all-access \
  --description "Pump Visualization Token"
```

### 3. 应用部署

#### 3.1 构建应用
```bash
# 进入后端目录
cd backend

# 构建应用
mvn clean package -DskipTests

# 构建前端
cd ../frontend
npm install
npm run build
```

#### 3.2 部署后端
```bash
# 创建应用目录
sudo mkdir -p /opt/pump-visualization
sudo mkdir -p /var/log/pump-visualization
sudo mkdir -p /var/run

# 复制文件
sudo cp backend/target/pump-visualization-0.0.1-SNAPSHOT.jar /opt/pump-visualization/
sudo cp backend/scripts/start.sh /opt/pump-visualization/
sudo chmod +x /opt/pump-visualization/start.sh

# 创建配置文件
sudo tee /opt/pump-visualization/application-prod.yml > /dev/null <<EOF
server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/pump_visualization
    username: pump_user
    password: your_password
  redis:
    host: localhost
    port: 6379

influxdb:
  url: http://localhost:8086
  token: your_influxdb_token
  org: pump-monitoring
  bucket: pump-data

pump:
  device:
    type: modbus
    modbus:
      host: 192.168.1.100
      port: 502

logging:
  level:
    com.example.pumpvisualization: INFO
  file:
    name: /var/log/pump-visualization/application.log
EOF
```

#### 3.3 创建系统服务
```bash
sudo tee /etc/systemd/system/pump-visualization.service > /dev/null <<EOF
[Unit]
Description=Pump Visualization Monitoring System
After=network.target mysql.service redis.service influxdb.service

[Service]
Type=forking
User=pump
Group=pump
WorkingDirectory=/opt/pump-visualization
ExecStart=/opt/pump-visualization/start.sh start
ExecStop=/opt/pump-visualization/start.sh stop
ExecReload=/opt/pump-visualization/start.sh restart
PIDFile=/var/run/pump-visualization.pid
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# 创建用户
sudo useradd --system --home-dir /opt/pump-visualization --shell /bin/false pump
sudo chown -R pump:pump /opt/pump-visualization
sudo chown -R pump:pump /var/log/pump-visualization

# 启动服务
sudo systemctl daemon-reload
sudo systemctl start pump-visualization
sudo systemctl enable pump-visualization
```

#### 3.4 部署前端（使用Nginx）
```bash
# 安装Nginx
sudo yum install nginx  # CentOS/RHEL
# 或
sudo apt install nginx  # Ubuntu

# 复制前端文件
sudo mkdir -p /var/www/pump-visualization
sudo cp -r frontend/dist/* /var/www/pump-visualization/

# 配置Nginx
sudo tee /etc/nginx/conf.d/pump-visualization.conf > /dev/null <<EOF
server {
    listen 80;
    server_name your_domain.com;
    root /var/www/pump-visualization;
    index index.html;

    # 前端路由
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # API代理
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # WebSocket代理
    location /ws/ {
        proxy_pass http://localhost:8080/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 启动Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 4. 防火墙配置
```bash
# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload

# Ubuntu (ufw)
sudo ufw allow 80/tcp
sudo ufw allow 8080/tcp
sudo ufw enable
```

### 5. 监控配置

#### 5.1 安装Prometheus（可选）
```bash
# 下载Prometheus
wget https://github.com/prometheus/prometheus/releases/download/v2.40.0/prometheus-2.40.0.linux-amd64.tar.gz
tar xvfz prometheus-2.40.0.linux-amd64.tar.gz
sudo mv prometheus-2.40.0.linux-amd64 /opt/prometheus

# 创建配置文件
sudo tee /opt/prometheus/prometheus.yml > /dev/null <<EOF
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'pump-visualization'
    static_configs:
      - targets: ['localhost:8080']
    metrics_path: '/api/actuator/prometheus'
EOF

# 创建服务
sudo tee /etc/systemd/system/prometheus.service > /dev/null <<EOF
[Unit]
Description=Prometheus
After=network.target

[Service]
User=prometheus
Group=prometheus
Type=simple
ExecStart=/opt/prometheus/prometheus --config.file=/opt/prometheus/prometheus.yml --storage.tsdb.path=/opt/prometheus/data
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

sudo useradd --system --home-dir /opt/prometheus --shell /bin/false prometheus
sudo chown -R prometheus:prometheus /opt/prometheus
sudo systemctl daemon-reload
sudo systemctl start prometheus
sudo systemctl enable prometheus
```

## 运维脚本

### 备份脚本
```bash
#!/bin/bash
# /opt/pump-visualization/scripts/backup.sh

BACKUP_DIR="/backup/pump-visualization"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份MySQL数据库
mysqldump -u pump_user -p pump_visualization > $BACKUP_DIR/mysql_$DATE.sql

# 备份InfluxDB数据
influx backup $BACKUP_DIR/influxdb_$DATE

# 备份配置文件
tar -czf $BACKUP_DIR/config_$DATE.tar.gz /opt/pump-visualization/*.yml

# 清理7天前的备份
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -type d -name "influxdb_*" -mtime +7 -exec rm -rf {} +

echo "备份完成: $DATE"
```

### 日志轮转配置
```bash
# /etc/logrotate.d/pump-visualization
/var/log/pump-visualization/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 pump pump
    postrotate
        systemctl reload pump-visualization
    endscript
}
```

## 故障排除

### 常见问题

1. **应用启动失败**
   - 检查Java版本: `java -version`
   - 检查端口占用: `netstat -tlnp | grep 8080`
   - 查看日志: `tail -f /var/log/pump-visualization/application.log`

2. **数据库连接失败**
   - 检查MySQL服务: `systemctl status mysql`
   - 验证连接: `mysql -u pump_user -p pump_visualization`
   - 检查防火墙设置

3. **InfluxDB连接失败**
   - 检查InfluxDB服务: `systemctl status influxdb`
   - 验证Token: `influx auth list`
   - 检查网络连接: `curl http://localhost:8086/health`

4. **设备连接失败**
   - 检查网络连通性: `ping 192.168.1.100`
   - 验证端口开放: `telnet 192.168.1.100 502`
   - 查看设备通信日志

### 性能优化

1. **JVM调优**
   - 根据内存大小调整堆内存
   - 使用G1垃圾收集器
   - 启用JVM监控

2. **数据库优化**
   - 创建适当的索引
   - 定期清理过期数据
   - 配置连接池参数

3. **缓存优化**
   - 调整Redis内存配置
   - 设置合适的过期时间
   - 监控缓存命中率

## 联系支持

如有问题，请联系技术支持团队：
- 邮箱: support@example.com
- 电话: 400-xxx-xxxx
- 文档: https://docs.example.com
