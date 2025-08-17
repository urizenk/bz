package com.example.pumpvisualization.service;

import com.example.pumpvisualization.config.InfluxDBConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.influxdb.client.QueryApi;
import com.influxdb.client.WriteApiBlocking;
import com.influxdb.client.domain.WritePrecision;
import com.influxdb.client.write.Point;
import com.influxdb.query.FluxRecord;
import com.influxdb.query.FluxTable;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 时序数据库服务
 * 用于存储和查询时序数据
 */
@Slf4j
@Service
public class TimeSeriesDataService {

    @Autowired
    private WriteApiBlocking writeApi;

    @Autowired
    private QueryApi queryApi;

    @Autowired
    private InfluxDBConfig influxDBConfig;

    /**
     * 写入实时数据到时序数据库
     * @param data 实时数据
     */
    public void writeRealtimeData(RealtimeDataDTO data) {
        try {
            List<Point> points = new ArrayList<>();
            Instant timestamp = data.getTimestamp().toInstant(ZoneOffset.UTC);

            // 写入功率数据
            if (data.getPower() != null) {
                Point powerPoint = Point.measurement("power")
                        .addTag("pump_id", data.getPumpId())
                        .addTag("unit", data.getPower().getUnit())
                        .addTag("status", data.getPower().getStatus())
                        .addField("value", data.getPower().getValue())
                        .time(timestamp, WritePrecision.NS);
                points.add(powerPoint);
            }

            // 写入转速数据
            if (data.getSpeed() != null) {
                Point speedPoint = Point.measurement("speed")
                        .addTag("pump_id", data.getPumpId())
                        .addTag("unit", data.getSpeed().getUnit())
                        .addTag("status", data.getSpeed().getStatus())
                        .addField("value", data.getSpeed().getValue())
                        .time(timestamp, WritePrecision.NS);
                points.add(speedPoint);
            }

            // 写入振动数据
            if (data.getVibrations() != null) {
                for (RealtimeDataDTO.VibrationData vibration : data.getVibrations()) {
                    Point vibrationPoint = Point.measurement("vibration")
                            .addTag("pump_id", data.getPumpId())
                            .addTag("point_id", vibration.getPointId())
                            .addTag("point_name", vibration.getPointName())
                            .addTag("unit", vibration.getUnit())
                            .addTag("status", vibration.getStatus())
                            .addField("x_value", vibration.getXValue())
                            .addField("y_value", vibration.getYValue())
                            .time(timestamp, WritePrecision.NS);
                    points.add(vibrationPoint);

                    // 写入波形数据
                    if (vibration.getWaveform() != null) {
                        for (int i = 0; i < vibration.getWaveform().size(); i++) {
                            Point waveformPoint = Point.measurement("waveform")
                                    .addTag("pump_id", data.getPumpId())
                                    .addTag("point_id", vibration.getPointId())
                                    .addField("index", i)
                                    .addField("value", vibration.getWaveform().get(i))
                                    .time(timestamp, WritePrecision.NS);
                            points.add(waveformPoint);
                        }
                    }

                    // 写入频谱数据
                    if (vibration.getSpectrum() != null) {
                        for (RealtimeDataDTO.SpectrumPoint spectrum : vibration.getSpectrum()) {
                            Point spectrumPoint = Point.measurement("spectrum")
                                    .addTag("pump_id", data.getPumpId())
                                    .addTag("point_id", vibration.getPointId())
                                    .addField("frequency", spectrum.getFrequency())
                                    .addField("amplitude", spectrum.getAmplitude())
                                    .time(timestamp, WritePrecision.NS);
                            points.add(spectrumPoint);
                        }
                    }
                }
            }

            // 写入温度数据
            if (data.getTemperature() != null) {
                Point temperaturePoint = Point.measurement("temperature")
                        .addTag("pump_id", data.getPumpId())
                        .addTag("unit", data.getTemperature().getUnit())
                        .addTag("status", data.getTemperature().getStatus())
                        .addField("value", data.getTemperature().getValue())
                        .time(timestamp, WritePrecision.NS);
                points.add(temperaturePoint);
            }

            // 写入压力数据
            if (data.getPressures() != null) {
                for (RealtimeDataDTO.PressureData pressure : data.getPressures()) {
                    Point pressurePoint = Point.measurement("pressure")
                            .addTag("pump_id", data.getPumpId())
                            .addTag("point_id", pressure.getPointId())
                            .addTag("point_name", pressure.getPointName())
                            .addTag("unit", pressure.getUnit())
                            .addTag("status", pressure.getStatus())
                            .addField("value", pressure.getValue())
                            .time(timestamp, WritePrecision.NS);
                    points.add(pressurePoint);
                }
            }

            // 写入轴心轨迹数据
            if (data.getOrbits() != null) {
                for (RealtimeDataDTO.OrbitData orbit : data.getOrbits()) {
                    if (orbit.getPoints() != null) {
                        for (int i = 0; i < orbit.getPoints().size(); i++) {
                            RealtimeDataDTO.OrbitPoint point = orbit.getPoints().get(i);
                            Point orbitPoint = Point.measurement("orbit")
                                    .addTag("pump_id", data.getPumpId())
                                    .addTag("point_id", orbit.getPointId())
                                    .addTag("point_name", orbit.getPointName())
                                    .addField("index", i)
                                    .addField("x", point.getX())
                                    .addField("y", point.getY())
                                    .time(timestamp, WritePrecision.NS);
                            points.add(orbitPoint);
                        }
                    }
                }
            }

            // 批量写入数据
            writeApi.writePoints(influxDBConfig.getBucket(), influxDBConfig.getOrg(), points);
            
            log.debug("成功写入{}个数据点到时序数据库", points.size());

        } catch (Exception e) {
            log.error("写入时序数据库失败", e);
            throw new RuntimeException("写入时序数据库失败", e);
        }
    }

