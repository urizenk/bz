package com.example.pumpvisualization.service.impl;

import com.digitalpetri.modbus.master.ModbusTcpMaster;
import com.digitalpetri.modbus.master.ModbusTcpMasterConfig;
import com.digitalpetri.modbus.requests.ReadHoldingRegistersRequest;
import com.digitalpetri.modbus.responses.ReadHoldingRegistersResponse;
import com.example.pumpvisualization.config.DeviceConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.service.DeviceCommunicationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Modbus通信服务实现
 */
@Slf4j
@Service
@ConditionalOnProperty(name = "pump.device.type", havingValue = "modbus")
public class ModbusCommunicationService implements DeviceCommunicationService {

    @Autowired
    private DeviceConfig deviceConfig;

    private ModbusTcpMaster modbusMaster;
    private final AtomicBoolean connected = new AtomicBoolean(false);
    private final AtomicBoolean running = new AtomicBoolean(false);
    private ScheduledExecutorService scheduler;
    private DataCallback dataCallback;

    @PostConstruct
    public void init() {
        scheduler = Executors.newScheduledThreadPool(2);
        log.info("Modbus通信服务初始化完成");
    }

    @Override
    public boolean start() {
        if (running.get()) {
            log.warn("Modbus服务已经在运行中");
            return true;
        }

        try {
            DeviceConfig.ModbusConfig config = deviceConfig.getModbus();
            
            ModbusTcpMasterConfig masterConfig = new ModbusTcpMasterConfig.Builder(config.getHost())
                    .setPort(config.getPort())
                    .setTimeout(Duration.ofMillis(config.getTimeout()))
                    .build();

            modbusMaster = new ModbusTcpMaster(masterConfig);
            modbusMaster.connect().get(config.getTimeout(), TimeUnit.MILLISECONDS);
            
            connected.set(true);
            running.set(true);
            
            // 启动心跳检测
            startHeartbeat();
            
            log.info("Modbus连接成功: {}:{}", config.getHost(), config.getPort());
            
            if (dataCallback != null) {
                dataCallback.onConnectionChanged(true);
            }
            
            return true;
        } catch (Exception e) {
            log.error("Modbus连接失败", e);
            connected.set(false);
            
            if (dataCallback != null) {
                dataCallback.onError("Modbus连接失败: " + e.getMessage());
            }
            
            return false;
        }
    }

    @Override
    public void stop() {
        running.set(false);
        connected.set(false);
        
        if (modbusMaster != null) {
            try {
                modbusMaster.disconnect().get(5, TimeUnit.SECONDS);
                log.info("Modbus连接已断开");
            } catch (Exception e) {
                log.error("断开Modbus连接时发生错误", e);
            }
        }
        
        if (dataCallback != null) {
            dataCallback.onConnectionChanged(false);
        }
    }

    @Override
    public boolean isConnected() {
        return connected.get() && modbusMaster != null && modbusMaster.isConnected();
    }

    @Override
    public boolean sendHeartbeat() {
        if (!isConnected()) {
            return false;
        }

        try {
            // 读取一个寄存器作为心跳检测
            ReadHoldingRegistersRequest request = new ReadHoldingRegistersRequest(0, 1);
            CompletableFuture<ReadHoldingRegistersResponse> future = 
                modbusMaster.sendRequest(request, deviceConfig.getModbus().getUnitId());
            
            future.get(deviceConfig.getModbus().getTimeout(), TimeUnit.MILLISECONDS);
            return true;
        } catch (Exception e) {
            log.warn("心跳检测失败", e);
            connected.set(false);
            
            if (dataCallback != null) {
                dataCallback.onConnectionChanged(false);
            }
            
            return false;
        }
    }

    @Override
    public RealtimeDataDTO readRealtimeData(String pumpId) {
        if (!isConnected()) {
            log.warn("设备未连接，无法读取数据");
            return null;
        }

        try {
            // 读取保持寄存器数据 (地址0-50，共51个寄存器)
            ReadHoldingRegistersRequest request = new ReadHoldingRegistersRequest(0, 51);
            CompletableFuture<ReadHoldingRegistersResponse> future = 
                modbusMaster.sendRequest(request, deviceConfig.getModbus().getUnitId());
            
            ReadHoldingRegistersResponse response = 
                future.get(deviceConfig.getModbus().getTimeout(), TimeUnit.MILLISECONDS);
            
            // 解析数据并构建DTO
            return parseModbusData(pumpId, response);
            
        } catch (Exception e) {
            log.error("读取Modbus数据失败", e);
            
            if (dataCallback != null) {
                dataCallback.onError("读取数据失败: " + e.getMessage());
            }
            
            return null;
        }
    }

