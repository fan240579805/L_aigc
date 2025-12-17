const fs = require('fs');
const path = require('path');
const lamejs = require('lamejs');

/**
 * 将 WAV 文件转换为 MP3
 * @param {string} inputPath - 输入的 WAV 文件路径
 * @param {string} outputPath - 输出的 MP3 文件路径
 * @returns {Promise<void>}
 */
function convertWavToMp3(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      console.log(`开始转换: ${path.basename(inputPath)}`);

      // 读取 WAV 文件
      const wavBuffer = fs.readFileSync(inputPath);
      
      // 解析 WAV 文件头
      const wavHeader = parseWavHeader(wavBuffer);
      
      if (!wavHeader) {
        return reject(new Error('无效的 WAV 文件格式'));
      }

      console.log(`  - 采样率: ${wavHeader.sampleRate} Hz`);
      console.log(`  - 声道数: ${wavHeader.channels}`);
      console.log(`  - 位深度: ${wavHeader.bitDepth} bit`);

      // 提取音频数据
      const audioData = wavBuffer.slice(wavHeader.dataOffset, wavHeader.dataOffset + wavHeader.dataSize);
      
      // 转换音频数据格式
      const samples = convertToSamples(audioData, wavHeader);
      
      // 创建 MP3 编码器
      const channels = wavHeader.channels;
      const sampleRate = wavHeader.sampleRate;
      const kbps = 128;
      
      // 使用兼容的方式初始化 MP3 编码器
      const mp3encoder = new lamejs.Mp3Encoder(channels, sampleRate, kbps);
      
      // 编码为 MP3
      const mp3Data = [];
      const sampleBlockSize = 1152; // 每次处理的采样数
      
      if (channels === 1) {
        // 单声道
        for (let i = 0; i < samples.length; i += sampleBlockSize) {
          const sampleChunk = samples.subarray(i, Math.min(i + sampleBlockSize, samples.length));
          const mp3buf = mp3encoder.encodeBuffer(sampleChunk);
          if (mp3buf.length > 0) {
            mp3Data.push(mp3buf);
          }
        }
      } else {
        // 双声道 - 分离左右声道
        const samplesPerChannel = samples.length / channels;
        const leftSamples = new Int16Array(samplesPerChannel);
        const rightSamples = new Int16Array(samplesPerChannel);
        
        for (let i = 0; i < samplesPerChannel; i++) {
          leftSamples[i] = samples[i * 2];
          rightSamples[i] = samples[i * 2 + 1];
        }
        
        for (let i = 0; i < samplesPerChannel; i += sampleBlockSize) {
          const leftChunk = leftSamples.subarray(i, Math.min(i + sampleBlockSize, samplesPerChannel));
          const rightChunk = rightSamples.subarray(i, Math.min(i + sampleBlockSize, samplesPerChannel));
          const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk);
          if (mp3buf.length > 0) {
            mp3Data.push(mp3buf);
          }
        }
      }
      
      // 写入结束标记
      const flushData = mp3encoder.flush();
      if (flushData.length > 0) {
        mp3Data.push(flushData);
      }
      
      // 合并所有 MP3 数据
      const totalLength = mp3Data.reduce((acc, buf) => acc + buf.length, 0);
      const mp3Buffer = Buffer.alloc(totalLength);
      let offset = 0;
      for (const buf of mp3Data) {
        mp3Buffer.set(buf, offset);
        offset += buf.length;
      }
      
      // 写入文件
      fs.writeFileSync(outputPath, mp3Buffer);
      
      console.log(`✓ 转换完成: ${path.basename(outputPath)}\n`);
      resolve();
    } catch (err) {
      console.error(`✗ 转换失败: ${err.message}\n`);
      reject(err);
    }
  });
}

/**
 * 将 Buffer 转换为采样数组
 * @param {Buffer} buffer - 音频数据 Buffer
 * @param {Object} wavHeader - WAV 文件头信息
 * @returns {Int16Array} 采样数组
 */
