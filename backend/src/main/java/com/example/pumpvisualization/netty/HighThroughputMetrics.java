package com.example.pumpvisualization.netty;

import java.util.concurrent.atomic.AtomicLong;

/**
 * 简单的高吞吐指标统计器。
 */
public class HighThroughputMetrics {

    private final AtomicLong bytesCounter = new AtomicLong();
    private final AtomicLong messageCounter = new AtomicLong();

    public void addBytes(long bytes) {
        bytesCounter.addAndGet(bytes);
    }

    public void addMessage(long count) {
        messageCounter.addAndGet(count);
    }

    public Snapshot snapshotAndReset() {
        long bytes = bytesCounter.getAndSet(0);
        long msgs = messageCounter.getAndSet(0);
        return new Snapshot(bytes, msgs);
    }

    public static class Snapshot {
        public final long bytes;
        public final long messages;

        public Snapshot(long bytes, long messages) {
            this.bytes = bytes;
            this.messages = messages;
        }
    }
}

