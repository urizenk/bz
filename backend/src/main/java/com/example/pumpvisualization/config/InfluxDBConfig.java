package com.example.pumpvisualization.config;

import com.influxdb.client.InfluxDBClient;
import com.influxdb.client.InfluxDBClientFactory;
import com.influxdb.client.WriteApiBlocking;
import com.influxdb.client.QueryApi;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PreDestroy;

/**
 * InfluxDB配置类
 * 用于配置时序数据库连接和相关Bean
 */
@Slf4j
@Configuration
public class InfluxDBConfig {

    @Value("${influxdb.url}")
    private String url;

    @Value("${influxdb.token}")
    private String token;

    @Value("${influxdb.org}")
    private String org;

    @Value("${influxdb.bucket}")
    private String bucket;

    @Value("${influxdb.timeout:10s}")
    private String timeout;

    private InfluxDBClient influxDBClient;

    /**
     * 创建InfluxDB客户端
     */
    @Bean
    public InfluxDBClient influxDBClient() {
        try {
            influxDBClient = InfluxDBClientFactory.create(url, token.toCharArray(), org, bucket);
            log.info("InfluxDB客户端初始化成功: url={}, org={}, bucket={}", url, org, bucket);
            return influxDBClient;
        } catch (Exception e) {
            log.error("InfluxDB客户端初始化失败", e);
            throw new RuntimeException("InfluxDB连接失败", e);
        }
    }

    /**
     * 创建写入API
     */
    @Bean
    public WriteApiBlocking writeApiBlocking(InfluxDBClient influxDBClient) {
        return influxDBClient.getWriteApiBlocking();
    }

    /**
     * 创建查询API
     */
    @Bean
    public QueryApi queryApi(InfluxDBClient influxDBClient) {
        return influxDBClient.getQueryApi();
    }

    /**
     * 获取组织名
     */
    public String getOrg() {
        return org;
    }

    /**
     * 获取存储桶名
     */
    public String getBucket() {
        return bucket;
    }

    /**
     * 应用关闭时清理资源
     */
    @PreDestroy
    public void cleanup() {
        if (influxDBClient != null) {
            influxDBClient.close();
            log.info("InfluxDB客户端已关闭");
        }
    }
}
