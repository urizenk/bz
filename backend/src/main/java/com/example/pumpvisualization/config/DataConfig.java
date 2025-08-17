package com.example.pumpvisualization.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 数据配置类
 * 用于配置数据采集、缓存、告警等参数
 */
@Data
@Component
@ConfigurationProperties(prefix = "pump.data")
public class DataConfig {

    /**
     * 数据采集间隔(毫秒)
     */
    private int collectInterval = 1000;

    /**
     * 数据缓冲池大小(条)
     */
    private int bufferSize = 1000;

    /**
     * 数据保留天数
     */
    private int retentionDays = 90;

    /**
     * 数据聚合间隔(秒)
     */
    private int aggregationInterval = 60;

    /**
     * 自动扩容阈值(%)
     */
    private int autoExpandThreshold = 80;

    /**
     * 告警配置
     */
    private AlarmConfig alarm = new AlarmConfig();

    @Data
    public static class AlarmConfig {
        /**
         * 是否启用告警
         */
        private boolean enabled = true;

        /**
         * 告警触发后回溯数据量(条)
         */
        private int lookbackCount = 50;

        /**
         * 告警阈值配置
         */
        private ThresholdConfig thresholds = new ThresholdConfig();
    }

    @Data
    public static class ThresholdConfig {
        /**
         * 振动高报阈值
         */
        private double vibrationHigh = 5.0;

        /**
         * 振动预警阈值
         */
        private double vibrationWarning = 3.0;

        /**
         * 温度高报阈值
         */
        private double temperatureHigh = 80.0;

        /**
         * 温度预警阈值
         */
        private double temperatureWarning = 70.0;

        /**
         * 压力高报阈值
         */
        private double pressureHigh = 1.5;

        /**
         * 压力预警阈值
         */
        private double pressureWarning = 1.2;
    }
}
