package com.example.pumpvisualization.netty;

import com.example.pumpvisualization.config.NettyReceiverProperties;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 当 netty.receiver.enabled=true 时启动，作为高吞吐接收测试小项目。
 */
@Component
@ConditionalOnProperty(prefix = "netty.receiver", name = "enabled", havingValue = "true")
public class NettyReceiverStarter {

    private static final Logger log = LoggerFactory.getLogger(NettyReceiverStarter.class);

    private final NettyReceiverProperties props;
    private final HighThroughputMetrics metrics = new HighThroughputMetrics();

    private TcpThroughputServer tcpServer;
    private UdpThroughputServer udpServer;
    private final ScheduledExecutorService metricsScheduler = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "netty-metrics-logger");
        t.setDaemon(true);
        return t;
    });

    public NettyReceiverStarter(NettyReceiverProperties props) {
        this.props = props;
    }

    @PostConstruct
    public void start() throws Exception {
        String proto = props.getProtocol().toLowerCase();
        switch (proto) {
            case "tcp" -> {
                tcpServer = new TcpThroughputServer(props, metrics);
                tcpServer.start();
            }
            case "udp" -> {
                udpServer = new UdpThroughputServer(props, metrics);
                udpServer.start();
            }
            default -> throw new IllegalArgumentException("Unsupported protocol: " + proto);
        }

        long interval = Math.max(200L, props.getMetricsIntervalMs());
        metricsScheduler.scheduleAtFixedRate(() -> {
            HighThroughputMetrics.Snapshot s = metrics.snapshotAndReset();
            double mb = s.bytes / (1024.0 * 1024.0);
            log.info("NettyReceiver throughput: messages/s={}, bytes/s={}, MB/s={}", s.messages, s.bytes, String.format("%.3f", mb));
        }, interval, interval, TimeUnit.MILLISECONDS);
    }

    @PreDestroy
    public void stop() {
        metricsScheduler.shutdownNow();
        if (tcpServer != null) {
            tcpServer.stop();
        }
        if (udpServer != null) {
            udpServer.stop();
        }
    }
}

