# AIGC大仓设置完成指南

## ✅ 已完成的工作

1. **初始化Git仓库**
   - 已在`e:\workspace\myself\aigc`目录初始化git仓库

2. **创建.gitignore文件**
   - ✅ 忽略媒体文件：mp3, wav, mp4, avi, mov, flv, wmv, mkv, m4a, aac, ogg, flac, wma
   - ✅ 忽略文档文件：docx, doc, pdf, ppt, pptx, xls, xlsx
   - ✅ 忽略node_modules和其他依赖目录
   - ✅ 忽略环境变量文件和日志文件
   - ✅ 忽略编辑器配置和临时文件

3. **提交现有项目**
   - ✅ hkj_材料项目（已忽略.docx文件）
   - ✅ wav_to_mp3项目
   - ✅ README.md和相关文档

4. **验证忽略规则**
   - ✅ 确认.docx文件已被忽略
   - ✅ 确认node_modules已被忽略

## 📋 下一步操作

### 步骤1：设置tech_share_hono_supabase为Submodule

**选项A：使用自动化脚本（推荐）**

1. 关闭所有可能打开`tech_share_hono_supabase`目录文件的程序（如VSCode）
2. 在PowerShell中运行：
   ```powershell
   cd e:\workspace\myself\aigc
   .\setup-submodule.ps1
   ```

**选项B：手动执行**

1. 关闭所有可能打开`tech_share_hono_supabase`目录文件的程序
2. 删除现有目录：
   ```powershell
   Remove-Item -Path "tech_share_hono_supabase" -Recurse -Force
   ```
3. 添加为submodule：
   ```bash
   git submodule add https://github.com/fan240579805/tech_share_hono_supabase.git tech_share_hono_supabase
   ```
4. 提交更改：
   ```bash
   git add .gitmodules tech_share_hono_supabase
   git commit -m "Add tech_share_hono_supabase as submodule"
   ```

### 步骤2：在GitHub上创建新仓库

1. 访问 https://github.com/new
2. 创建一个新仓库（例如：`aigc-monorepo`）
3. **不要**初始化README、.gitignore或license（我们已经有了）

### 步骤3：推送到GitHub

```bash
cd e:\workspace\myself\aigc
git remote add origin https://github.com/你的用户名/aigc-monorepo.git
git branch -M main
git push -u origin main
```

### 步骤4：验证

```bash
# 查看submodule状态
git submodule status

# 查看远程仓库
git remote -v

# 查看提交历史
git log --oneline
```

## 📚 日常使用

### 克隆大仓（给其他人或新环境）

```bash
# 克隆包含所有submodule
git clone --recursive https://github.com/你的用户名/aigc-monorepo.git

# 或者分步克隆
git clone https://github.com/你的用户名/aigc-monorepo.git
cd aigc-monorepo
git submodule init
git submodule update
```

### 更新submodule

```bash
# 更新tech_share_hono_supabase到最新版本
cd tech_share_hono_supabase
git pull origin main
cd ..
git add tech_share_hono_supabase
git commit -m "Update tech_share_hono_supabase submodule"
git push
```

### 在submodule中工作

```bash
cd tech_share_hono_supabase
# 进行修改
git add .
git commit -m "Your changes"
git push origin main

# 回到主仓库更新submodule引用
cd ..
git add tech_share_hono_supabase
git commit -m "Update submodule reference"
git push
```

## 🔍 项目结构

```
aigc/
├── .git/                          # 主仓库git目录
├── .gitignore                     # 忽略规则
├── .gitmodules                    # submodule配置（完成步骤1后生成）
├── README.md                      # 项目说明
├── SETUP_GUIDE.md                 # 本文件
├── SETUP_SUBMODULE.md            # Submodule设置说明
├── setup-submodule.ps1           # 自动化脚本
├── hkj_材料/                      # 教学材料项目
├── wav_to_mp3/                    # 音频转换项目
└── tech_share_hono_supabase/     # 技术分享项目（submodule）
```

## ⚠️ 注意事项

1. **媒体文件和文档不会被上传**：所有mp3、wav、docx等文件已被.gitignore忽略
2. **node_modules不会被上传**：所有依赖包目录已被忽略
3. **Submodule独立管理**：tech_share_hono_supabase有自己的git仓库，在主仓库中只保存引用
4. **环境变量文件**：.env文件已被忽略，记得在新环境中配置

## 🆘 常见问题

### Q: 如果忘记使用--recursive克隆怎么办？
```bash
git submodule init
git submodule update
```

### Q: 如何查看哪些文件被忽略了？
```bash
git status --ignored
```

### Q: 如何强制添加被忽略的文件？
```bash
git add -f 文件名
```

### Q: Submodule显示有未提交的更改？
这是正常的，submodule是独立的仓库。进入submodule目录处理即可。

## 📞 需要帮助？

如有问题，请查看：
- [Git Submodules文档](https://git-scm.com/book/en/v2/Git-Tools-Submodules)
- [GitHub Submodules指南](https://github.blog/2016-02-01-working-with-submodules/)
