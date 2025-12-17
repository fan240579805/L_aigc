# Docx 转 Markdown 转换器

这是一个简单易用的 Node.js 工具，可以将 Microsoft Word 文档（.docx）转换为 Markdown 格式（.md）。

## 功能特点

- ✅ 支持单个文件转换
- ✅ 支持批量转换目录下所有 docx 文件
- ✅ 保留文档格式（标题、列表、粗体、斜体等）
- ✅ 支持表格转换
- ✅ 自动处理图片和链接
- ✅ 命令行友好

## 安装依赖

首先确保已安装 Node.js（建议 v14 或更高版本），然后运行：

```bash
npm install
```

这将安装以下依赖：
- `mammoth`: 用于将 docx 转换为 HTML
- `turndown`: 用于将 HTML 转换为 Markdown

## 使用方法

### 1. 转换单个文件

```bash
# 自动生成同名 .md 文件
node converter.js document.docx

# 指定输出文件名
node converter.js document.docx output.md
```

### 2. 批量转换目录

```bash
# 转换当前目录下所有 docx 文件
node converter.js --dir .

# 转换指定目录
node converter.js --dir ./documents

# 转换并指定输出目录
node converter.js --dir ./documents ./output
```

### 3. 在代码中使用

```javascript
const { convertDocxToMarkdown, convertDirectory } = require('./converter');

// 转换单个文件
async function example1() {
  const markdown = await convertDocxToMarkdown('input.docx', 'output.md');
  console.log(markdown);
}

// 批量转换
async function example2() {
  await convertDirectory('./documents', './output');
}
```

## 示例

假设您有一个名为 `社交沟通《我是小主人》公开课12.18 教学设计.docx` 的文件，运行：

```bash
node converter.js "社交沟通《我是小主人》公开课12.18 教学设计.docx"
```

将会生成 `社交沟通《我是小主人》公开课12.18 教学设计.md` 文件。

## 支持的格式

转换器会保留以下格式：

- **标题** (H1-H6)
- **粗体** 和 *斜体*
- ~~删除线~~
- 有序列表和无序列表
- 表格
- 链接
- 代码块
- 引用

## 注意事项

1. 复杂的格式可能无法完美转换
2. 图片会被转换为链接引用，但图片文件本身需要单独处理
3. 某些 Word 特有的格式（如批注、修订等）会丢失
4. 建议转换后检查并手动调整格式

## 故障排除

### 问题：找不到模块

```bash
npm install
```

### 问题：文件路径包含空格

使用引号包裹文件路径：

```bash
node converter.js "my document.docx"
```

### 问题：转换后格式不正确

这通常是因为原始 docx 文件使用了复杂的格式。建议：
1. 简化原始文档的格式
2. 转换后手动调整 Markdown 文件

## 许可证

MIT
