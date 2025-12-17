# 将tech_share_hono_supabase转换为Submodule的步骤

由于tech_share_hono_supabase目录当前被占用（可能是编辑器打开了相关文件），需要手动完成以下步骤：

## 步骤1：关闭占用文件的程序
请关闭所有可能打开tech_share_hono_supabase目录下文件的程序（如VSCode、编辑器等）。

## 步骤2：备份（可选）
如果担心数据丢失，可以先备份该目录：
```bash
# 在aigc目录外创建备份
cp -r tech_share_hono_supabase ../tech_share_hono_supabase_backup
```

## 步骤3：删除现有目录
```bash
cd e:\workspace\myself\aigc
Remove-Item -Path "tech_share_hono_supabase" -Recurse -Force
```

## 步骤4：添加为submodule
```bash
git submodule add https://github.com/fan240579805/tech_share_hono_supabase.git tech_share_hono_supabase
```

## 步骤5：提交更改
```bash
git add .
git commit -m "Initial commit: Setup monorepo with submodule"
```

## 步骤6：推送到GitHub
```bash
# 在GitHub上创建新仓库后
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

## 验证
完成后，运行以下命令验证：
```bash
git submodule status
```

应该看到tech_share_hono_supabase的commit hash和路径。
