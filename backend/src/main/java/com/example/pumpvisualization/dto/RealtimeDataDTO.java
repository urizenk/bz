package com.example.pumpvisualization.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 实时数据传输对象
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RealtimeDataDTO {

    /**
     * 泵组ID
     */
    private String pumpId;

    /**
     * 数据时间戳
     */
    private LocalDateTime timestamp;

    /**
     * 功率数据
     */
    private PowerData power;

    /**
     * 转速数据
     */
    private SpeedData speed;

    /**
     * 振动数据
     */
    private List<VibrationData> vibrations;

    /**
     * 温度数据
     */
    private TemperatureData temperature;

    /**
     * 压力数据
     */
    private List<PressureData> pressures;

    /**
     * 轴心轨迹数据
     */
    private List<OrbitData> orbits;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PowerData {
        private Double value;
        private String unit;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SpeedData {
        private Double value;
        private String unit;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VibrationData {
        private String pointId;
        private String pointName;
        private Double xValue;
        private Double yValue;
        private String unit;
        private String status;
        private List<Double> waveform;
        private List<SpectrumPoint> spectrum;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TemperatureData {
        private Double value;
        private String unit;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PressureData {
        private String pointId;
        private String pointName;
        private Double value;
        private String unit;
        private String status;
        private List<Double> waveform;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrbitData {
        private String pointId;
        private String pointName;
        private List<OrbitPoint> points;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrbitPoint {
        private Double x;
        private Double y;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SpectrumPoint {
        private Double frequency;
        private Double amplitude;
    }
}
