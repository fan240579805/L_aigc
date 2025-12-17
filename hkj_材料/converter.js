const mammoth = require('mammoth');
const TurndownService = require('turndown');
const fs = require('fs').promises;
const path = require('path');

/**
 * 将 docx 文档转换为 Markdown 格式
 * @param {string} docxPath - docx 文件路径
 * @param {string} outputPath - 输出的 md 文件路径（可选）
 * @returns {Promise<string>} 返回转换后的 Markdown 内容
 */
async function convertDocxToMarkdown(docxPath, outputPath = null) {
  try {
    console.log(`开始转换文件: ${docxPath}`);
    
    // 检查文件是否存在
    try {
      await fs.access(docxPath);
    } catch (error) {
      throw new Error(`文件不存在: ${docxPath}`);
    }

    // 确定输出路径
    const finalOutputPath = outputPath || docxPath.replace(/\.docx$/i, '.md');
    const outputDir = path.dirname(finalOutputPath);
    const baseName = path.basename(finalOutputPath, '.md');
    
    // 创建图片存储目录
    const imagesDir = path.join(outputDir, `${baseName}_images`);
    let imageCounter = 0;

    // 使用 mammoth 将 docx 转换为 HTML，并提取图片
    const result = await mammoth.convertToHtml({
      path: docxPath,
      convertImage: mammoth.images.imgElement(function(image) {
        return image.read("base64").then(function(imageBuffer) {
          // 创建图片目录（如果不存在）
          try {
            require('fs').mkdirSync(imagesDir, { recursive: true });
          } catch (e) {
            // 目录已存在，忽略错误
          }
          
          // 生成图片文件名
          imageCounter++;
          const extension = image.contentType.split('/')[1] || 'png';
          const imageName = `image_${imageCounter}.${extension}`;
          const imagePath = path.join(imagesDir, imageName);
          
          // 将 base64 转换为 buffer 并保存图片
          const buffer = Buffer.from(imageBuffer, 'base64');
          require('fs').writeFileSync(imagePath, buffer);
          
          // 使用相对路径
          const relativeImagePath = `./${baseName}_images/${imageName}`;
          
          console.log(`  提取图片: ${imageName}`);
          
          // 返回图片标签，不使用 base64
          return {
            src: relativeImagePath
          };
        });
      })
    });
    
    const html = result.value;
    
    // 输出转换过程中的警告信息
    if (result.messages.length > 0) {
      console.log('\n转换警告:');
      result.messages.forEach(msg => console.log(`  - ${msg.message}`));
    }

    // 使用 turndown 将 HTML 转换为 Markdown
    const turndownService = new TurndownService({
      headingStyle: 'atx',  // 使用 # 风格的标题
      codeBlockStyle: 'fenced',  // 使用 ``` 风格的代码块
      bulletListMarker: '-',  // 使用 - 作为列表标记
      emDelimiter: '*',  // 使用 * 作为斜体标记
      strongDelimiter: '**',  // 使用 ** 作为粗体标记
    });

    // 添加自定义规则处理删除线
    turndownService.addRule('strikethrough', {
      filter: ['del', 's', 'strike'],
      replacement: function(content) {
        return '~~' + content + '~~';
      }
    });

    // 优化图片处理规则 - 确保不使用 base64
    turndownService.addRule('images', {
      filter: 'img',
      replacement: function(content, node) {
        const src = node.getAttribute('src') || '';
        
        // 跳过 base64 图片，只处理文件路径
        if (src.startsWith('data:image')) {
          console.warn('  警告: 检测到 base64 图片，已跳过');
          return '\n\n[图片: base64编码已跳过]\n\n';
        }
        
        const alt = node.getAttribute('alt') || '图片';
        const title = node.getAttribute('title') || '';
        
        // 如果有title，添加到markdown中
        const titlePart = title ? ` "${title}"` : '';
        
        // 在图片前后添加空行，使其更易读
        return '\n\n![' + alt + '](' + src + titlePart + ')\n\n';
      }
    });

    let markdown = turndownService.turndown(html);

    // 优化 Markdown 格式，使其更适合 LLM 阅读
    markdown = optimizeMarkdownForLLM(markdown);

    // 保存 Markdown 文件
    await fs.writeFile(finalOutputPath, markdown, 'utf8');
    console.log(`\n转换成功！Markdown 文件已保存到: ${finalOutputPath}`);
    
    if (imageCounter > 0) {
      console.log(`已提取 ${imageCounter} 张图片到: ${imagesDir}`);
    }

    return markdown;
  } catch (error) {
    console.error('转换失败:', error.message);
    throw error;
  }
}

