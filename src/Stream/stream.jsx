import React, { useState, useEffect, useRef } from 'react';

const StreamingText = ({
                           text,
                           speed = 50,  // 打字速度，毫秒/字符
                           onComplete = () => {},  // 完成时的回调
                           className = ""  // 自定义类名
                       }) => {
    // 状态管理
    const [displayedText, setDisplayedText] = useState('');
    const [isPaused, setIsPaused] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    // 定时器引用
    const timerRef = useRef(null);

    // 处理打字逻辑
    useEffect(() => {
        // 如果已经完成或者被暂停，则不执行
        if (isComplete || isPaused) return;

        // 如果已经显示完所有文本，触发完成回调
        if (currentIndex >= text.length) {
            setIsComplete(true);
            onComplete();
            return;
        }

        // 设置定时器，逐字显示文本
        timerRef.current = setTimeout(() => {
            setDisplayedText(prev => prev + text[currentIndex]);
            setCurrentIndex(prev => prev + 1);
        }, speed);

        // 清理函数，组件卸载或依赖变化时清除定时器
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [currentIndex, isPaused, isComplete, text, speed, onComplete]);

    // 控制函数
    const togglePause = () => {
        setIsPaused(prev => !prev);
    };

    const restart = () => {
        setDisplayedText('');
        setCurrentIndex(0);
        setIsPaused(false);
        setIsComplete(false);
    };

    return (
        <div className={`streaming-text-container ${className}`} style={{
            padding: '1rem',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            minHeight: '60px',
            backgroundColor: '#f9f9f9',
            position: 'relative'
        }}>
            {/* 显示的文本 */}
            <div className="streaming-text" style={{
                fontSize: '16px',
                lineHeight: '1.6',
                color: '#333'
            }}>
                {displayedText}
                {/* 打字光标 */}
                {!isComplete && !isPaused && (
                    <span style={{
                        display: 'inline-block',
                        width: '8px',
                        height: '16px',
                        backgroundColor: '#333',
                        marginLeft: '2px',
                        animation: 'blink 1s step-end infinite'
                    }}>
            <style jsx global>{`
              @keyframes blink {
                from, to { opacity: 1; }
                50% { opacity: 0; }
              }
            `}</style>
          </span>
                )}
            </div>

            {/* 控制按钮 */}
            <div className="controls" style={{
                marginTop: '1rem',
                display: 'flex',
                gap: '0.5rem'
            }}>
                <button
                    onClick={togglePause}
                    style={{
                        padding: '6px 12px',
                        border: 'none',
                        borderRadius: '4px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    {isPaused ? '继续' : '暂停'}
                </button>

                <button
                    onClick={restart}
                    style={{
                        padding: '6px 12px',
                        border: 'none',
                        borderRadius: '4px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    重新开始
                </button>
            </div>
        </div>
    );
};

export default StreamingText;
