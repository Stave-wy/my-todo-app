import { useEffect, useState, useRef } from 'react'

interface User {
    id: number
    name: string
    email: string | null
    age: number | null
    created_at: string
}

// 邮箱格式验证函数
const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// 用户名验证（长度1-20，只允许中英文、数字、下划线）
const isValidName = (name: string): boolean => {
    if (name.length < 1 || name.length > 20) return false
    // 中英文、数字、下划线
    const nameRegex = /^[a-zA-Z0-9\u4e00-\u9fa5_]+$/
    return nameRegex.test(name)
}

// 请求用户列表
const fetchUsers = async (): Promise<User[]> => {
    const response = await fetch('http://localhost:3000/users')
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data.data
}

// 创建新用户
const createUser = async (name: string, email: string): Promise<User> => {
    const response = await fetch('http://localhost:3000/users', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email }),  // 同时发送 name 和 email
    })
    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data.data
}

function UserList() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [inputName, setInputName] = useState('')
    const [inputEmail, setInputEmail] = useState('')  // 新增邮箱输入
    const [isCreating, setIsCreating] = useState(false)
    const [nameError, setNameError] = useState<string | null>(null)    // 用户名验证错误
    const [emailError, setEmailError] = useState<string | null>(null)  // 邮箱验证错误
    const hasFetched = useRef(false)

    const refreshUsers = () => {
        setLoading(true)
        setError(null)
        fetchUsers()
            .then(setUsers)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
    }

    // 验证表单
    const validateForm = (): boolean => {
        let isValid = true

        // 验证用户名
        if (!inputName.trim()) {
            setNameError('用户名不能为空')
            isValid = false
        } else if (!isValidName(inputName)) {
            setNameError('用户名长度1-20，只能包含中英文、数字、下划线')
            isValid = false
        } else {
            setNameError(null)
        }

        // 验证邮箱
        if (inputEmail.trim() && !isValidEmail(inputEmail)) {
            setEmailError('邮箱格式不正确，例如: user@example.com')
            isValid = false
        } else {
            setEmailError(null)
        }

        return isValid
    }

    // 创建新用户（带验证）
    const handleCreateUser = () => {
        if (!validateForm()) {
            return
        }

        setIsCreating(true)
        createUser(inputName.trim(), inputEmail.trim())
            .then(() => {
                refreshUsers()
                setInputName('')
                setInputEmail('')
                setNameError(null)
                setEmailError(null)
            })
            .catch(err => {
                alert('创建失败: ' + err.message)
            })
            .finally(() => {
                setIsCreating(false)
            })
    }

    // 按回车提交
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !isCreating) {
            handleCreateUser()
        }
    }

    useEffect(() => {
        if (hasFetched.current) return
        hasFetched.current = true
        refreshUsers()
    }, [])

    if (loading) return <div>加载中...</div>
    if (error) return <div>错误: {error} <button onClick={refreshUsers}>重试</button></div>

    return (
        <div>
            {/* 表单区域 */}
            <div style={{
                border: '1px solid #ccc',
                padding: '16px',
                marginBottom: '24px',
                borderRadius: '8px'
            }}>
                <h3>添加新用户</h3>
                
                {/* 用户名输入 */}
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        placeholder="用户名（必填）"
                        value={inputName}
                        onChange={(e) => setInputName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isCreating}
                        style={{
                            width: '100%',
                            padding: '8px',
                            border: nameError ? '1px solid red' : '1px solid #ccc',
                            borderRadius: '4px'
                        }}
                    />
                    {nameError && (
                        <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>
                            {nameError}
                        </div>
                    )}
                </div>

                {/* 邮箱输入 */}
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="email"
                        placeholder="邮箱（可选）"
                        value={inputEmail}
                        onChange={(e) => setInputEmail(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isCreating}
                        style={{
                            width: '100%',
                            padding: '8px',
                            border: emailError ? '1px solid red' : '1px solid #ccc',
                            borderRadius: '4px'
                        }}
                    />
                    {emailError && (
                        <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>
                            {emailError}
                        </div>
                    )}
                </div>

                {/* 按钮区域 */}
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={handleCreateUser}
                        disabled={isCreating}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: isCreating ? '#ccc' : '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: isCreating ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isCreating ? '创建中...' : '添加用户'}
                    </button>
                    {isCreating && (
                        <span style={{ color: '#666', fontSize: '14px' }}>
                            ⏳ 正在提交，请稍候...
                        </span>
                    )}
                </div>
            </div>

            {/* 用户列表区域（不变） */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>用户列表</h2>
                <button onClick={refreshUsers} disabled={loading}>刷新</button>
            </div>

            {users.length === 0 ? (
                <p>暂无用户数据</p>
            ) : (
                <ul>
                    {users.map(user => (
                        <li key={user.id}>
                            {user.name} - {user.email || '无邮箱'} - 年龄: {user.age ?? '未知'}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default UserList