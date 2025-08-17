package com.example.pumpvisualization.common;

import lombok.Data;

import java.io.Serializable;

/**
 * 通用响应结果类
 * @param <T> 数据类型
 */
@Data
public class Result<T> implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 状态码
     */
    private Integer code;
    
    /**
     * 消息
     */
    private String message;
    
    /**
     * 数据
     */
    private T data;
    
    /**
     * 是否成功
     */
    private boolean success;
    
    /**
     * 时间戳
     */
    private long timestamp;
    
    /**
     * 私有构造函数
     */
    private Result() {
        this.timestamp = System.currentTimeMillis();
    }
    
    /**
     * 成功结果
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> success() {
        Result<T> result = new Result<>();
        result.setCode(200);
        result.setSuccess(true);
        result.setMessage("操作成功");
        return result;
    }
    
    /**
     * 成功结果
     * @param data 数据
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> success(T data) {
        Result<T> result = success();
        result.setData(data);
        return result;
    }
    
    /**
     * 成功结果
     * @param message 消息
     * @param data 数据
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> success(String message, T data) {
        Result<T> result = success();
        result.setMessage(message);
        result.setData(data);
        return result;
    }
    
    /**
     * 失败结果
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> error() {
        Result<T> result = new Result<>();
        result.setCode(500);
        result.setSuccess(false);
        result.setMessage("操作失败");
        return result;
    }
    
    /**
     * 失败结果
     * @param message 消息
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> error(String message) {
        Result<T> result = error();
        result.setMessage(message);
        return result;
    }
    
    /**
     * 失败结果
     * @param code 状态码
     * @param message 消息
     * @param <T> 数据类型
     * @return 结果对象
     */
    public static <T> Result<T> error(Integer code, String message) {
        Result<T> result = error();
        result.setCode(code);
        result.setMessage(message);
        return result;
    }
} 