// src/Hello.tsx

// 定义 Props 的类型（TypeScript 语法）
interface HelloProps {
    name: string
}

// 函数组件：接收 props，返回 JSX
function Hello({ name }: HelloProps) {
    return <h1>Hello, {name}!</h1>
}

export default Hello