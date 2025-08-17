package com.example.pumpvisualization.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Netty高吞吐接收服务配置
 */
@Data
@Component
@ConfigurationProperties(prefix = "netty.receiver")
public class NettyReceiverProperties {

    /** 是否启用接收服务 */
    private boolean enabled = false;

    /** 协议: tcp 或 udp */
    private String protocol = "tcp";

    /** 绑定地址 */
    private String bindAddress = "0.0.0.0";

    /** 端口 */
    private int port = 19000;

    /** Boss线程数 (0 表示由Netty选择) */
    private int bossThreads = 1;

    /** Worker线程数 (0 表示由Netty选择) */
    private int workerThreads = 0;

    /** TCP: 是否禁用Nagle算法，降低延迟 */
    private boolean tcpNoDelay = true;

    /** TCP: 是否保持长连接 */
    private boolean soKeepalive = true;

    /** 接收缓冲区大小 (字节) */
    private int soRcvbuf = 16 * 1024 * 1024;

    /** TCP: 服务端积压队列 */
    private int soBacklog = 8192;

    /** 期望单条消息字节数 (用于优化接收分配, 0 表示默认) */
    private int expectedMessageBytes = 0;

    /** UDP: 单个报文最大字节数 (仅UDP生效) */
    private int maxDatagramBytes = 2048;

    /** 指标打印间隔(毫秒) */
    private long metricsIntervalMs = 1000L;

    /** 是否打印每次连接建立/断开日志 */
    private boolean logEachConnection = false;
}

