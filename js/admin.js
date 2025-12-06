// 教师管理页面 JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // 检查是否登录
    checkAuth();

    // 加载已发布的公告
    loadPublishedAnnouncements();

    // 表单提交
    const form = document.getElementById('publishForm');
    form.addEventListener('submit', publishAnnouncement);
});

// 检查认证
function checkAuth() {
    // 检查是否有 token（实际项目中会验证）
    const token = localStorage.getItem('teacher_token');
    if (!token) {
        // 可以重定向到登录页面
        console.log('需要登录');
    }
}

// 发布公告
function publishAnnouncement(e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const content = document.getElementById('content').value.trim();

    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }

    const data = {
        title,
        category,
        content,
        author: localStorage.getItem('teacher_name') || '教师'
    };

    // 发送到后端
    fetch('/api/announcements', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + (localStorage.getItem('teacher_token') || '')
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (response.ok) {
            // 清空表单
            document.getElementById('publishForm').reset();
            // 重新加载列表
            loadPublishedAnnouncements();
            alert('公告发布成功！');
        } else {
            alert('发布失败，请检查网络或联系管理员');
        }
    })
    .catch(error => {
        console.error('错误:', error);
        alert('发布失败');
    });
}

// 加载已发布的公告
function loadPublishedAnnouncements() {
    const list = document.getElementById('publishedList');
    list.innerHTML = '<p style="text-align: center; color: #999;">加载中...</p>';

    fetch('/api/announcements?author_only=true', {
        headers: {
            'Authorization': 'Bearer ' + (localStorage.getItem('teacher_token') || '')
        }
    })
    .then(response => response.json())
    .then(data => {
        list.innerHTML = '';

        if (data.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: #999;">您还没有发布任何公告</p>';
            return;
        }

        data.forEach(announcement => {
            const item = createPublishedItem(announcement);
            list.appendChild(item);
        });
    })
    .catch(error => {
        console.error('加载失败:', error);
        list.innerHTML = '<p style="text-align: center; color: #e74c3c;">加载失败</p>';
    });
}

// 创建已发布项目
function createPublishedItem(announcement) {
    const item = document.createElement('div');
    item.className = 'published-item';

    const date = new Date(announcement.created_at);
    const formattedDate = formatDate(date);

    item.innerHTML = `
        <div class="published-item-info">
            <h3>${escapeHtml(announcement.title)}</h3>
            <div class="meta">
                <span>分类: ${getCategoryName(announcement.category)}</span>
                <span> | 发布时间: ${formattedDate}</span>
            </div>
        </div>
        <div class="published-item-actions">
            <button class="btn btn-danger" onclick="deleteAnnouncement(${announcement.id})">删除</button>
        </div>
    `;

    return item;
}

// 删除公告
function deleteAnnouncement(id) {
    if (!confirm('确定要删除这条公告吗？')) {
        return;
    }

    fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': 'Bearer ' + (localStorage.getItem('teacher_token') || '')
        }
    })
    .then(response => {
        if (response.ok) {
            loadPublishedAnnouncements();
            alert('删除成功');
        } else {
            alert('删除失败');
        }
    })
    .catch(error => {
        console.error('错误:', error);
        alert('删除失败');
    });
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        localStorage.removeItem('teacher_token');
        localStorage.removeItem('teacher_name');
        window.location.href = '/';
    }
}

// 辅助函数
function getCategoryName(category) {
    const names = {
        'notice': '通知',
        'event': '活动',
        'news': '新闻'
    };
    return names[category] || category;
}

function formatDate(date) {
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
