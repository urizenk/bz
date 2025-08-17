package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.AlarmRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 告警记录Mapper接口
 */
@Mapper
public interface AlarmRecordMapper extends BaseMapper<AlarmRecord> {
    
    /**
     * 查询活跃告警记录
     * @param pumpId 泵组ID (可选)
     * @return 活跃告警记录列表
     */
    @Select("<script>" +
            "SELECT * FROM alarm_record WHERE status = 'ACTIVE'" +
            "<if test='pumpId != null and pumpId != \"\"'>" +
            " AND pump_id = #{pumpId}" +
            "</if>" +
            " ORDER BY alarm_time DESC" +
            "</script>")
    List<AlarmRecord> selectActiveAlarms(@Param("pumpId") String pumpId);

    /**
     * 查询指定时间范围内的告警记录
     * @param pumpId 泵组ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 告警记录列表
     */
    @Select("<script>" +
            "SELECT * FROM alarm_record WHERE alarm_time BETWEEN #{startTime} AND #{endTime}" +
            "<if test='pumpId != null and pumpId != \"\"'>" +
            " AND pump_id = #{pumpId}" +
            "</if>" +
            " ORDER BY alarm_time DESC" +
            "</script>")
    List<AlarmRecord> selectByTimeRange(@Param("pumpId") String pumpId,
                                      @Param("startTime") LocalDateTime startTime,
                                      @Param("endTime") LocalDateTime endTime);

    /**
     * 查询最新的告警记录
     * @param limit 限制数量
     * @return 告警记录列表
     */
    @Select("SELECT * FROM alarm_record ORDER BY alarm_time DESC LIMIT #{limit}")
    List<AlarmRecord> selectLatest(@Param("limit") Integer limit);

    /**
     * 查询未确认的告警记录
     * @return 未确认的告警记录列表
     */
    @Select("SELECT * FROM alarm_record WHERE status IN ('ACTIVE') ORDER BY alarm_time DESC")
    List<AlarmRecord> selectUnacknowledged();

    /**
     * 统计告警类型数量
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 告警类型数量统计
     */
    @Select("SELECT alarm_type, COUNT(*) as count FROM alarm_record WHERE alarm_time BETWEEN #{startTime} AND #{endTime} GROUP BY alarm_type")
    List<Object> countByType(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 统计泵组告警数量
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 泵组告警数量统计
     */
    @Select("SELECT pump_id, COUNT(*) as count FROM alarm_record WHERE alarm_time BETWEEN #{startTime} AND #{endTime} GROUP BY pump_id")
    List<Object> countByPump(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    /**
     * 统计告警级别数量
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 告警级别数量统计
     */
    @Select("SELECT alarm_level, COUNT(*) as count FROM alarm_record WHERE alarm_time BETWEEN #{startTime} AND #{endTime} GROUP BY alarm_level")
    List<Object> countByLevel(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);
} 