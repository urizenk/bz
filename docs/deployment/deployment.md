# 泵组可视化网站部署文档

## 1. 系统环境要求

### 1.1 硬件要求

- CPU: 4核及以上
- 内存: 8GB及以上
- 硬盘: 100GB及以上
- 网络: 100Mbps及以上

### 1.2 软件要求

- 操作系统: CentOS 7.x / Ubuntu 20.04 LTS 及以上 / Windows Server 2016 及以上
- Java环境: JDK 17
- 数据库: MySQL 8.0
- 缓存: Redis 6.0及以上
- Web服务器: Nginx 1.18及以上
- Node.js: 16.x及以上 (前端构建需要)

## 2. 安装步骤

### 2.1 安装JDK 17

#### CentOS/Ubuntu:

```bash
# 下载JDK 17
wget https://download.oracle.com/java/17/latest/jdk-17_linux-x64_bin.tar.gz

# 解压到/opt目录
tar -zxvf jdk-17_linux-x64_bin.tar.gz -C /opt/

# 设置环境变量
echo 'export JAVA_HOME=/opt/jdk-17.0.x' >> /etc/profile
echo 'export PATH=$PATH:$JAVA_HOME/bin' >> /etc/profile
source /etc/profile

# 验证安装
java -version
```

#### Windows:

1. 下载JDK 17安装包: https://www.oracle.com/java/technologies/downloads/#java17
2. 运行安装程序，按照向导完成安装
3. 设置环境变量:
   - 新建系统变量`JAVA_HOME`，值为JDK安装目录
   - 编辑系统变量`Path`，添加`%JAVA_HOME%\bin`
4. 打开命令提示符，运行`java -version`验证安装

### 2.2 安装MySQL 8.0

#### CentOS:

```bash
# 安装MySQL源
rpm -Uvh https://repo.mysql.com/mysql80-community-release-el7-3.noarch.rpm

# 安装MySQL服务器
yum install -y mysql-community-server

# 启动MySQL服务
systemctl start mysqld
systemctl enable mysqld

# 获取临时密码
grep 'temporary password' /var/log/mysqld.log

# 安全配置
mysql_secure_installation
```

#### Ubuntu:

```bash
# 安装MySQL服务器
apt update
apt install -y mysql-server

# 启动MySQL服务
systemctl start mysql
systemctl enable mysql

# 安全配置
mysql_secure_installation
```

#### Windows:

1. 下载MySQL安装包: https://dev.mysql.com/downloads/installer/
2. 运行安装程序，按照向导完成安装
3. 在安装过程中设置root密码和其他配置

### 2.3 安装Redis

#### CentOS:

```bash
# 安装Redis
yum install -y epel-release
yum install -y redis

# 启动Redis服务
systemctl start redis
systemctl enable redis
```

#### Ubuntu:

```bash
# 安装Redis
apt update
apt install -y redis-server

# 启动Redis服务
systemctl start redis-server
systemctl enable redis-server
```

#### Windows:

1. 下载Redis for Windows: https://github.com/microsoftarchive/redis/releases
2. 解压到指定目录
3. 运行`redis-server.exe`启动Redis服务
4. 可以通过`redis-cli.exe`连接测试

### 2.4 安装Nginx

#### CentOS:

```bash
# 安装Nginx源
yum install -y epel-release

# 安装Nginx
yum install -y nginx

# 启动Nginx服务
systemctl start nginx
systemctl enable nginx
```

#### Ubuntu:

```bash
# 安装Nginx
apt update
apt install -y nginx

# 启动Nginx服务
systemctl start nginx
systemctl enable nginx
```

#### Windows:

1. 下载Nginx for Windows: http://nginx.org/en/download.html
2. 解压到指定目录
3. 运行`nginx.exe`启动Nginx服务
4. 访问`http://localhost`测试

### 2.5 安装Node.js

#### CentOS/Ubuntu:

```bash
# 使用NVM安装Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# 安装Node.js 16
nvm install 16

# 验证安装
node -v
npm -v
```

#### Windows:

1. 下载Node.js安装包: https://nodejs.org/en/download/
2. 运行安装程序，按照向导完成安装
3. 打开命令提示符，运行`node -v`和`npm -v`验证安装

## 3. 数据库初始化

### 3.1 创建数据库和用户

```sql
-- 登录MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE pump_visualization DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

-- 创建用户并授权
CREATE USER 'pumpuser'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON pump_visualization.* TO 'pumpuser'@'localhost';
FLUSH PRIVILEGES;

-- 退出MySQL
EXIT;
```

### 3.2 导入初始数据

```bash
# 导入数据库初始化脚本
mysql -u pumpuser -p pump_visualization < /path/to/schema.sql
```

## 4. 应用部署

### 4.1 前端部署

#### 构建前端项目

```bash
# 进入前端项目目录
cd /path/to/frontend

# 安装依赖
npm install

# 构建生产环境代码
npm run build
```

#### 配置Nginx

创建Nginx配置文件`/etc/nginx/conf.d/pump-visualization.conf`：

```nginx
server {
    listen 80;
    server_name your_domain.com;  # 替换为实际域名或IP

    root /path/to/frontend/dist;
    index index.html;

    # 前端资源缓存设置
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 7d;
        add_header Cache-Control "public, max-age=604800";
    }

    # API代理
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket代理
    location /api/ws/ {
        proxy_pass http://localhost:8080/api/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # 处理前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

重新加载Nginx配置：

```bash
nginx -t
systemctl reload nginx
```

### 4.2 后端部署

#### 配置应用属性

编辑`application.yml`文件，根据实际环境修改数据库、Redis等配置。

#### 打包应用

```bash
# 进入后端项目目录
cd /path/to/backend

