# SFIT Editor 插件功能测试指南

## 测试步骤

要测试这个VSCode插件是否正确实现了您要求的功能，请按以下步骤操作：

### 1. 安装插件
- 将整个 `/workspace/sfit-editor` 文件夹打包成VSIX文件，或直接在VSCode中加载为未打包的扩展
- 在VSCode中按 `Ctrl+Shift+P` 打开命令面板
- 输入 "Developer: Install Extension from Location..." 并选择 `/workspace/sfit-editor` 目录

### 2. 验证功能

#### 2.1 文件关联测试
- 创建一个新文件，命名为 `test.sfit`
- 验证VSCode是否自动将其识别为SFIT文件类型
- 检查是否有XML语法高亮

#### 2.2 自定义编辑器测试
- 打开 `example.sfit` 文件
- 验证是否自动打开可视化编辑器
- 界面应包含：
  - 左侧面板：XML编辑器
  - 右侧面板：可视化树状预览

#### 2.3 实时同步测试
- 在XML编辑器中修改内容
- 验证右侧可视化预览是否实时更新
- 在可视化界面中进行操作（如添加元素）
- 验证XML编辑器是否相应更新

#### 2.4 XML解析功能测试
- 在XML编辑器中输入有效的XML
- 点击 "Parse XML" 按钮
- 验证可视化预览是否正确显示XML结构

#### 2.5 格式化功能测试
- 在XML编辑器中输入未格式化的XML
- 点击 "Format XML" 按钮
- 验证XML是否被正确格式化

#### 2.6 添加元素功能测试
- 点击 "Add Element" 按钮
- 验证是否在XML中添加了新元素

### 3. 预期结果

如果插件正确实现，您应该能够：
1. 打开和编辑 `.sfit` 文件
2. 看到XML语法高亮
3. 在可视化编辑器中看到双面板界面
4. 两个面板之间实时同步更新
5. 正确解析XML结构并以树状形式显示
6. 使用界面上的按钮进行XML格式化和元素添加

### 4. 技术验证

插件代码包含以下关键组件：
- `package.json` - 声明自定义编辑器和文件关联
- `src/extension.ts` - 实现自定义编辑器提供者
- `syntaxes/sfit.json` - 定义XML语法高亮规则
- `language-configuration.json` - 配置语言行为
- `out/extension.js` - 编译后的JavaScript代码

该插件针对您的需求实现了完整的.sfit文件可视化编辑功能，将XML数据以可视化方式呈现，便于用户编辑和理解。