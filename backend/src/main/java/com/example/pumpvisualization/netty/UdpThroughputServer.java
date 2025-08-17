package com.example.pumpvisualization.netty;

import com.example.pumpvisualization.config.NettyReceiverProperties;
import io.netty.bootstrap.Bootstrap;
import io.netty.buffer.ByteBuf;
import io.netty.buffer.PooledByteBufAllocator;
import io.netty.channel.*;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.DatagramChannel;
import io.netty.channel.socket.nio.NioDatagramChannel;
import io.netty.handler.logging.LogLevel;
import io.netty.handler.logging.LoggingHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.InetSocketAddress;

/**
 * 基于Netty的高吞吐UDP服务器，仅接收并统计吞吐。
 */
public class UdpThroughputServer {

    private static final Logger log = LoggerFactory.getLogger(UdpThroughputServer.class);

    private final NettyReceiverProperties props;
    private final HighThroughputMetrics metrics;

    private EventLoopGroup group;
    private Channel serverChannel;

    public UdpThroughputServer(NettyReceiverProperties props, HighThroughputMetrics metrics) {
        this.props = props;
        this.metrics = metrics;
    }

    public void start() throws InterruptedException {
        group = new NioEventLoopGroup(Math.max(0, props.getWorkerThreads()));
        try {
            Bootstrap b = new Bootstrap();
            b.group(group)
             .channel(NioDatagramChannel.class)
             .option(ChannelOption.SO_BROADCAST, false)
             .option(ChannelOption.SO_RCVBUF, props.getSoRcvbuf())
             .option(ChannelOption.ALLOCATOR, PooledByteBufAllocator.DEFAULT)
             .handler(new ChannelInitializer<DatagramChannel>() {
                 @Override
                 protected void initChannel(DatagramChannel ch) {
                     ChannelPipeline p = ch.pipeline();
                     p.addLast("logger", new LoggingHandler(LogLevel.INFO));
                     p.addLast("receiver", new SimpleChannelInboundHandler<io.netty.channel.socket.DatagramPacket>() {
                         @Override
                         protected void channelRead0(ChannelHandlerContext ctx, io.netty.channel.socket.DatagramPacket packet) {
                             ByteBuf content = packet.content();
                             int bytes = content.readableBytes();
                             content.skipBytes(bytes);
                             metrics.addBytes(bytes);
                             metrics.addMessage(1);
                         }
                     });
                 }
             });

            InetSocketAddress address = new InetSocketAddress(props.getBindAddress(), props.getPort());
            ChannelFuture f = b.bind(address).sync();
            serverChannel = f.channel();
            log.info("UDP Netty receiver started on {}:{}", props.getBindAddress(), props.getPort());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw e;
        }
    }

    public void stop() {
        try {
            if (serverChannel != null) {
                serverChannel.close().awaitUninterruptibly();
            }
        } finally {
            if (group != null) {
                group.shutdownGracefully();
            }
        }
        log.info("UDP Netty receiver stopped");
    }
}

