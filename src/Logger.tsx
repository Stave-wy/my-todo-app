// src/Logger.tsx
import { useEffect, useState } from 'react'

interface User {
    id: number
    name: string
    email: string | null
    age: number | null
    created_at: string
}

function Logger() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        // 组件挂载时执行
        console.log('Logger 组件已挂载，开始请求数据...')

        // 使用 fetch 请求后端 API
        fetch('http://localhost:3000/users')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`)
                }
                return response.json()
            })
            .then(data => {
                console.log('获取到的用户数据:', data)
                setUsers(data.data || [])  // 根据你的 API 返回结构
                setLoading(false)
            })
            .catch(err => {
                console.error('请求失败:', err)
                setError(err.message)
                setLoading(false)
            })

        // 可选：返回清理函数
        return () => {
            console.log('Logger 组件即将卸载，清理工作...')
        }
    }, [])  // 空数组表示只在组件挂载时执行一次

    if (loading) {
        return <div>加载中...</div>
    }

    if (error) {
        return <div>错误: {error}</div>
    }

    return (
        <div>
            <h3>用户列表（从后端获取）</h3>
            {users.length === 0 ? (
                <p>暂无用户数据</p>
            ) : (
                <ul>
                    {users.map((user: User) => (
                        <li key={user.id}>
                            {user.name} - {user.email || '无邮箱'} - 年龄: {user.age ?? '未知'}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default Logger