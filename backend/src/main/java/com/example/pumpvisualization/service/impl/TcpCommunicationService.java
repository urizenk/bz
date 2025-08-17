package com.example.pumpvisualization.service.impl;

import com.example.pumpvisualization.config.DeviceConfig;
import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.service.DeviceCommunicationService;
import io.netty.bootstrap.Bootstrap;
import io.netty.channel.*;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioSocketChannel;
import io.netty.handler.codec.string.StringDecoder;
import io.netty.handler.codec.string.StringEncoder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * TCP通信服务实现
 */
@Slf4j
@Service
@ConditionalOnProperty(name = "pump.device.type", havingValue = "tcp")
public class TcpCommunicationService implements DeviceCommunicationService {

    @Autowired
    private DeviceConfig deviceConfig;

    private EventLoopGroup workerGroup;
    private Channel channel;
    private final AtomicBoolean connected = new AtomicBoolean(false);
    private final AtomicBoolean running = new AtomicBoolean(false);
    private ScheduledExecutorService scheduler;
    private DataCallback dataCallback;

    @PostConstruct
    public void init() {
        scheduler = Executors.newScheduledThreadPool(2);
        log.info("TCP通信服务初始化完成");
    }

    @Override
    public boolean start() {
        if (running.get()) {
            log.warn("TCP服务已经在运行中");
            return true;
        }

        try {
            DeviceConfig.TcpConfig config = deviceConfig.getTcp();
            
            workerGroup = new NioEventLoopGroup();
            Bootstrap bootstrap = new Bootstrap();
            
            bootstrap.group(workerGroup)
                    .channel(NioSocketChannel.class)
                    .option(ChannelOption.SO_KEEPALIVE, true)
                    .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, config.getTimeout())
                    .handler(new ChannelInitializer<SocketChannel>() {
                        @Override
                        public void initChannel(SocketChannel ch) throws Exception {
                            ch.pipeline().addLast(new StringDecoder());
                            ch.pipeline().addLast(new StringEncoder());
                            ch.pipeline().addLast(new TcpClientHandler());
                        }
                    });

            ChannelFuture future = bootstrap.connect(config.getHost(), config.getPort()).sync();
            channel = future.channel();
            
            connected.set(true);
            running.set(true);
            
            // 启动心跳检测
            startHeartbeat();
            
            log.info("TCP连接成功: {}:{}", config.getHost(), config.getPort());
            
            if (dataCallback != null) {
                dataCallback.onConnectionChanged(true);
            }
            
            return true;
        } catch (Exception e) {
            log.error("TCP连接失败", e);
            connected.set(false);
            
            if (dataCallback != null) {
                dataCallback.onError("TCP连接失败: " + e.getMessage());
            }
            
            return false;
        }
    }

    @Override
    public void stop() {
        running.set(false);
        connected.set(false);
        
        if (channel != null && channel.isActive()) {
            channel.close();
        }
        
        if (workerGroup != null) {
            workerGroup.shutdownGracefully();
        }
        
        log.info("TCP连接已断开");
        
        if (dataCallback != null) {
            dataCallback.onConnectionChanged(false);
        }
    }

    @Override
    public boolean isConnected() {
        return connected.get() && channel != null && channel.isActive();
    }

    @Override
    public boolean sendHeartbeat() {
        if (!isConnected()) {
            return false;
        }

        try {
            // 发送心跳包
            String heartbeatMessage = "HEARTBEAT\n";
            channel.writeAndFlush(heartbeatMessage);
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
            // 发送数据请求命令
            String requestMessage = "GET_DATA:" + pumpId + "\n";
            channel.writeAndFlush(requestMessage);
            
            // 这里应该等待响应，简化实现直接返回模拟数据
            return generateMockData(pumpId);
            
        } catch (Exception e) {
            log.error("读取TCP数据失败", e);
            
            if (dataCallback != null) {
                dataCallback.onError("读取数据失败: " + e.getMessage());
            }
            
            return null;
        }
    }

    @Override
    public boolean reconnect() {
        log.info("尝试重连TCP设备...");
        stop();
        
        try {
            Thread.sleep(deviceConfig.getTcp().getRetryInterval());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        return start();
    }

    @Override
    public String getConnectionStatus() {
        if (isConnected()) {
            return String.format("已连接 - %s:%d", 
                deviceConfig.getTcp().getHost(), 
                deviceConfig.getTcp().getPort());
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
        int heartbeatInterval = deviceConfig.getTcp().getHeartbeatInterval();
        
        scheduler.scheduleWithFixedDelay(() -> {
            if (running.get() && !sendHeartbeat()) {
                log.warn("心跳检测失败，尝试重连...");
                
                for (int i = 0; i < deviceConfig.getTcp().getRetryCount(); i++) {
                    if (reconnect()) {
                        log.info("重连成功");
                        break;
                    }
                    
                    try {
                        Thread.sleep(deviceConfig.getTcp().getRetryInterval());
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }, heartbeatInterval, heartbeatInterval, TimeUnit.MILLISECONDS);
    }

    /**
     * 生成模拟数据
     */
    private RealtimeDataDTO generateMockData(String pumpId) {
        return RealtimeDataDTO.builder()
                .pumpId(pumpId)
                .timestamp(LocalDateTime.now())
                .power(RealtimeDataDTO.PowerData.builder()
                        .value(86.45 + (Math.random() - 0.5) * 2)
                        .unit("kW")
                        .status("正常")
                        .build())
                .speed(RealtimeDataDTO.SpeedData.builder()
                        .value(301.51 + (Math.random() - 0.5) * 10)
                        .unit("rpm")
                        .status("正常")
                        .build())
                .vibrations(generateMockVibrations())
                .temperature(RealtimeDataDTO.TemperatureData.builder()
                        .value(25.0 + (Math.random() - 0.5) * 5)
                        .unit("°C")
                        .status("正常")
                        .build())
                .pressures(generateMockPressures())
                .orbits(generateMockOrbits())
                .build();
    }

    private List<RealtimeDataDTO.VibrationData> generateMockVibrations() {
        List<RealtimeDataDTO.VibrationData> vibrations = new ArrayList<>();
        
        vibrations.add(RealtimeDataDTO.VibrationData.builder()
                .pointId("motor_x")
                .pointName("电机X下支承点")
                .xValue(1.2 + (Math.random() - 0.5) * 0.4)
                .yValue(1.2 + (Math.random() - 0.5) * 0.4)
                .unit("mm/s")
                .status("正常")
                .waveform(generateMockWaveform())
                .spectrum(generateMockSpectrum())
                .build());
        
        return vibrations;
    }

    private List<RealtimeDataDTO.PressureData> generateMockPressures() {
        List<RealtimeDataDTO.PressureData> pressures = new ArrayList<>();
        
        pressures.add(RealtimeDataDTO.PressureData.builder()
                .pointId("outlet_pressure")
                .pointName("泵出口压力脉动")
                .value(300.0 + (Math.random() - 0.5) * 50)
                .unit("kPa")
                .status("正常")
                .waveform(generateMockWaveform())
                .build());
        
        return pressures;
    }

    private List<RealtimeDataDTO.OrbitData> generateMockOrbits() {
        List<RealtimeDataDTO.OrbitData> orbits = new ArrayList<>();
        
        orbits.add(RealtimeDataDTO.OrbitData.builder()
                .pointId("lower_guide")
                .pointName("下导轴心轨迹")
                .points(generateMockOrbitPoints())
                .build());
        
        return orbits;
    }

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

    /**
     * TCP客户端处理器
     */
    private class TcpClientHandler extends ChannelInboundHandlerAdapter {
        
        @Override
        public void channelRead(ChannelHandlerContext ctx, Object msg) {
            String response = (String) msg;
            log.debug("收到TCP响应: {}", response);
            
            // 解析响应数据
            // TODO: 根据实际协议解析数据
        }

        @Override
        public void exceptionCaught(ChannelHandlerContext ctx, Throwable cause) {
            log.error("TCP通信异常", cause);
            connected.set(false);
            
            if (dataCallback != null) {
                dataCallback.onError("TCP通信异常: " + cause.getMessage());
            }
        }

        @Override
        public void channelInactive(ChannelHandlerContext ctx) {
            log.warn("TCP连接断开");
            connected.set(false);
            
            if (dataCallback != null) {
                dataCallback.onConnectionChanged(false);
            }
        }
    }

    @PreDestroy
    public void cleanup() {
        stop();
        if (scheduler != null) {
            scheduler.shutdown();
        }
        log.info("TCP通信服务已清理");
    }
}