    /**
     * 查询历史数据
     * @param measurement 测量名称
     * @param pumpId 泵组ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 查询结果
     */
    public List<Map<String, Object>> queryHistoryData(String measurement, String pumpId, 
                                                     LocalDateTime startTime, LocalDateTime endTime) {
        try {
            String flux = String.format(
                "from(bucket: \"%s\") " +
                "|> range(start: %s, stop: %s) " +
                "|> filter(fn: (r) => r._measurement == \"%s\") " +
                "|> filter(fn: (r) => r.pump_id == \"%s\")",
                influxDBConfig.getBucket(),
                startTime.toInstant(ZoneOffset.UTC),
                endTime.toInstant(ZoneOffset.UTC),
                measurement,
                pumpId
            );

            List<FluxTable> tables = queryApi.query(flux, influxDBConfig.getOrg());
            List<Map<String, Object>> results = new ArrayList<>();

            for (FluxTable table : tables) {
                for (FluxRecord record : table.getRecords()) {
                    Map<String, Object> data = new HashMap<>();
                    data.put("time", record.getTime());
                    data.put("measurement", record.getMeasurement());
                    data.put("field", record.getField());
                    data.put("value", record.getValue());
                    
                    // 添加所有标签
                    record.getValues().forEach((key, value) -> {
                        if (key.startsWith("_") && !key.equals("_time") && !key.equals("_value") 
                            && !key.equals("_field") && !key.equals("_measurement")) {
                            return; // 跳过系统字段
                        }
                        if (!key.startsWith("_")) {
                            data.put(key, value);
                        }
                    });
                    
                    results.add(data);
                }
            }

            log.debug("查询历史数据完成: measurement={}, 结果数量={}", measurement, results.size());
            return results;

        } catch (Exception e) {
            log.error("查询历史数据失败", e);
            throw new RuntimeException("查询历史数据失败", e);
        }
    }

    /**
     * 查询聚合数据
     * @param measurement 测量名称
     * @param pumpId 泵组ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param window 聚合窗口
     * @param aggregateFunction 聚合函数 (mean, max, min, sum等)
     * @return 聚合结果
     */
    public List<Map<String, Object>> queryAggregatedData(String measurement, String pumpId,
                                                        LocalDateTime startTime, LocalDateTime endTime,
                                                        String window, String aggregateFunction) {
        try {
            String flux = String.format(
                "from(bucket: \"%s\") " +
                "|> range(start: %s, stop: %s) " +
                "|> filter(fn: (r) => r._measurement == \"%s\") " +
                "|> filter(fn: (r) => r.pump_id == \"%s\") " +
                "|> aggregateWindow(every: %s, fn: %s, createEmpty: false)",
                influxDBConfig.getBucket(),
                startTime.toInstant(ZoneOffset.UTC),
                endTime.toInstant(ZoneOffset.UTC),
                measurement,
                pumpId,
                window,
                aggregateFunction
            );

            List<FluxTable> tables = queryApi.query(flux, influxDBConfig.getOrg());
            List<Map<String, Object>> results = new ArrayList<>();

            for (FluxTable table : tables) {
                for (FluxRecord record : table.getRecords()) {
                    Map<String, Object> data = new HashMap<>();
                    data.put("time", record.getTime());
                    data.put("value", record.getValue());
                    data.put("field", record.getField());
                    results.add(data);
                }
            }

            log.debug("查询聚合数据完成: measurement={}, window={}, 结果数量={}", 
                     measurement, window, results.size());
            return results;

        } catch (Exception e) {
            log.error("查询聚合数据失败", e);
            throw new RuntimeException("查询聚合数据失败", e);
        }
    }

    /**
     * 删除过期数据
     * @param retentionDays 保留天数
     */
    public void deleteExpiredData(int retentionDays) {
        try {
            LocalDateTime cutoffTime = LocalDateTime.now().minusDays(retentionDays);
            
            String flux = String.format(
                "from(bucket: \"%s\") " +
                "|> range(start: 1970-01-01T00:00:00Z, stop: %s) " +
                "|> drop()",
                influxDBConfig.getBucket(),
                cutoffTime.toInstant(ZoneOffset.UTC)
            );

            queryApi.query(flux, influxDBConfig.getOrg());
            
            log.info("删除过期数据完成: 保留天数={}, 截止时间={}", retentionDays, cutoffTime);

        } catch (Exception e) {
            log.error("删除过期数据失败", e);
            throw new RuntimeException("删除过期数据失败", e);
        }
    }
}
