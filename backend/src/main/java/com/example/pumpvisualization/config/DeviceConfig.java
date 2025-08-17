package com.example.pumpvisualization.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 设备配置类
 * 用于配置设备连接参数
 */
@Data
@Component
@ConfigurationProperties(prefix = "pump.device")
public class DeviceConfig {

    /**
     * 连接类型: modbus, tcp
     */
    private String type = "modbus";

    /**
     * Modbus配置
     */
    private ModbusConfig modbus = new ModbusConfig();

    /**
     * TCP配置
     */
    private TcpConfig tcp = new TcpConfig();

    @Data
    public static class ModbusConfig {
        /**
         * 主机地址
         */
        private String host = "192.168.1.100";

        /**
         * 端口号
         */
        private int port = 502;

        /**
         * 超时时间(毫秒)
         */
        private int timeout = 5000;

        /**
         * 重试次数
         */
        private int retryCount = 3;

        /**
         * 重试间隔(毫秒)
         */
        private int retryInterval = 1000;

        /**
         * 单元ID
         */
        private int unitId = 1;
    }

    @Data
    public static class TcpConfig {
        /**
         * 主机地址
         */
        private String host = "192.168.1.100";

        /**
         * 端口号
         */
        private int port = 8888;

        /**
         * 超时时间(毫秒)
         */
        private int timeout = 5000;

        /**
         * 重试次数
         */
        private int retryCount = 3;

        /**
         * 重试间隔(毫秒)
         */
        private int retryInterval = 1000;

        /**
         * 心跳间隔(毫秒)
         */
        private int heartbeatInterval = 30000;
    }
}
