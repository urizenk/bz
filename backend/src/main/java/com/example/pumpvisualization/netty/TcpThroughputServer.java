package com.example.pumpvisualization.netty;

import com.example.pumpvisualization.config.NettyReceiverProperties;
import io.netty.bootstrap.ServerBootstrap;
import io.netty.buffer.PooledByteBufAllocator;
import io.netty.channel.*;
import io.netty.channel.epoll.Epoll;
import io.netty.channel.epoll.EpollEventLoopGroup;
import io.netty.channel.epoll.EpollServerSocketChannel;
import io.netty.channel.kqueue.KQueue;
import io.netty.channel.kqueue.KQueueEventLoopGroup;
import io.netty.channel.kqueue.KQueueServerSocketChannel;
import io.netty.channel.nio.NioEventLoopGroup;
import io.netty.channel.socket.SocketChannel;
import io.netty.channel.socket.nio.NioServerSocketChannel;
import io.netty.handler.logging.LogLevel;
import io.netty.handler.logging.LoggingHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.InetSocketAddress;

/**
 * 基于Netty的高吞吐TCP服务器，仅接收并统计吞吐。
 */
public class TcpThroughputServer {

    private static final Logger log = LoggerFactory.getLogger(TcpThroughputServer.class);

    private final NettyReceiverProperties props;
    private final HighThroughputMetrics metrics;

    private EventLoopGroup bossGroup;
    private EventLoopGroup workerGroup;
    private Channel serverChannel;

    public TcpThroughputServer(NettyReceiverProperties props, HighThroughputMetrics metrics) {
        this.props = props;
        this.metrics = metrics;
    }

    public void start() throws InterruptedException {
        boolean useEpoll = Epoll.isAvailable();
        boolean useKQueue = !useEpoll && KQueue.isAvailable();

        int bossThreads = Math.max(0, props.getBossThreads());
        int workerThreads = Math.max(0, props.getWorkerThreads());

        if (useEpoll) {
            bossGroup = new EpollEventLoopGroup(bossThreads);
            workerGroup = new EpollEventLoopGroup(workerThreads);
        } else if (useKQueue) {
            bossGroup = new KQueueEventLoopGroup(bossThreads);
            workerGroup = new KQueueEventLoopGroup(workerThreads);
        } else {
            bossGroup = new NioEventLoopGroup(bossThreads);
            workerGroup = new NioEventLoopGroup(workerThreads);
        }

        try {
            ServerBootstrap b = new ServerBootstrap();
            b.group(bossGroup, workerGroup)
             .channel(useEpoll ? EpollServerSocketChannel.class : (useKQueue ? KQueueServerSocketChannel.class : NioServerSocketChannel.class))
             .option(ChannelOption.SO_BACKLOG, props.getSoBacklog())
             .option(ChannelOption.SO_RCVBUF, props.getSoRcvbuf())
             .option(ChannelOption.ALLOCATOR, PooledByteBufAllocator.DEFAULT)
             .childOption(ChannelOption.TCP_NODELAY, props.isTcpNoDelay())
             .childOption(ChannelOption.SO_KEEPALIVE, props.isSoKeepalive())
             .childOption(ChannelOption.SO_RCVBUF, props.getSoRcvbuf())
             .childOption(ChannelOption.ALLOCATOR, PooledByteBufAllocator.DEFAULT)
             .handler(new LoggingHandler(LogLevel.INFO))
             .childHandler(new ChannelInitializer<SocketChannel>() {
                 @Override
                 protected void initChannel(SocketChannel ch) {
                     ChannelPipeline p = ch.pipeline();
                     if (props.isLogEachConnection()) {
                         p.addLast("conn-logger", new LoggingHandler(LogLevel.INFO));
                     }
                     p.addLast("receiver", new ThroughputInboundHandler(metrics));
                 }
             });

            InetSocketAddress address = new InetSocketAddress(props.getBindAddress(), props.getPort());
            ChannelFuture f = b.bind(address).sync();
            serverChannel = f.channel();
            log.info("TCP Netty receiver started on {}:{}", props.getBindAddress(), props.getPort());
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
            if (bossGroup != null) {
                bossGroup.shutdownGracefully();
            }
            if (workerGroup != null) {
                workerGroup.shutdownGracefully();
            }
        }
        log.info("TCP Netty receiver stopped");
    }

    static class ThroughputInboundHandler extends ChannelInboundHandlerAdapter {
        private final HighThroughputMetrics metrics;

        ThroughputInboundHandler(HighThroughputMetrics metrics) {
            this.metrics = metrics;
        }

        @Override
        public void channelActive(ChannelHandlerContext ctx) {
            if (log.isInfoEnabled()) {
                log.info("TCP client connected: {}", ctx.channel().remoteAddress());
            }
        }

        @Override
        public void channelInactive(ChannelHandlerContext ctx) {
            if (log.isInfoEnabled()) {
                log.info("TCP client disconnected: {}", ctx.channel().remoteAddress());
            }
        }

        @Override
        public void channelRead(ChannelHandlerContext ctx, Object msg) {
            if (msg instanceof io.netty.buffer.ByteBuf buf) {
                int readable = buf.readableBytes();
                // 将全部字节标记为已读，快速丢弃
                buf.skipBytes(readable);
                metrics.addBytes(readable);
                metrics.addMessage(1);
                buf.release();
            } else {
                // 非期望类型，直接释放
                io.netty.util.ReferenceCountUtil.release(msg);
            }
        }

        @Override
        public void exceptionCaught(ChannelHandlerContext ctx, Throwable cause) {
            log.warn("Exception in TCP pipeline: {}", cause.toString());
        }
    }
}

