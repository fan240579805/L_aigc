# WAV 转 MP3 转换工具

纯 Node.js 实现的 WAV 转 MP3 批量转换工具。

## 功能特点

- ✅ 纯 JavaScript 实现，无需外部二进制依赖
- ✅ 自动扫描当前目录下的所有 WAV 文件
- ✅ 批量转换为 MP3 格式
- ✅ 支持多种采样率和声道配置
- ✅ 显示转换进度和文件信息
- ✅ 自动跳过已存在的 MP3 文件

## 安装依赖

```bash
npm install
```

## 使用方法

### 1. 将 WAV 文件放入当前目录

将需要转换的 `.wav` 文件复制到 `wav_to_mp3` 目录下。

### 2. 运行转换脚本

```bash
npm start
```

或者：

```bash
node index.js
```

### 3. 查看结果

转换后的 MP3 文件将保存在同一目录下，文件名与原 WAV 文件相同，扩展名为 `.mp3`。

## 输出示例

```
扫描目录: E:\workspace\myself\aigc\wav_to_mp3

找到 3 个 WAV 文件

开始转换: audio1.wav
  - 采样率: 44100 Hz
  - 声道数: 2
  - 位深度: 16 bit
✓ 转换完成: audio1.mp3

开始转换: audio2.wav
  - 采样率: 48000 Hz
  - 声道数: 1
  - 位深度: 16 bit
✓ 转换完成: audio2.mp3

跳过（已存在）: audio3.mp3

所有文件处理完成！
```

## 技术说明

- **编码器**: 使用 `lamejs` 库进行 MP3 编码（纯 JavaScript 实现）
- **比特率**: 默认 128 kbps
- **支持格式**: 标准 WAV 文件（PCM 格式，支持 8/16/32 位深度）
- **Node.js 版本**: >= 12.0.0
- **无需编译**: 纯 JavaScript 实现，无需 C++ 编译环境

## 代码结构

```
wav_to_mp3/
├── index.js          # 主程序文件
├── package.json      # 项目配置
└── README.md         # 说明文档
```

## API 使用

如果需要在其他 Node.js 项目中使用，可以导入模块：

```javascript
const { convertWavToMp3 } = require('./index.js');

// 转换单个文件
convertWavToMp3('input.wav', 'output.mp3')
  .then(() => console.log('转换成功'))
  .catch(err => console.error('转换失败:', err));
```

## 注意事项

1. 确保 WAV 文件格式正确（标准 PCM 格式）
2. 转换过程中请勿删除或移动源文件
3. 如果 MP3 文件已存在，将自动跳过转换
4. 大文件转换可能需要较长时间

## 依赖说明

- **lamejs**: 纯 JavaScript 实现的 MP3 编码库，无需原生模块编译

## 许可证

MIT
