import { useEffect, useState, useRef } from 'react';

interface Task {
    id: number;
    title: string;
    completed: number;
    created_at: string;
}

function TodoList() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const hasFetched = useRef(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValue, setEditValue] = useState('');

    // 获取任务列表
    const fetchTasks = () => {
        if (hasFetched.current) return;
        hasFetched.current = true;

        setLoading(true);
        setError(null);
        fetch('http://localhost:3000/tasks')
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setTasks(data.data);
                } else {
                    setError('获取任务失败');
                }
                setLoading(false);
            })
            .catch(() => {
                setError('网络错误，请检查后端服务');
                setLoading(false);
            });
    };

    // 新增任务
    const handleAddTask = () => {
        const title = inputValue.trim();
        if (!title) {
            alert('请输入任务内容');
            return;
        }

        setIsCreating(true);
        fetch('http://localhost:3000/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setTasks((prev) => [data.data, ...prev]);
                    setInputValue('');
                } else {
                    alert(data.error || '创建失败');
                }
                setIsCreating(false);
            })
            .catch(() => {
                alert('网络错误，请检查后端服务');
                setIsCreating(false);
            });
    };

    // 切换完成状态
    const handleToggleTask = (id: number) => {
        fetch(`http://localhost:3000/tasks/${id}/toggle`, {
            method: 'PATCH',
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setTasks((prev) =>
                        prev.map((task) =>
                            task.id === id ? { ...task, completed: data.data.completed } : task
                        )
                    );
                } else {
                    alert(data.error || '更新失败');
                }
            })
            .catch(() => {
                alert('网络错误，请检查后端服务');
            });
    };

    // 删除任务
    const handleDeleteTask = (id: number) => {
        if (!confirm('确定要删除这个任务吗？')) return;

        fetch(`http://localhost:3000/tasks/${id}`, {
            method: 'DELETE',
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setTasks((prev) => prev.filter((task) => task.id !== id));
                } else {
                    alert(data.error || '删除失败');
                }
            })
            .catch(() => {
                alert('网络错误，请检查后端服务');
            });
    };

    const handleStartEdit = (task: Task) => {
    setEditingId(task.id);
    setEditValue(task.title);
};

