# 自动设置tech_share_hono_supabase为submodule的脚本

Write-Host "开始设置tech_share_hono_supabase为submodule..." -ForegroundColor Green

# 检查目录是否存在
if (Test-Path "tech_share_hono_supabase") {
    Write-Host "正在删除现有的tech_share_hono_supabase目录..." -ForegroundColor Yellow
    
    # 尝试删除目录
    try {
        Remove-Item -Path "tech_share_hono_supabase" -Recurse -Force -ErrorAction Stop
        Write-Host "目录删除成功！" -ForegroundColor Green
    }
    catch {
        Write-Host "错误：无法删除目录。可能有文件被占用。" -ForegroundColor Red
        Write-Host "请关闭所有可能打开该目录文件的程序（如VSCode、编辑器等），然后重新运行此脚本。" -ForegroundColor Yellow
        Write-Host "错误详情: $_" -ForegroundColor Red
        exit 1
    }
}

# 添加submodule
Write-Host "正在添加submodule..." -ForegroundColor Yellow
try {
    git submodule add https://github.com/fan240579805/tech_share_hono_supabase.git tech_share_hono_supabase
    Write-Host "Submodule添加成功！" -ForegroundColor Green
}
catch {
    Write-Host "错误：添加submodule失败。" -ForegroundColor Red
    Write-Host "错误详情: $_" -ForegroundColor Red
    exit 1
}

# 提交更改
Write-Host "正在提交更改..." -ForegroundColor Yellow
git add .gitmodules tech_share_hono_supabase
git commit -m "Add tech_share_hono_supabase as submodule"

Write-Host "`n设置完成！" -ForegroundColor Green
Write-Host "现在你可以运行以下命令查看submodule状态：" -ForegroundColor Cyan
Write-Host "  git submodule status" -ForegroundColor White
Write-Host "`n要推送到GitHub，请运行：" -ForegroundColor Cyan
Write-Host "  git remote add origin <your-github-repo-url>" -ForegroundColor White
Write-Host "  git branch -M main" -ForegroundColor White
Write-Host "  git push -u origin main" -ForegroundColor White