    @Override
    public boolean reconnect() {
        log.info("尝试重连Modbus设备...");
        stop();
        
        try {
            Thread.sleep(deviceConfig.getModbus().getRetryInterval());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        return start();
    }

    @Override
    public String getConnectionStatus() {
        if (isConnected()) {
            return String.format("已连接 - %s:%d", 
                deviceConfig.getModbus().getHost(), 
                deviceConfig.getModbus().getPort());
        } else {
            return "未连接";
        }
    }

    @Override
    public void setDataCallback(DataCallback callback) {
        this.dataCallback = callback;
    }

    /**
     * 启动心跳检测
     */
    private void startHeartbeat() {
        scheduler.scheduleWithFixedDelay(() -> {
            if (running.get() && !sendHeartbeat()) {
                log.warn("心跳检测失败，尝试重连...");
                
                for (int i = 0; i < deviceConfig.getModbus().getRetryCount(); i++) {
                    if (reconnect()) {
                        log.info("重连成功");
                        break;
                    }
                    
                    try {
                        Thread.sleep(deviceConfig.getModbus().getRetryInterval());
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }, 30, 30, TimeUnit.SECONDS);
    }

    /**
     * 解析Modbus数据
     */
    private RealtimeDataDTO parseModbusData(String pumpId, ReadHoldingRegistersResponse response) {
        // 这里需要根据实际的Modbus寄存器映射来解析数据
        // 以下是示例解析逻辑
        
        int[] registers = response.getRegisters();
        
        return RealtimeDataDTO.builder()
                .pumpId(pumpId)
                .timestamp(LocalDateTime.now())
                .power(RealtimeDataDTO.PowerData.builder()
                        .value(registers[0] / 100.0) // 假设功率在寄存器0，需要除以100
                        .unit("kW")
                        .status("正常")
                        .build())
                .speed(RealtimeDataDTO.SpeedData.builder()
                        .value(registers[1] / 10.0) // 假设转速在寄存器1，需要除以10
                        .unit("rpm")
                        .status("正常")
                        .build())
                .vibrations(parseVibrationData(registers))
                .temperature(RealtimeDataDTO.TemperatureData.builder()
                        .value(registers[10] / 10.0) // 假设温度在寄存器10
                        .unit("°C")
                        .status("正常")
                        .build())
                .pressures(parsePressureData(registers))
                .orbits(parseOrbitData(registers))
                .build();
    }

    /**
     * 解析振动数据
     */
    private List<RealtimeDataDTO.VibrationData> parseVibrationData(int[] registers) {
        List<RealtimeDataDTO.VibrationData> vibrations = new ArrayList<>();
        
        // 解析各个测点的振动数据
        vibrations.add(RealtimeDataDTO.VibrationData.builder()
                .pointId("motor_x")
                .pointName("电机X下支承点")
                .xValue(registers[2] / 1000.0)
                .yValue(registers[3] / 1000.0)
                .unit("mm/s")
                .status("正常")
                .waveform(generateMockWaveform())
                .spectrum(generateMockSpectrum())
                .build());
        
        // 添加更多测点...
        
        return vibrations;
    }

    /**
     * 解析压力数据
     */
    private List<RealtimeDataDTO.PressureData> parsePressureData(int[] registers) {
        List<RealtimeDataDTO.PressureData> pressures = new ArrayList<>();
        
        pressures.add(RealtimeDataDTO.PressureData.builder()
                .pointId("outlet_pressure")
                .pointName("泵出口压力脉动")
                .value(registers[20] / 1000.0)
                .unit("kPa")
                .status("正常")
                .waveform(generateMockWaveform())
                .build());
        
        return pressures;
    }

    /**
     * 解析轴心轨迹数据
     */
    private List<RealtimeDataDTO.OrbitData> parseOrbitData(int[] registers) {
        List<RealtimeDataDTO.OrbitData> orbits = new ArrayList<>();
        
        orbits.add(RealtimeDataDTO.OrbitData.builder()
                .pointId("lower_guide")
                .pointName("下导轴心轨迹")
                .points(generateMockOrbitPoints())
                .build());
        
        return orbits;
    }

    // 以下是生成模拟数据的方法，实际应用中应该从真实设备读取
    private List<Double> generateMockWaveform() {
        List<Double> waveform = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            waveform.add(Math.sin(i * 0.1) * 30 + Math.random() * 10);
        }
        return waveform;
    }

    private List<RealtimeDataDTO.SpectrumPoint> generateMockSpectrum() {
        List<RealtimeDataDTO.SpectrumPoint> spectrum = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            spectrum.add(RealtimeDataDTO.SpectrumPoint.builder()
                    .frequency(i * 20.0)
                    .amplitude(Math.random() * 50)
                    .build());
        }
        return spectrum;
    }

    private List<RealtimeDataDTO.OrbitPoint> generateMockOrbitPoints() {
        List<RealtimeDataDTO.OrbitPoint> points = new ArrayList<>();
        for (int i = 0; i < 100; i++) {
            double angle = i * 2 * Math.PI / 100;
            points.add(RealtimeDataDTO.OrbitPoint.builder()
                    .x(50 * Math.cos(angle) + Math.random() * 5)
                    .y(50 * Math.sin(angle) + Math.random() * 5)
                    .build());
        }
        return points;
    }

    @PreDestroy
    public void cleanup() {
        stop();
        if (scheduler != null) {
            scheduler.shutdown();
        }
        log.info("Modbus通信服务已清理");
    }
}
