// src/Counter.tsx
import { useState } from 'react'

function Counter() {
    // useState 返回：当前值 + 修改该值的函数
    const [count, setCount] = useState(0)

    const increment = () => {
        setCount(count + 1)  // 更新状态
        if(count > 10){
            return
        }
    }

    const decrement = () => {
        setCount(count - 1)
    }

    const reset = () => {
        setCount(0)
    }

    return (
        <div style={{ border: '1px solid #ccc', padding: '16px', margin: '16px 0' }}>
            <h2>计数器</h2>
            <p>当前计数：{count}</p>
            <button onClick={increment}>+1</button>
            <button onClick={decrement}>-1</button>
            <button onClick={reset}>重置</button>
        </div>
    )
}

export default Counter