/**
 * 优化 Markdown 格式，使其更适合大语言模型阅读
 * @param {string} markdown - 原始 Markdown 内容
 * @returns {string} 优化后的 Markdown 内容
 */
function optimizeMarkdownForLLM(markdown) {
  let optimized = markdown;
  
  // 1. 规范化标题间距（标题前后各一个空行）
  optimized = optimized.replace(/\n(#{1,6}\s+.+)\n/g, '\n\n$1\n\n');
  
  // 2. 规范化列表格式（列表前后各一个空行）
  optimized = optimized.replace(/\n([-*+]\s+.+(?:\n[-*+]\s+.+)*)\n/g, '\n\n$1\n\n');
  
  // 3. 规范化段落间距（确保段落之间有空行）
  optimized = optimized.replace(/([^\n])\n([^\n#\-*+>|])/g, '$1\n\n$2');
  
  // 4. 清理多余的空行（最多保留两个连续换行）
  optimized = optimized.replace(/\n{3,}/g, '\n\n');
  
  // 5. 规范化表格格式（表格前后各一个空行）
  optimized = optimized.replace(/\n(\|.+\|(?:\n\|.+\|)+)\n/g, '\n\n$1\n\n');
  
  // 6. 规范化代码块格式（代码块前后各一个空行）
  optimized = optimized.replace(/\n(```[\s\S]*?```)\n/g, '\n\n$1\n\n');
  
  // 7. 清理开头和结尾的空行
  optimized = optimized.trim();
  
  // 8. 确保文件以换行符结尾
  optimized = optimized + '\n';
  
  return optimized;
}

/**
 * 批量转换目录下的所有 docx 文件
 * @param {string} dirPath - 目录路径
 * @param {string} outputDir - 输出目录（可选）
 */
async function convertDirectory(dirPath, outputDir = null) {
  try {
    const files = await fs.readdir(dirPath);
    const docxFiles = files.filter(file => file.toLowerCase().endsWith('.docx'));

    if (docxFiles.length === 0) {
      console.log('未找到 docx 文件');
      return;
    }

    console.log(`找到 ${docxFiles.length} 个 docx 文件\n`);

    for (const file of docxFiles) {
      const inputPath = path.join(dirPath, file);
      const outputPath = outputDir 
        ? path.join(outputDir, file.replace(/\.docx$/i, '.md'))
        : inputPath.replace(/\.docx$/i, '.md');

      await convertDocxToMarkdown(inputPath, outputPath);
      console.log('---\n');
    }

    console.log('所有文件转换完成！');
  } catch (error) {
    console.error('批量转换失败:', error.message);
    throw error;
  }
}

// 命令行使用示例
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
使用方法:
  node converter.js <docx文件路径> [输出md文件路径]
  node converter.js --dir <目录路径> [输出目录路径]

示例:
  # 转换单个文件（自动生成同名 .md 文件）
  node converter.js document.docx
  
  # 转换单个文件并指定输出路径
  node converter.js document.docx output.md
  
  # 批量转换目录下所有 docx 文件
  node converter.js --dir ./documents
  
  # 批量转换并指定输出目录
  node converter.js --dir ./documents ./output
    `);
    
    // 如果当前目录有 docx 文件，提示用户
    const currentDir = process.cwd();
    fs.readdir(currentDir).then(files => {
      const docxFiles = files.filter(f => f.toLowerCase().endsWith('.docx'));
      if (docxFiles.length > 0) {
        console.log('\n当前目录下的 docx 文件:');
        docxFiles.forEach(f => console.log(`  - ${f}`));
        console.log('\n提示: 可以直接运行以下命令转换当前目录的文件:');
        console.log(`  node converter.js --dir .`);
      }
    });
  } else if (args[0] === '--dir') {
    // 批量转换模式
    const dirPath = args[1] || '.';
    const outputDir = args[2] || null;
    convertDirectory(dirPath, outputDir);
  } else {
    // 单文件转换模式
    const inputPath = args[0];
    const outputPath = args[1] || null;
    convertDocxToMarkdown(inputPath, outputPath);
  }
}

// 导出函数供其他模块使用
module.exports = {
  convertDocxToMarkdown,
  convertDirectory
};
