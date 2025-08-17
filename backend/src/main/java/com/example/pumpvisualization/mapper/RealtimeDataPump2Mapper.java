package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.RealtimeDataPump2;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 2号泵组实时数据Mapper接口
 */
@Mapper
public interface RealtimeDataPump2Mapper extends BaseMapper<RealtimeDataPump2> {
    
    /**
     * 查询指定时间范围内的实时数据
     * @param channelId 信道ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 实时数据列表
     */
    @Select("SELECT * FROM realtime_data_pump2 WHERE channel_id = #{channelId} AND collect_time BETWEEN #{startTime} AND #{endTime} ORDER BY collect_time")
    List<RealtimeDataPump2> selectByTimeRange(@Param("channelId") Integer channelId, 
                                             @Param("startTime") LocalDateTime startTime, 
                                             @Param("endTime") LocalDateTime endTime);
    
    /**
     * 查询最新的实时数据
     * @param channelId 信道ID
     * @param limit 限制数量
     * @return 实时数据列表
     */
    @Select("SELECT * FROM realtime_data_pump2 WHERE channel_id = #{channelId} ORDER BY collect_time DESC LIMIT #{limit}")
    List<RealtimeDataPump2> selectLatest(@Param("channelId") Integer channelId, @Param("limit") Integer limit);
} 