// 小说接龙游戏 - JavaScript 功能文件

class NovelChain {
    constructor() {
        this.storageKey = 'novelChainData';
        this.adminKey = 'novelChainAdmin';
        this.currentData = this.loadData();
        this.isAdmin = false;
        this.init();
    }

    // 初始化
    init() {
        this.initializeIcons();
        this.bindEvents();
        this.loadInitialData();
        this.render();
    }

    // 初始化Lucide图标
    initializeIcons() {
        lucide.createIcons();
    }

    // 绑定事件
    bindEvents() {
        // 投稿表单
        document.getElementById('submissionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmission();
        });

        // 字符计数
        document.getElementById('storyContent').addEventListener('input', this.updateCharacterCount.bind(this));

        // 管理员登录相关
        document.getElementById('showAdmin').addEventListener('click', this.showAdminLogin.bind(this));
        document.getElementById('modalClose').addEventListener('click', this.hideAdminLogin.bind(this));
        document.getElementById('modalOverlay').addEventListener('click', (e) => {
            if (e.target === document.getElementById('modalOverlay')) {
                this.hideAdminLogin();
            }
        });
        document.getElementById('loginForm').addEventListener('submit', this.handleLogin.bind(this));

        // 管理员操作
        document.getElementById('adminToggle').addEventListener('click', this.toggleAdmin.bind(this));

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAdminLogin();
            }
        });
    }

    // 加载初始数据
    loadInitialData() {
        if (!this.currentData.paragraphs || this.currentData.paragraphs.length === 0) {
            this.currentData = {
                storyTitle: "未知的开始",
                paragraphs: [
                    {
                        id: this.generateId(),
                        content: "这是一个关于一群朋友的故事。他们在一次偶然的机会中，发现了一个古老的图书馆...",
                        author: "故事开始者",
                        timestamp: Date.now()
                    }
                ]
            };
            this.saveData();
        }
    }

    // 处理投稿
    handleSubmission() {
        const authorName = document.getElementById('authorName').value.trim();
        const storyContent = document.getElementById('storyContent').value.trim();

        if (!authorName || !storyContent) {
            this.showToast('请填写完整的投稿信息', 'error');
            return;
        }

        if (storyContent.length < 10) {
            this.showToast('续写内容至少需要10个字符', 'error');
            return;
        }

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.innerHTML;
        
        // 添加加载状态
        submitBtn.classList.add('loading');
        submitBtn.innerHTML = '<span>提交中...</span>';
        submitBtn.disabled = true;

        // 模拟网络延迟
        setTimeout(() => {
            const newParagraph = {
                id: this.generateId(),
                content: storyContent,
                author: authorName,
                timestamp: Date.now()
            };

            this.currentData.paragraphs.push(newParagraph);
            this.saveData();
            this.render();
            this.clearForm();
            this.showToast('投稿成功！', 'success');

            // 恢复按钮状态
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 500);
    }

    // 清除表单
    clearForm() {
        document.getElementById('submissionForm').reset();
        this.updateCharacterCount();
    }

    // 更新字符计数
    updateCharacterCount() {
        const content = document.getElementById('storyContent').value;
        document.getElementById('charCount').textContent = content.length;
    }

    // 删除段落
    deleteParagraph(id) {
        if (!this.isAdmin) {
            this.showToast('您没有权限执行此操作', 'error');
            return;
        }

        if (confirm('确定要删除这个段落吗？此操作不可恢复。')) {
            this.currentData.paragraphs = this.currentData.paragraphs.filter(p => p.id !== id);
            this.saveData();
            this.render();
            this.showToast('已删除', 'success');
        }
    }

    // 显示管理员登录
    showAdminLogin() {
        if (this.isAdmin) {
            this.toggleAdmin();
            return;
        }
        document.getElementById('modalOverlay').style.display = 'flex';
        document.getElementById('adminPassword').focus();
    }

    // 隐藏管理员登录
    hideAdminLogin() {
        document.getElementById('modalOverlay').style.display = 'none';
        document.getElementById('adminPassword').value = '';
    }

    // 处理登录
    handleLogin(e) {
        e.preventDefault();
        const password = document.getElementById('adminPassword').value;

        // 简单密码验证（实际项目中应该使用更安全的方式）
        if (password === 'admin123' || password === 'literature2025') {
            this.isAdmin = true;
            this.hideAdminLogin();
            this.showToast('登录成功', 'success');
            this.toggleAdmin();
        } else {
            this.showToast('密码错误', 'error');
        }
    }

    // 切换管理员模式
    toggleAdmin() {
        const adminSection = document.getElementById('adminSection');
        const adminToggle = document.getElementById('adminToggle');
        const showAdminBtn = document.getElementById('showAdmin');

        if (adminSection.style.display === 'none') {
            adminSection.style.display = 'block';
            adminToggle.innerHTML = '<i data-lucide="settings" class="icon"></i><span>隐藏管理</span>';
            showAdminBtn.style.display = 'none';
            this.renderAdmin();
            this.initializeIcons();
        } else {
            adminSection.style.display = 'none';
            adminToggle.innerHTML = '<i data-lucide="settings" class="icon"></i><span>显示管理</span>';
            showAdminBtn.style.display = 'flex';
        }
    }

    // 渲染小说内容
    render() {
        this.renderStoryTitle();
        this.renderParagraphs();
        if (this.isAdmin) {
            this.renderAdmin();
        }
    }

    // 渲染故事标题
    renderStoryTitle() {
        const storyTitle = document.getElementById('storyTitle');
        storyTitle.textContent = this.currentData.storyTitle || "未知的开始";
    }

    // 渲染故事段落
    renderParagraphs() {
        const container = document.getElementById('paragraphsContainer');
        container.innerHTML = '';

        this.currentData.paragraphs.forEach((paragraph, index) => {
            const paragraphElement = document.createElement('div');
            paragraphElement.className = 'paragraph fade-in';
            paragraphElement.style.animationDelay = `${index * 0.1}s`;
            
            const content = document.createElement('p');
            content.className = 'paragraph-content';
            content.textContent = paragraph.content;
            
            const author = document.createElement('div');
            author.className = 'paragraph-author';
            author.textContent = `—— ${paragraph.author}`;
            
            paragraphElement.appendChild(content);
            paragraphElement.appendChild(author);
            container.appendChild(paragraphElement);
        });
    }

    // 渲染管理后台
    renderAdmin() {
        this.renderAdminStats();
        this.renderAdminList();
    }

    // 渲染管理员统计
    renderAdminStats() {
        const totalParagraphs = this.currentData.paragraphs.length;
        const totalWords = this.currentData.paragraphs.reduce((sum, p) => sum + p.content.length, 0);

        document.getElementById('totalParagraphs').textContent = totalParagraphs;
        document.getElementById('totalWords').textContent = totalWords;
    }

    // 渲染管理员列表
    renderAdminList() {
        const container = document.getElementById('adminList');
        container.innerHTML = '';

        this.currentData.paragraphs.forEach((paragraph, index) => {
            const item = document.createElement('div');
            item.className = 'admin-item fade-in';
            item.style.animationDelay = `${index * 0.05}s`;
            
            const content = document.createElement('div');
            content.className = 'admin-item-content';
            
            const author = document.createElement('div');
            author.className = 'admin-item-author';
            author.textContent = `${paragraph.author} · ${this.formatTime(paragraph.timestamp)}`;
            
            const preview = document.createElement('div');
            preview.className = 'admin-item-preview';
            preview.textContent = paragraph.content;
            
            content.appendChild(author);
            content.appendChild(preview);
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<i data-lucide="trash-2" class="icon"></i><span>删除</span>';
            deleteBtn.addEventListener('click', () => this.deleteParagraph(paragraph.id));
            
            item.appendChild(content);
            item.appendChild(deleteBtn);
            container.appendChild(item);
        });

        this.initializeIcons();
    }

    // 格式化时间
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) {
            return '刚刚';
        } else if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return `${minutes}分钟前`;
        } else if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return `${hours}小时前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    // 显示消息提示
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const toastIcon = toast.querySelector('.toast-icon');
        
        toastMessage.textContent = message;
        
        // 更新图标和颜色
        if (type === 'success') {
            toastIcon.innerHTML = '<i data-lucide="check-circle"></i>';
            toast.querySelector('.toast-content').style.borderLeftColor = 'var(--success-500)';
            toastIcon.style.color = 'var(--success-500)';
        } else if (type === 'error') {
            toastIcon.innerHTML = '<i data-lucide="alert-circle"></i>';
            toast.querySelector('.toast-content').style.borderLeftColor = 'var(--error-500)';
            toastIcon.style.color = 'var(--error-500)';
        } else if (type === 'warning') {
            toastIcon.innerHTML = '<i data-lucide="alert-triangle"></i>';
            toast.querySelector('.toast-content').style.borderLeftColor = 'var(--warning-500)';
            toastIcon.style.color = 'var(--warning-500)';
        }
        
        this.initializeIcons();
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 保存数据到本地存储
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.currentData));
        } catch (e) {
            console.error('保存数据失败:', e);
            this.showToast('保存失败，请检查浏览器存储权限', 'error');
        }
    }

    // 从本地存储加载数据
    loadData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : {
                storyTitle: "未知的开始",
                paragraphs: []
            };
        } catch (e) {
            console.error('加载数据失败:', e);
            return {
                storyTitle: "未知的开始",
                paragraphs: []
            };
        }
    }

    // 导出数据
    exportData() {
        const dataStr = JSON.stringify(this.currentData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `小说接龙_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.json`;
        link.click();
        URL.revokeObjectURL(url);
        this.showToast('数据导出成功', 'success');
    }

    // 导入数据
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.paragraphs && Array.isArray(data.paragraphs)) {
                    this.currentData = data;
                    this.saveData();
                    this.render();
                    this.showToast('数据导入成功', 'success');
                } else {
                    this.showToast('数据格式不正确', 'error');
                }
            } catch (e) {
                this.showToast('文件格式错误', 'error');
            }
        };
        reader.readAsText(file);
    }

    // 重置数据
    resetData() {
        if (confirm('确定要重置所有数据吗？此操作不可恢复！')) {
            this.loadInitialData();
            this.render();
            this.showToast('数据已重置', 'success');
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.novelChain = new NovelChain();
});

// 导出功能到全局作用域，供控制台使用
window.exportData = () => window.novelChain.exportData();
window.importData = (file) => window.novelChain.importData(file);
window.resetData = () => window.novelChain.resetData();