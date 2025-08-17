import _ from 'lodash';

/**
 * FFT工具类 - 用于泵组信号的频谱分析
 * 提供两种方案: 
 * 1. 使用第三方库(推荐) - 注释中提供安装和使用说明
 * 2. 自行实现的简化版FFT算法 - 适合简单分析需求
 */
export class FFTUtil {
  /**
   * 方案1: 使用第三方库fft.js (推荐)
   * 安装: npm install fft.js --save
   * 安装类型定义: npm install @types/fft.js --save-dev
   * 
   * 使用示例:
   * import { FFT } from 'fft.js';
   * 
   * const fft = new FFT(1024); // 创建1024点FFT
   * const input = new Float32Array(1024);
   * // 填充输入数据...
   * const output = fft.createComplexArray();
   * fft.realTransform(output, input);
   * fft.completeSpectrum(output);
   * // 处理输出数据...
   */

  /**
   * 方案2: 自行实现的简化版FFT算法
   * 基于Cooley-Tukey算法的快速傅里叶变换实现
   * @param buffer 输入数据数组 (实数)
   * @returns 频谱数据数组 [频率, 幅值] 对
   */
  public static simpleFFT(buffer: number[]): [number, number][] {
    const N = buffer.length;

    // 确保输入长度是2的幂
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(N)));
    const paddedBuffer = [...buffer];
    while (paddedBuffer.length < nextPowerOf2) {
      paddedBuffer.push(0);
    }

    const complexData = paddedBuffer.map(x => ({ real: x, imag: 0 }));
    this.fft(complexData);

    // 计算频率和幅值
    const sampleRate = 1000; // 假设采样率为1000Hz
    const spectrum: [number, number][] = [];

    for (let i = 0; i < complexData.length / 2; i++) {
      const freq = (i * sampleRate) / complexData.length;
      const mag = Math.sqrt(
        complexData[i].real * complexData[i].real +
        complexData[i].imag * complexData[i].imag
      ) / (complexData.length / 2);

      spectrum.push([freq, mag]);
    }

    return spectrum;
  }

  /**
   * Cooley-Tukey FFT算法实现
   * @param buffer 复数数据数组
   */
  private static fft(buffer: { real: number; imag: number }[]): void {
    const N = buffer.length;
    if (N <= 1) return;

    // 按位反转排序
    const bitReversed = new Array(N);
    for (let i = 0; i < N; i++) {
      let j = 0;
      for (let k = 0; k < Math.log2(N); k++) {
        j = (j << 1) | ((i >> k) & 1);
      }
      bitReversed[i] = buffer[j];
    }

    // 迭代FFT
    for (let len = 2; len <= N; len *= 2) {
      const ang = (2 * Math.PI) / len;
      for (let i = 0; i < N; i += len) {
        for (let j = 0; j < len / 2; j++) {
          const t = { real: 0, imag: 0 };
          const w = { real: 0, imag: 0 };

          w.real = Math.cos(ang * j);
          w.imag = -Math.sin(ang * j);

          t.real = w.real * bitReversed[i + j + len / 2].real -
                   w.imag * bitReversed[i + j + len / 2].imag;
          t.imag = w.real * bitReversed[i + j + len / 2].imag +
                   w.imag * bitReversed[i + j + len / 2].real;

          bitReversed[i + j + len / 2].real = bitReversed[i + j].real - t.real;
          bitReversed[i + j + len / 2].imag = bitReversed[i + j].imag - t.imag;
          bitReversed[i + j].real += t.real;
          bitReversed[i + j].imag += t.imag;
        }
      }
    }

    // 复制结果回原始数组
    for (let i = 0; i < N; i++) {
      buffer[i] = bitReversed[i];
    }
  }

  /**
   * 将时域信号转换为频域信号，并绘制频谱图
   * @param timeDomainData 时域数据数组
   * @param chartRef ECharts图表引用
   * @param sampleRate 采样率(Hz)
   */
  public static plotSpectrum(
    timeDomainData: number[],
    chartRef: any,
    sampleRate: number = 1000
  ): void {
    if (!chartRef || timeDomainData.length === 0) return;

    // 使用简化版FFT计算频谱
    const spectrum = this.simpleFFT(timeDomainData);

    // 更新图表
    const chart = chartRef.current.getEchartsInstance();
    chart.setOption({
      title: { text: '信号频谱分析' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        name: '频率 (Hz)',
        boundaryGap: false
      },
      yAxis: {
        type: 'value',
        name: '幅值',
        scale: true
      },
      series: [{
        name: '频谱',
        type: 'line',
        data: spectrum,
        smooth: true,
        lineStyle: { width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0,
              color: 'rgba(255, 165, 0, 0.8)'
            }, {
              offset: 1,
              color: 'rgba(255, 165, 0, 0.1)'
            }]
          }
        }
      }]
    });
  }
}