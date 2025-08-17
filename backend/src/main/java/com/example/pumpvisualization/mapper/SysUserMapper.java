package com.example.pumpvisualization.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.pumpvisualization.entity.SysUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

/**
 * 用户Mapper接口
 */
@Mapper
public interface SysUserMapper extends BaseMapper<SysUser> {
    
    /**
     * 根据用户名查询用户
     * @param username 用户名
     * @return 用户对象
     */
    @Select("SELECT * FROM sys_user WHERE username = #{username} AND deleted = 0")
    SysUser selectByUsername(@Param("username") String username);
    
    /**
     * 更新用户最后登录时间
     * @param id 用户ID
     * @return 影响行数
     */
    @Update("UPDATE sys_user SET last_login_time = NOW() WHERE id = #{id}")
    int updateLastLoginTime(@Param("id") Integer id);
} 