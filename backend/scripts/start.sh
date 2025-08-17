#!/bin/bash

# 泵组可视化监控系统启动脚本
# 作者: 系统管理员
# 版本: 1.0

# 设置环境变量
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk
export PATH=$JAVA_HOME/bin:$PATH

# 应用配置
APP_NAME="pump-visualization"
APP_VERSION="0.0.1-SNAPSHOT"
JAR_FILE="$APP_NAME-$APP_VERSION.jar"
PID_FILE="/var/run/$APP_NAME.pid"
LOG_DIR="/var/log/$APP_NAME"
LOG_FILE="$LOG_DIR/application.log"

# JVM参数
JVM_OPTS="-Xms512m -Xmx2g -XX:+UseG1GC -XX:+UseStringDeduplication"
JVM_OPTS="$JVM_OPTS -XX:+PrintGCDetails -XX:+PrintGCTimeStamps"
JVM_OPTS="$JVM_OPTS -Xloggc:$LOG_DIR/gc.log"
JVM_OPTS="$JVM_OPTS -XX:+HeapDumpOnOutOfMemoryError"
JVM_OPTS="$JVM_OPTS -XX:HeapDumpPath=$LOG_DIR/"

# Spring Boot配置
SPRING_OPTS="--spring.profiles.active=prod"
SPRING_OPTS="$SPRING_OPTS --logging.file.name=$LOG_FILE"
SPRING_OPTS="$SPRING_OPTS --server.port=8080"

# 创建必要的目录
mkdir -p $LOG_DIR
mkdir -p /var/run

# 检查Java环境
if [ ! -x "$JAVA_HOME/bin/java" ]; then
    echo "错误: 找不到Java环境，请检查JAVA_HOME设置"
    exit 1
fi

# 检查JAR文件
if [ ! -f "$JAR_FILE" ]; then
    echo "错误: 找不到应用JAR文件: $JAR_FILE"
    exit 1
fi

# 函数定义
start() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat $PID_FILE)
        if ps -p $PID > /dev/null 2>&1; then
            echo "$APP_NAME 已经在运行中 (PID: $PID)"
            return 1
        else
            rm -f $PID_FILE
        fi
    fi
    
    echo "启动 $APP_NAME..."
    nohup java $JVM_OPTS -jar $JAR_FILE $SPRING_OPTS > $LOG_FILE 2>&1 &
    PID=$!
    echo $PID > $PID_FILE
    
    # 等待应用启动
    sleep 5
    if ps -p $PID > /dev/null 2>&1; then
        echo "$APP_NAME 启动成功 (PID: $PID)"
        echo "日志文件: $LOG_FILE"
        return 0
    else
        echo "$APP_NAME 启动失败"
        rm -f $PID_FILE
        return 1
    fi
}

stop() {
    if [ ! -f "$PID_FILE" ]; then
        echo "$APP_NAME 未运行"
        return 1
    fi
    
    PID=$(cat $PID_FILE)
    if ! ps -p $PID > /dev/null 2>&1; then
        echo "$APP_NAME 未运行"
        rm -f $PID_FILE
        return 1
    fi
    
    echo "停止 $APP_NAME (PID: $PID)..."
    kill $PID
    
    # 等待进程结束
    for i in {1..30}; do
        if ! ps -p $PID > /dev/null 2>&1; then
            echo "$APP_NAME 已停止"
            rm -f $PID_FILE
            return 0
        fi
        sleep 1
    done
    
    # 强制杀死进程
    echo "强制停止 $APP_NAME..."
    kill -9 $PID
    rm -f $PID_FILE
    echo "$APP_NAME 已强制停止"
    return 0
}

status() {
    if [ ! -f "$PID_FILE" ]; then
        echo "$APP_NAME 未运行"
        return 1
    fi
    
    PID=$(cat $PID_FILE)
    if ps -p $PID > /dev/null 2>&1; then
        echo "$APP_NAME 正在运行 (PID: $PID)"
        return 0
    else
        echo "$APP_NAME 未运行"
        rm -f $PID_FILE
        return 1
    fi
}

restart() {
    stop
    sleep 2
    start
}

logs() {
    if [ -f "$LOG_FILE" ]; then
        tail -f $LOG_FILE
    else
        echo "日志文件不存在: $LOG_FILE"
    fi
}

health() {
    if status > /dev/null; then
        # 检查健康端点
        curl -s http://localhost:8080/api/actuator/health > /dev/null
        if [ $? -eq 0 ]; then
            echo "$APP_NAME 健康状态: 正常"
        else
            echo "$APP_NAME 健康状态: 异常"
        fi
    else
        echo "$APP_NAME 未运行"
    fi
}

# 主程序
case "$1" in
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    status)
        status
        ;;
    logs)
        logs
        ;;
    health)
        health
        ;;
    *)
        echo "用法: $0 {start|stop|restart|status|logs|health}"
        echo ""
        echo "命令说明:"
        echo "  start   - 启动应用"
        echo "  stop    - 停止应用"
        echo "  restart - 重启应用"
        echo "  status  - 查看运行状态"
        echo "  logs    - 查看实时日志"
        echo "  health  - 检查健康状态"
        exit 1
        ;;
esac

exit $?
