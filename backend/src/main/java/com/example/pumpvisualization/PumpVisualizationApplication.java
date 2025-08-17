package com.example.pumpvisualization;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * 泵组可视化监控系统启动类
 */
@SpringBootApplication
@EnableScheduling
@MapperScan("com.example.pumpvisualization.mapper")
public class PumpVisualizationApplication {

    public static void main(String[] args) {
        SpringApplication.run(PumpVisualizationApplication.class, args);
    }
} 