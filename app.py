"""
学校信息平台 - Flask 后端应用
一个简单的公告管理系统，包括学生查看和教师发布功能
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import sqlite3
import json
from datetime import datetime
import os
from werkzeug.security import generate_password_hash, check_password_hash
import jwt

# 获取项目根目录
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, 
    template_folder=os.path.join(BASE_DIR, 'templates'),
    static_folder=os.path.join(BASE_DIR, 'static'),
    static_url_path='/static')
CORS(app)

# 配置
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['DATABASE'] = 'school_info.db'

# ===== 数据库初始化 =====

def get_db():
    """获取数据库连接"""
    db = sqlite3.connect(app.config['DATABASE'])
    db.row_factory = sqlite3.Row
    return db

def init_db():
    """初始化数据库"""
    db = get_db()
    cursor = db.cursor()

    # 创建公告表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            category TEXT NOT NULL,
            author TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 创建教师用户表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS teachers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    db.commit()
    db.close()

# 初始化数据库
if not os.path.exists(app.config['DATABASE']):
    init_db()

# ===== API 路由 =====

@app.route('/')
def index():
    """学生页面"""
    return render_template('index.html')

@app.route('/admin')
def admin():
    """教师管理页面"""
    return render_template('admin.html')

@app.route('/api/announcements', methods=['GET'])
def get_announcements():
    """获取公告列表 (学生可见)"""
    try:
        db = get_db()
        cursor = db.cursor()

        # 查询所有已发布的公告，按时间倒序
        cursor.execute('''
            SELECT id, title, content, category, author, created_at
            FROM announcements
            ORDER BY created_at DESC
        ''')

        announcements = []
        for row in cursor.fetchall():
            announcements.append({
                'id': row['id'],
                'title': row['title'],
                'content': row['content'],
                'category': row['category'],
                'author': row['author'],
                'created_at': row['created_at']
            })

        db.close()
        return jsonify(announcements), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/announcements', methods=['POST'])
def create_announcement():
    """创建公告 (教师专用)"""
    try:
        # 验证 token
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        if not token:
            return jsonify({'error': '需要认证'}), 401

        data = request.get_json()

        # 验证数据
        if not data.get('title') or not data.get('content') or not data.get('category'):
            return jsonify({'error': '标题、内容和分类不能为空'}), 400

        # 验证分类
        if data['category'] not in ['notice', 'event', 'news']:
            return jsonify({'error': '无效的分类'}), 400

        db = get_db()
        cursor = db.cursor()

        # 插入数据
        cursor.execute('''
            INSERT INTO announcements (title, content, category, author)
            VALUES (?, ?, ?, ?)
        ''', (
            data['title'],
            data['content'],
            data['category'],
            data.get('author', '教师')
        ))

        db.commit()
        announcement_id = cursor.lastrowid
        db.close()

        return jsonify({
            'id': announcement_id,
            'message': '公告发布成功'
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/announcements/<int:announcement_id>', methods=['DELETE'])
def delete_announcement(announcement_id):
    """删除公告 (教师专用)"""
    try:
        # 验证 token
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        if not token:
            return jsonify({'error': '需要认证'}), 401

        db = get_db()
        cursor = db.cursor()

        # 删除公告
        cursor.execute('DELETE FROM announcements WHERE id = ?', (announcement_id,))
        db.commit()

        if cursor.rowcount == 0:
            return jsonify({'error': '公告不存在'}), 404

        db.close()
        return jsonify({'message': '删除成功'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/register', methods=['POST'])
def register():
    """教师注册"""
    try:
        data = request.get_json()

        # 验证数据
        if not data.get('username') or not data.get('password') or not data.get('name'):
            return jsonify({'error': '用户名、密码和姓名不能为空'}), 400

        db = get_db()
        cursor = db.cursor()

        # 检查用户是否已存在
        cursor.execute('SELECT id FROM teachers WHERE username = ?', (data['username'],))
        if cursor.fetchone():
            return jsonify({'error': '用户名已存在'}), 400

        # 创建用户
        hashed_password = generate_password_hash(data['password'])
        cursor.execute('''
            INSERT INTO teachers (username, password, name)
            VALUES (?, ?, ?)
        ''', (data['username'], hashed_password, data['name']))

        db.commit()
        db.close()

        return jsonify({'message': '注册成功'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """教师登录"""
    try:
        data = request.get_json()

        # 验证数据
        if not data.get('username') or not data.get('password'):
            return jsonify({'error': '用户名和密码不能为空'}), 400

        db = get_db()
        cursor = db.cursor()

        # 查找用户
        cursor.execute('SELECT id, password, name FROM teachers WHERE username = ?', (data['username'],))
        teacher = cursor.fetchone()
        db.close()

        if not teacher or not check_password_hash(teacher['password'], data['password']):
            return jsonify({'error': '用户名或密码错误'}), 401

        # 生成 token
        token = jwt.encode({
            'user_id': teacher['id'],
            'username': data['username'],
            'name': teacher['name']
        }, app.config['SECRET_KEY'], algorithm='HS256')

        return jsonify({
            'token': token,
            'name': teacher['name']
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ===== 错误处理 =====

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': '页面不存在'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': '服务器错误'}), 500

# ===== 启动应用 =====

if __name__ == '__main__':
    # 创建或清空数据库（开发环境）
    init_db()

    print('=' * 50)
    print('学校信息平台 - 启动中...')
    print('=' * 50)
    
    # 从环境变量读取端口（Render 会设置 PORT）
    import os
    port = int(os.environ.get('PORT', 5000))
    
    print(f'学生页面: http://localhost:{port}/')
    print(f'教师后台: http://localhost:{port}/admin')
    print('=' * 50)

    # 在生产环境禁用调试模式
    debug_mode = os.environ.get('FLASK_ENV') != 'production'
    
    # 在云平台上需要监听 0.0.0.0
    app.run(debug=debug_mode, host='0.0.0.0', port=port)