# 使用Maven打包
./mvnw clean package -DskipTests
```

#### 创建服务脚本

创建系统服务文件`/etc/systemd/system/pump-visualization.service`：

```ini
[Unit]
Description=Pump Visualization Service
After=network.target mysql.service redis.service

[Service]
Type=simple
User=appuser
WorkingDirectory=/path/to/backend
ExecStart=/usr/bin/java -jar /path/to/backend/target/pump-visualization-0.0.1-SNAPSHOT.jar
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启动服务：

```bash
systemctl daemon-reload
systemctl start pump-visualization
systemctl enable pump-visualization
```

## 5. 系统维护

### 5.1 日志管理

#### 应用日志

应用日志默认位于`/path/to/backend/logs/`目录下。

配置日志轮转：

```bash
cat > /etc/logrotate.d/pump-visualization << EOF
/path/to/backend/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 0640 appuser appuser
}
EOF
```

#### Nginx日志

Nginx日志默认位于`/var/log/nginx/`目录下。

### 5.2 数据库备份

创建备份脚本`/opt/scripts/backup_db.sh`：

```bash
#!/bin/bash

# 设置变量
BACKUP_DIR="/opt/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="pump_visualization"
DB_USER="pumpuser"
DB_PASS="your_password"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 全量备份
if [ $(date +%H) -eq 0 ]; then
    # 每天0点执行全量备份
    mysqldump -u $DB_USER -p$DB_PASS --single-transaction --routines --triggers --events $DB_NAME > $BACKUP_DIR/$DB_NAME-full-$DATE.sql
    gzip $BACKUP_DIR/$DB_NAME-full-$DATE.sql
else
    # 其他时间执行增量备份
    mysqldump -u $DB_USER -p$DB_PASS --single-transaction --routines --triggers --events $DB_NAME --where="create_time >= NOW() - INTERVAL 1 HOUR" > $BACKUP_DIR/$DB_NAME-incr-$DATE.sql
    gzip $BACKUP_DIR/$DB_NAME-incr-$DATE.sql
fi

# 删除30天前的备份
find $BACKUP_DIR -name "*.sql.gz" -type f -mtime +30 -delete
```

添加执行权限并设置定时任务：

```bash
chmod +x /opt/scripts/backup_db.sh

# 添加到crontab
(crontab -l 2>/dev/null; echo "0 * * * * /opt/scripts/backup_db.sh") | crontab -
```

### 5.3 系统监控

#### 安装Prometheus和Grafana

```bash
# 安装Prometheus
wget https://github.com/prometheus/prometheus/releases/download/v2.37.0/prometheus-2.37.0.linux-amd64.tar.gz
tar -zxvf prometheus-2.37.0.linux-amd64.tar.gz -C /opt/
cd /opt/prometheus-2.37.0.linux-amd64/
./prometheus --config.file=prometheus.yml &

# 安装Grafana
wget https://dl.grafana.com/oss/release/grafana-9.0.2.linux-amd64.tar.gz
tar -zxvf grafana-9.0.2.linux-amd64.tar.gz -C /opt/
cd /opt/grafana-9.0.2/
./bin/grafana-server &
```

配置Spring Boot应用暴露监控端点：

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
```

## 6. 常见问题排查

### 6.1 应用无法启动

1. 检查日志文件，查找错误信息
2. 确认数据库连接配置是否正确
3. 确认Redis连接配置是否正确
4. 检查端口是否被占用: `netstat -tulpn | grep 8080`
5. 检查Java版本是否正确: `java -version`

### 6.2 前端无法访问

1. 检查Nginx配置是否正确: `nginx -t`
2. 检查Nginx是否正常运行: `systemctl status nginx`
3. 检查防火墙是否开放80端口: `firewall-cmd --list-all`
4. 检查前端构建是否成功，dist目录是否存在

### 6.3 数据库连接问题

1. 检查MySQL服务是否运行: `systemctl status mysql`
2. 检查数据库用户名密码是否正确
3. 检查数据库是否允许远程连接(如果适用)
4. 检查数据库表是否创建成功: `mysql -u pumpuser -p -e "SHOW TABLES FROM pump_visualization;"`

### 6.4 WebSocket连接问题

1. 检查Nginx WebSocket代理配置
2. 检查后端WebSocket服务是否正常运行
3. 检查浏览器控制台是否有WebSocket连接错误

## 7. 扩容方案

### 7.1 垂直扩容

1. 增加服务器CPU和内存
2. 优化JVM参数，增加堆内存
3. 优化数据库配置，增加缓冲池大小

### 7.2 水平扩容

1. 前端部署到多台服务器，使用负载均衡
2. 后端服务集群化，使用负载均衡
3. 数据库主从复制，读写分离
4. Redis集群化，提高缓存性能

## 8. 升级流程

### 8.1 前端升级

```bash
# 备份当前版本
cp -r /path/to/frontend/dist /path/to/frontend/dist.bak

# 构建新版本
cd /path/to/frontend
git pull
npm install
npm run build

# 如果升级失败，回滚
# cp -r /path/to/frontend/dist.bak /path/to/frontend/dist
```

### 8.2 后端升级

```bash
# 停止服务
systemctl stop pump-visualization

# 备份当前版本
cp /path/to/backend/target/pump-visualization-0.0.1-SNAPSHOT.jar /path/to/backend/target/pump-visualization-0.0.1-SNAPSHOT.jar.bak

# 构建新版本
cd /path/to/backend
git pull
./mvnw clean package -DskipTests

# 启动服务
systemctl start pump-visualization

# 如果升级失败，回滚
# systemctl stop pump-visualization
# cp /path/to/backend/target/pump-visualization-0.0.1-SNAPSHOT.jar.bak /path/to/backend/target/pump-visualization-0.0.1-SNAPSHOT.jar
# systemctl start pump-visualization
``` 