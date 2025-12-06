# 学校信息平台 - School Information Platform

一个现代化的学校信息发布系统，教师可以在后台发布公告，学生可以在网页上查看最新的校园信息。

## 功能特性

### 学生功能
- 🎓 查看所有公告
- 🔍 按分类过滤（通知、活动、新闻）
- ⏰ 显示公告发布时间
- 📱 响应式设计，支持手机/平板/电脑
- ✨ 流畅的动画效果

### 教师功能
- 📝 发布新公告
- 🏷️ 设置公告分类
- 📋 管理已发布的公告
- 🗑️ 删除公告
- 🔐 安全登录系统

## 项目结构

```
schoolifmt/
├── app.py                 # Python Flask 后端应用
├── requirements.txt       # Python 依赖
├── templates/             # HTML 页面
│   ├── index.html         # 学生主页
│   └── admin.html         # 教师后台
├── css/                   # 样式文件
│   └── style.css          # 所有页面的样式
├── js/                    # JavaScript 文件
│   ├── script.js          # 学生页面脚本
│   └── admin.js           # 教师页面脚本
└── .github/
    └── copilot-instructions.md  # AI 代理指南
```

## 快速开始

### 环境要求
- Python 3.8 或更高版本
- pip（Python 包管理器）
- 现代浏览器

### 安装步骤

1. **克隆或下载项目**
   ```bash
   cd c:\Users\johns\Desktop\schoolifmt
   ```

2. **创建虚拟环境（推荐）**
   ```bash
   python -m venv venv
   ```

3. **激活虚拟环境**
   - Windows:
   ```bash
   venv\Scripts\activate
   ```
   - Mac/Linux:
   ```bash
   source venv/bin/activate
   ```

4. **安装依赖**
   ```bash
   pip install -r requirements.txt
   ```

5. **运行应用**
   ```bash
   python app.py
   ```

6. **打开浏览器**
   - 学生页面: http://localhost:5000/
   - 教师后台: http://localhost:5000/admin

## 使用指南

### 学生使用流程

1. 打开学生页面 (http://localhost:5000/)
2. 查看所有公告列表
3. 点击分类按钮过滤公告
4. 查看公告的标题、内容和发布时间

### 教师使用流程

1. 打开教师后台 (http://localhost:5000/admin)
2. 在"发布新公告"表单中填写：
   - 标题
   - 分类（通知/活动/新闻）
   - 内容
3. 点击"发布公告"按钮
4. 在下方列表中查看已发布的公告
5. 可以点击"删除"按钮删除公告

## 技术栈

### 前端
- **HTML5** - 页面结构
- **CSS3** - 现代样式和动画
- **JavaScript** - 交互和 API 通信

### 后端
- **Python 3** - 编程语言
- **Flask** - Web 框架
- **SQLite** - 数据库
- **JWT** - 身份验证

### 设计
- **现代化**: 简洁的配色方案（黑、白、蓝）
- **响应式**: 自动适配各种屏幕尺寸
- **动画**: 流畅的过渡和动画效果

## API 接口

### 获取公告列表
```
GET /api/announcements
响应: [{id, title, content, category, author, created_at}, ...]
```

### 创建公告
```
POST /api/announcements
请求头: Authorization: Bearer <token>
请求体: {title, content, category, author}
响应: {id, message}
```

### 删除公告
```
DELETE /api/announcements/<id>
请求头: Authorization: Bearer <token>
响应: {message}
```

### 教师登录
```
POST /api/auth/login
请求体: {username, password}
响应: {token, name}
```

### 教师注册
```
POST /api/auth/register
请求体: {username, password, name}
响应: {message}
```

## 开发建议

### 改进想法
1. **添加搜索功能** - 帮助学生快速找到公告
2. **添加评论功能** - 学生可以对公告进行讨论
3. **添加用户头像** - 让教师有更个性化的身份
4. **发送邮件通知** - 在发布新公告时通知学生
5. **富文本编辑器** - 支持格式化内容
6. **数据导出** - 导出公告为 PDF 或 Excel
7. **暗色主题** - 支持深色模式
8. **多语言支持** - 支持多种语言

### 安全建议
1. ⚠️ 改变 `app.config['SECRET_KEY']` 的值
2. 添加更严格的身份验证
3. 实现速率限制防止滥用
4. 验证所有用户输入
5. 使用 HTTPS（生产环境）
6. 定期备份数据库

## 常见问题

**Q: 如何添加更多教师？**
A: 教师可以通过注册 API 自己创建账户，或通过数据库直接添加。

**Q: 如何修改颜色方案？**
A: 编辑 `css/style.css` 文件中的颜色变量。

**Q: 数据存储在哪里？**
A: 数据存储在 SQLite 数据库文件 `school_info.db` 中。

**Q: 可以在手机上使用吗？**
A: 是的！所有页面都是响应式设计，支持手机浏览。

## 许可证

这是一个个人项目，可自由使用和修改。

## 联系方式

如有问题或建议，欢迎反馈！

---

祝编程愉快！ 🚀
