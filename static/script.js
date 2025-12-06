// 学生页面 JavaScript

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadAnnouncements();
    setupFilterButtons();
});

// 存储所有公告
let allAnnouncements = [];
let currentFilter = 'all';

// 加载公告
function loadAnnouncements() {
    const loading = document.getElementById('loading');
    const list = document.getElementById('announcementsList');
    const emptyState = document.getElementById('emptyState');

    loading.style.display = 'block';
    list.innerHTML = '';
    emptyState.style.display = 'none';

    // 从后端获取公告
    fetch('/api/announcements')
        .then(response => response.json())
        .then(data => {
            allAnnouncements = data;
            loading.style.display = 'none';
            displayAnnouncements(allAnnouncements);
        })
        .catch(error => {
            console.error('加载失败:', error);
            loading.style.display = 'none';
            emptyState.style.display = 'block';
            emptyState.textContent = '加载失败，请稍后重试';
        });
}

// 显示公告
function displayAnnouncements(announcements) {
    const list = document.getElementById('announcementsList');
    const emptyState = document.getElementById('emptyState');

    console.log('显示公告:', announcements);

    if (!announcements || announcements.length === 0) {
        emptyState.style.display = 'block';
        list.innerHTML = '';
        return;
    }

    emptyState.style.display = 'none';
    list.innerHTML = '';

    announcements.forEach((announcement, index) => {
        const card = createAnnouncementCard(announcement, index);
        list.appendChild(card);
    });
}

// 创建公告卡片
function createAnnouncementCard(announcement, index) {
    const card = document.createElement('div');
    card.className = 'announcement-card';
    card.style.animationDelay = `${index * 0.1}s`;

    const date = new Date(announcement.created_at);
    const formattedDate = formatDate(date);

    card.innerHTML = `
        <div class="category ${announcement.category}">${getCategoryName(announcement.category)}</div>
        <h3>${escapeHtml(announcement.title)}</h3>
        <p>${escapeHtml(announcement.content)}</p>
        <div class="meta">
            <span>发布于 ${formattedDate}</span>
            <span>作者: ${escapeHtml(announcement.author)}</span>
        </div>
    `;

    return card;
}

// 过滤功能
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // 更新按钮状态
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // 更新当前过滤器
            currentFilter = this.dataset.filter;

            // 过滤和显示
            const filtered = currentFilter === 'all'
                ? allAnnouncements
                : allAnnouncements.filter(a => a.category === currentFilter);

            displayAnnouncements(filtered);
        });
    });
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
    const now = new Date();
    const diff = now - date;

    // 不到一小时
    if (diff < 3600000) {
        return `${Math.floor(diff / 60000)} 分钟前`;
    }

    // 不到一天
    if (diff < 86400000) {
        return `${Math.floor(diff / 3600000)} 小时前`;
    }

    // 不到7天
    if (diff < 604800000) {
        return `${Math.floor(diff / 86400000)} 天前`;
    }

    // 显示日期
    return date.toLocaleDateString('zh-CN');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
