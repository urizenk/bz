package com.example.pumpvisualization.service;

import com.example.pumpvisualization.dto.RealtimeDataDTO;

/**
 * 设备通信服务接口
 * 定义设备连接、数据采集等基本功能
 */
public interface DeviceCommunicationService {

    /**
     * 启动设备连接
     * @return 是否启动成功
     */
    boolean start();

    /**
     * 停止设备连接
     */
    void stop();

    /**
     * 检查连接状态
     * @return 是否已连接
     */
    boolean isConnected();

    /**
     * 发送心跳包
     * @return 是否发送成功
     */
    boolean sendHeartbeat();

    /**
     * 读取实时数据
     * @param pumpId 泵组ID
     * @return 实时数据
     */
    RealtimeDataDTO readRealtimeData(String pumpId);

    /**
     * 重连设备
     * @return 是否重连成功
     */
    boolean reconnect();

    /**
     * 获取连接状态信息
     * @return 连接状态描述
     */
    String getConnectionStatus();

    /**
     * 设置数据采集回调
     * @param callback 数据回调接口
     */
    void setDataCallback(DataCallback callback);

    /**
     * 数据回调接口
     */
    interface DataCallback {
        /**
         * 数据采集回调
         * @param data 采集到的数据
         */
        void onDataReceived(RealtimeDataDTO data);

        /**
         * 连接状态变化回调
         * @param connected 是否已连接
         */
        void onConnectionChanged(boolean connected);

        /**
         * 错误回调
         * @param error 错误信息
         */
        void onError(String error);
    }
}
