package com.example.pumpvisualization.service;

import com.example.pumpvisualization.dto.RealtimeDataDTO;
import com.example.pumpvisualization.entity.AlarmRecord;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * WebSocket服务
 * 用于向前端推送实时数据和告警信息
 */
@Slf4j
@Service
public class WebSocketService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * 推送实时数据
     * @param data 实时数据
     */
    public void pushRealtimeData(RealtimeDataDTO data) {
        try {
            // 推送到所有订阅实时数据的客户端
            messagingTemplate.convertAndSend("/topic/realtime/" + data.getPumpId(), data);
            
            // 推送到通用实时数据频道
            messagingTemplate.convertAndSend("/topic/realtime", data);
            
            log.debug("推送实时数据: pumpId={}, timestamp={}", 
                     data.getPumpId(), data.getTimestamp());
        } catch (Exception e) {
            log.error("推送实时数据失败", e);
        }
    }

    /**
     * 推送告警信息
     * @param alarm 告警记录
     */
    public void pushAlarm(AlarmRecord alarm) {
        try {
            // 推送到告警频道
            messagingTemplate.convertAndSend("/topic/alarm", alarm);
            
            // 推送到特定泵组的告警频道
            messagingTemplate.convertAndSend("/topic/alarm/" + alarm.getPumpId(), alarm);
            
            log.info("推送告警信息: type={}, level={}, pumpId={}", 
                    alarm.getAlarmType(), alarm.getAlarmLevel(), alarm.getPumpId());
        } catch (Exception e) {
            log.error("推送告警信息失败", e);
        }
    }

    /**
     * 推送系统状态
     * @param status 系统状态
     */
    public void pushSystemStatus(Map<String, Object> status) {
        try {
            messagingTemplate.convertAndSend("/topic/system/status", status);
            log.debug("推送系统状态信息");
        } catch (Exception e) {
            log.error("推送系统状态失败", e);
        }
    }

    /**
     * 推送设备连接状态
     * @param pumpId 泵组ID
     * @param connected 连接状态
     */
    public void pushDeviceStatus(String pumpId, boolean connected) {
        try {
            Map<String, Object> status = Map.of(
                "pumpId", pumpId,
                "connected", connected,
                "timestamp", System.currentTimeMillis()
            );
            
            messagingTemplate.convertAndSend("/topic/device/status", status);
            messagingTemplate.convertAndSend("/topic/device/status/" + pumpId, status);
            
            log.info("推送设备状态: pumpId={}, connected={}", pumpId, connected);
        } catch (Exception e) {
            log.error("推送设备状态失败", e);
        }
    }

    /**
     * 推送缓冲池统计信息
     * @param statistics 统计信息
     */
    public void pushBufferStatistics(DataBufferService.BufferStatistics statistics) {
        try {
            messagingTemplate.convertAndSend("/topic/buffer/statistics", statistics);
            log.debug("推送缓冲池统计信息");
        } catch (Exception e) {
            log.error("推送缓冲池统计信息失败", e);
        }
    }

    /**
     * 推送消息到指定用户
     * @param userId 用户ID
     * @param destination 目标地址
     * @param message 消息内容
     */
    public void pushToUser(String userId, String destination, Object message) {
        try {
            messagingTemplate.convertAndSendToUser(userId, destination, message);
            log.debug("推送消息到用户: userId={}, destination={}", userId, destination);
        } catch (Exception e) {
            log.error("推送消息到用户失败: userId={}", userId, e);
        }
    }

    /**
     * 广播消息
     * @param destination 目标地址
     * @param message 消息内容
     */
    public void broadcast(String destination, Object message) {
        try {
            messagingTemplate.convertAndSend(destination, message);
            log.debug("广播消息: destination={}", destination);
        } catch (Exception e) {
            log.error("广播消息失败: destination={}", destination, e);
        }
    }
}