function convertToSamples(buffer, wavHeader) {
  const samples = new Int16Array(buffer.length / (wavHeader.bitDepth / 8));
  
  if (wavHeader.bitDepth === 16) {
    for (let i = 0; i < samples.length; i++) {
      samples[i] = buffer.readInt16LE(i * 2);
    }
  } else if (wavHeader.bitDepth === 8) {
    for (let i = 0; i < samples.length; i++) {
      // 8-bit 转 16-bit
      samples[i] = (buffer[i] - 128) * 256;
    }
  } else if (wavHeader.bitDepth === 32) {
    for (let i = 0; i < samples.length; i++) {
      // 32-bit 转 16-bit
      samples[i] = buffer.readInt32LE(i * 4) / 65536;
    }
  }
  
  return samples;
}

/**
 * 解析 WAV 文件头
 * @param {Buffer} buffer - WAV 文件的 Buffer
 * @returns {Object|null} WAV 文件信息
 */
function parseWavHeader(buffer) {
  try {
    // 检查 RIFF 标识
    if (buffer.toString('ascii', 0, 4) !== 'RIFF') {
      return null;
    }

    // 检查 WAVE 标识
    if (buffer.toString('ascii', 8, 12) !== 'WAVE') {
      return null;
    }

    // 查找 fmt 块
    let offset = 12;
    while (offset < buffer.length) {
      const chunkId = buffer.toString('ascii', offset, offset + 4);
      const chunkSize = buffer.readUInt32LE(offset + 4);

      if (chunkId === 'fmt ') {
        const channels = buffer.readUInt16LE(offset + 10);
        const sampleRate = buffer.readUInt32LE(offset + 12);
        const bitDepth = buffer.readUInt16LE(offset + 22);

        // 查找 data 块
        let dataOffset = offset + 8 + chunkSize;
        while (dataOffset < buffer.length) {
          const dataChunkId = buffer.toString('ascii', dataOffset, dataOffset + 4);
          const dataChunkSize = buffer.readUInt32LE(dataOffset + 4);

          if (dataChunkId === 'data') {
            return {
              channels,
              sampleRate,
              bitDepth,
              dataOffset: dataOffset + 8,
              dataSize: dataChunkSize
            };
          }

          dataOffset += 8 + dataChunkSize;
        }
      }

      offset += 8 + chunkSize;
    }

    return null;
  } catch (err) {
    return null;
  }
}

/**
 * 获取目录下所有 WAV 文件
 * @param {string} dir - 目录路径
 * @returns {string[]} WAV 文件路径数组
 */
function getWavFiles(dir) {
  const files = fs.readdirSync(dir);
  return files
    .filter(file => path.extname(file).toLowerCase() === '.wav')
    .map(file => path.join(dir, file));
}

/**
 * 主函数
 */
async function main() {
  try {
    const currentDir = __dirname;
    console.log(`扫描目录: ${currentDir}\n`);

    // 获取所有 WAV 文件
    const wavFiles = getWavFiles(currentDir);

    if (wavFiles.length === 0) {
      console.log('未找到 WAV 文件');
      return;
    }

    console.log(`找到 ${wavFiles.length} 个 WAV 文件\n`);

    // 转换所有文件
    for (const wavFile of wavFiles) {
      const mp3File = wavFile.replace(/\.wav$/i, '.mp3');
      
      // 检查 MP3 文件是否已存在
      if (fs.existsSync(mp3File)) {
        console.log(`跳过（已存在）: ${path.basename(mp3File)}\n`);
        continue;
      }

      try {
        await convertWavToMp3(wavFile, mp3File);
      } catch (err) {
        console.error(`转换失败: ${path.basename(wavFile)}`);
        console.error(`错误信息: ${err.message}\n`);
      }
    }

    console.log('所有文件处理完成！');
  } catch (err) {
    console.error('发生错误:', err.message);
    process.exit(1);
  }
}

// 运行主函数
if (require.main === module) {
  main();
}

module.exports = { convertWavToMp3, getWavFiles };