const handleSaveEdit = (id: number) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
        alert('标题不能为空');
        return;
    }

    fetch(`http://localhost:3000/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed }),
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.success) {
                setTasks((prev) =>
                    prev.map((task) =>
                        task.id === id ? { ...task, title: data.data.title } : task
                    )
                );
                setEditingId(null);
                setEditValue('');
            } else {
                alert(data.error || '更新失败');
            }
        })
        .catch(() => {
            alert('网络错误，请检查后端服务');
        });
};

const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue('');
};

    // 按回车提交
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !isCreating) {
            handleAddTask();
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.spinner}>⏳</div>
                <p style={styles.loadingText}>加载任务中...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.errorContainer}>
                <p style={styles.errorText}>❌ {error}</p>
                <button onClick={fetchTasks} style={styles.retryButton}>
                    重试
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.appCard}>
                <h1 style={styles.title}>📋 待办清单</h1>

                {/* 添加任务的表单 */}
                <div style={styles.formContainer}>
                    <input
                        type="text"
                        placeholder="输入新任务..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isCreating}
                        style={styles.input}
                    />
                    <button
                        onClick={handleAddTask}
                        disabled={isCreating}
                        style={isCreating ? styles.addButtonDisabled : styles.addButton}
                    >
                        {isCreating ? '添加中...' : '添加'}
                    </button>
                </div>

                {/* 任务列表 */}
                {tasks.length === 0 ? (
                    <p style={styles.emptyText}>🎉 暂无任务，添加一个吧！</p>
                ) : (
                    <ul style={styles.taskList}>
    {tasks.map((task) => (
        <li key={task.id} style={styles.taskCard}>
            <div style={styles.taskContent}>
                {/* 勾选框 */}
                <input
                    type="checkbox"
                    checked={task.completed === 1}
                    onChange={() => handleToggleTask(task.id)}
                    style={styles.checkbox}
                />

                {/* ====== 被替换的部分 ====== */}
                {editingId === task.id ? (
                    <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleSaveEdit(task.id);
                            } else if (e.key === 'Escape') {
                                handleCancelEdit();
                            }
                        }}
                        onBlur={() => handleCancelEdit()}
                        style={{
                            flex: 1,
                            padding: '4px 8px',
                            backgroundColor: '#0f3460',
                            color: '#e0e0e0',
                            border: '1px solid #e94560',
                            borderRadius: '4px',
                            fontSize: '16px',
                            outline: 'none',
                        }}
                        autoFocus
                    />
                ) : (
                    <span
                        style={{
                            ...styles.taskTitle,
                            textDecoration: task.completed === 1 ? 'line-through' : 'none',
                            color: task.completed === 1 ? '#888' : '#e0e0e0',
                            cursor: 'pointer',
                        }}
                        onDoubleClick={() => handleStartEdit(task)}
                    >
                        {task.title}
                    </span>
                )}
                {/* ====== 被替换的部分结束 ====== */}
            </div>

            <button
                onClick={() => handleDeleteTask(task.id)}
                style={styles.deleteButton}
            >
                删除
            </button>
        </li>
    ))}
</ul>
                )}
            </div>
        </div>
    );
}

// ========== 样式对象（集中管理） ==========
const styles = {
    // 外层容器：深色背景，居中
    container: {
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
    },

    // 主卡片
    appCard: {
        maxWidth: '600px',
        width: '100%',
        backgroundColor: '#16213e',
        borderRadius: '16px',
        padding: '32px 24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        border: '1px solid #2a3a6e',
    },

    // 标题
    title: {
        color: '#e0e0e0',
        fontSize: '28px',
        fontWeight: '600',
        margin: '0 0 24px 0',
        textAlign: 'center' as const,
        letterSpacing: '1px',
    },

    // 表单容器（Flexbox 水平排列）
    formContainer: {
        display: 'flex',
        gap: '12px',
        marginBottom: '24px',
    },

    // 输入框
    input: {
        flex: 1,
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1px solid #2a3a6e',
        backgroundColor: '#0f3460',
        color: '#e0e0e0',
        fontSize: '16px',
        outline: 'none',
        transition: 'border-color 0.3s',
    },

    // 添加按钮（启用状态）
    addButton: {
        padding: '12px 24px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#e94560',
        color: 'white',
        fontSize: '16px',
        fontWeight: '500',
        cursor: 'pointer',
        transition: 'background-color 0.3s, transform 0.2s',
    },

    // 添加按钮（禁用状态）
    addButtonDisabled: {
        padding: '12px 24px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#555',
        color: '#999',
        fontSize: '16px',
        fontWeight: '500',
        cursor: 'not-allowed',
    },

    // 任务列表容器
    taskList: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column' as const,
        gap: '10px',
    },

    // 每个任务卡片（Flexbox 水平排列）
    taskCard: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        backgroundColor: '#0f3460',
        borderRadius: '8px',
        border: '1px solid #2a3a6e',
        transition: 'background-color 0.2s, transform 0.2s',
    },

    // 任务左侧内容（checkbox + 标题，Flexbox 水平排列）
    taskContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flex: 1,
        minWidth: 0, // 防止溢出
    },

    // 勾选框
    checkbox: {
        width: '20px',
        height: '20px',
        cursor: 'pointer',
        accentColor: '#e94560',
        flexShrink: 0,
    },

    // 任务标题
    taskTitle: {
        fontSize: '16px',
        transition: 'color 0.3s, text-decoration 0.3s',
        wordBreak: 'break-word' as const,
    },

    // 删除按钮
    deleteButton: {
        padding: '6px 14px',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: '#e94560',
        color: 'white',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'background-color 0.3s',
        flexShrink: 0,
    },

    // 空状态文字
    emptyText: {
        color: '#888',
        textAlign: 'center' as const,
        fontSize: '18px',
        padding: '40px 0',
    },

    // 加载状态容器
    loadingContainer: {
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        display: 'flex',
        flexDirection: 'column' as const,
        justifyContent: 'center',
        alignItems: 'center',
        gap: '16px',
    },

    // 加载图标
    spinner: {
        fontSize: '48px',
        animation: 'spin 1s linear infinite',
    },

    // 加载文字
    loadingText: {
        color: '#e0e0e0',
        fontSize: '18px',
    },

    // 错误容器
    errorContainer: {
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        display: 'flex',
        flexDirection: 'column' as const,
        justifyContent: 'center',
        alignItems: 'center',
        gap: '16px',
    },

    // 错误文字
    errorText: {
        color: '#e94560',
        fontSize: '18px',
    },

    // 重试按钮
    retryButton: {
        padding: '10px 24px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#e94560',
        color: 'white',
        fontSize: '16px',
        cursor: 'pointer',
    },
};

export default TodoList;