# AIGC Projects Monorepo

这是一个包含多个AIGC相关项目的大仓（Monorepo）。

## 项目列表

### 1. tech_share_hono_supabase (Submodule)
技术分享项目：使用Hono和Supabase构建的全栈应用。

- **仓库地址**: https://github.com/fan240579805/tech_share_hono_supabase.git
- **说明**: 该项目作为git submodule管理，有独立的git仓库

### 2. wav_to_mp3
音频格式转换工具：将WAV格式转换为MP3格式。

### 3. hkj_材料
教学材料相关项目。

## 使用说明

### 克隆仓库（包含submodule）

```bash
# 克隆主仓库和所有submodule
git clone --recursive <repository-url>

# 或者先克隆主仓库，再初始化submodule
git clone <repository-url>
cd aigc
git submodule init
git submodule update
```

### 更新submodule

```bash
# 更新所有submodule到最新版本
git submodule update --remote

# 更新特定submodule
git submodule update --remote tech_share_hono_supabase
```

## 注意事项

- 媒体文件（mp3, wav, mp4等）已被.gitignore忽略
- 文档文件（docx, pdf等）已被.gitignore忽略
- node_modules目录已被忽略
- 各子项目可能有自己的依赖管理，请查看各项目的README
