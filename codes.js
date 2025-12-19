// 激活码验证 - 后端API版本
// 由知愈心理测评社原创设计
// 激活码现在存储在服务器端，更加安全

// 调用后端API验证激活码
async function validateCode(code) {
    try {
        const response = await fetch('/api/verify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code: code.trim() })
        });

        const data = await response.json();
        
        if (data.success && data.valid) {
            // 检查激活码的激活状态
            const codeActivationData = JSON.parse(localStorage.getItem('codeActivationData') || '{}');
            const upperCode = code.trim().toUpperCase();
            
            if (codeActivationData[upperCode]) {
                // 激活码已被激活，检查是否在24小时有效期内
                const firstUsedTime = codeActivationData[upperCode];
                const now = Date.now();
                const hoursPassed = (now - firstUsedTime) / (1000 * 60 * 60);
                
                if (hoursPassed >= 24) {
                    // 超过24小时，激活码已永久失效
                    return { 
                        valid: false, 
                        message: '⚠️ 此激活码已过期（有效期24小时）' 
                    };
                } else {
                    // 在24小时内，可以继续使用
                    const hoursRemaining = Math.ceil(24 - hoursPassed);
                    return { 
                        valid: true, 
                        message: `✅ 验证成功（剩余有效期：${hoursRemaining}小时）` 
                    };
                }
            }
            
            // 首次使用，验证成功
            return { valid: true, message: '✅ 验证成功（激活码有效期24小时）' };
        } else {
            return { valid: false, message: data.message || "❌ 激活码无效" };
        }
    } catch (error) {
        console.error('验证失败:', error);
        return { valid: false, message: "❌ 网络错误，请检查连接后重试" };
    }
}

// 记录激活码首次使用时间（从首次使用开始计算24小时有效期）
function markCodeAsUsed(code) {
    const upperCode = code.trim().toUpperCase();
    const codeActivationData = JSON.parse(localStorage.getItem('codeActivationData') || '{}');
    
    // 只在首次使用时记录时间戳
    if (!codeActivationData[upperCode]) {
        codeActivationData[upperCode] = Date.now(); // 记录首次激活时间
        localStorage.setItem('codeActivationData', JSON.stringify(codeActivationData));
    }
}
