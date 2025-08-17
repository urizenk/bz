package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.HistoryData;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 历史数据Mapper接口
 */
@Mapper
public interface HistoryDataMapper extends BaseMapper<HistoryData> {
    
    /**
     * 查询指定时间范围内的历史数据
     * @param pumpId 泵组ID
     * @param channelId 信道ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 历史数据列表
     */
    @Select("SELECT * FROM history_data WHERE pump_id = #{pumpId} AND channel_id = #{channelId} AND collect_time BETWEEN #{startTime} AND #{endTime} ORDER BY collect_time")
    List<HistoryData> selectByTimeRange(@Param("pumpId") Integer pumpId,
                                       @Param("channelId") Integer channelId, 
                                       @Param("startTime") LocalDateTime startTime, 
                                       @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按小时聚合历史数据
     * @param pumpId 泵组ID
     * @param channelId 信道ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 聚合后的历史数据列表
     */
    @Select("SELECT DATE_FORMAT(collect_time, '%Y-%m-%d %H:00:00') as time_hour, AVG(value) as avg_value, MAX(value) as max_value, MIN(value) as min_value " +
            "FROM history_data " +
            "WHERE pump_id = #{pumpId} AND channel_id = #{channelId} AND collect_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY time_hour " +
            "ORDER BY time_hour")
    List<Object> selectHourlyData(@Param("pumpId") Integer pumpId,
                                 @Param("channelId") Integer channelId, 
                                 @Param("startTime") LocalDateTime startTime, 
                                 @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按天聚合历史数据
     * @param pumpId 泵组ID
     * @param channelId 信道ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 聚合后的历史数据列表
     */
    @Select("SELECT DATE_FORMAT(collect_time, '%Y-%m-%d') as time_day, AVG(value) as avg_value, MAX(value) as max_value, MIN(value) as min_value " +
            "FROM history_data " +
            "WHERE pump_id = #{pumpId} AND channel_id = #{channelId} AND collect_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY time_day " +
            "ORDER BY time_day")
    List<Object> selectDailyData(@Param("pumpId") Integer pumpId,
                               @Param("channelId") Integer channelId, 
                               @Param("startTime") LocalDateTime startTime, 
                               @Param("endTime") LocalDateTime endTime);
    
    /**
     * 按月聚合历史数据
     * @param pumpId 泵组ID
     * @param channelId 信道ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 聚合后的历史数据列表
     */
    @Select("SELECT DATE_FORMAT(collect_time, '%Y-%m') as time_month, AVG(value) as avg_value, MAX(value) as max_value, MIN(value) as min_value " +
            "FROM history_data " +
            "WHERE pump_id = #{pumpId} AND channel_id = #{channelId} AND collect_time BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY time_month " +
            "ORDER BY time_month")
    List<Object> selectMonthlyData(@Param("pumpId") Integer pumpId,
                                 @Param("channelId") Integer channelId, 
                                 @Param("startTime") LocalDateTime startTime, 
                                 @Param("endTime") LocalDateTime endTime);
} 