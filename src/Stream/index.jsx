import React, { useState, useRef, useEffect, useCallback } from 'react';
import AutoSizer from 'react-virtualized-auto-sizer';
import { List } from 'react-window';
import './index.css';
// 定义状态常量
const STATUS = {
    IDLE: 'idle',           // 空闲状态
    CONNECTING: 'connecting', // 连接中
    STREAMING: 'streaming',  // 流式传输中
    PAUSED: 'paused',        // 暂停
    DONE: 'done',            // 完成
    ERROR: 'error'           // 错误
};

const StreamingWithVirtualScroll = ({ streamUrl }) => {
    // 状态管理
    const [status, setStatus] = useState(STATUS.IDLE);
    const [content, setContent] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [autoScroll, setAutoScroll] = useState(true); // 自动滚动到底部

    // 引用
    const eventSourceRef = useRef(null);       // EventSource实例
    const updateTimerRef = useRef(null);       // 防抖定时器
    const pendingContentRef = useRef('');      // 待合并的内容
    const listRef = useRef(null);              // 虚拟列表引用
    const lastScrollTopRef = useRef(0);        // 记录上次滚动位置

    /**
     * 防抖处理内容更新，避免高频DOM更新
     * 每50ms合并一次更新，平衡实时性和性能
     */
    const debouncedContentUpdate = useCallback((chunk) => {
        pendingContentRef.current += chunk;

        if (!updateTimerRef.current) {
            updateTimerRef.current = setTimeout(() => {
                // 合并更新并清除定时器
                setContent(prev => prev + pendingContentRef.current);
                pendingContentRef.current = '';
                updateTimerRef.current = null;

                // 自动滚动到底部（如果开启）
                if (autoScroll && listRef.current) {
                    const lineCount = content.split('\n').length + pendingContentRef.current.split('\n').length;
                    listRef.current.scrollToItem(lineCount);
                }
            }, 50);
        }
    }, [autoScroll, content]);

    /**
     * 开始流式传输
     */
    const startStreaming = useCallback(() => {
        // 仅在空闲、完成或错误状态下允许开始
        if (![STATUS.IDLE, STATUS.DONE, STATUS.ERROR].includes(status)) return;

        // 重置状态
        setStatus(STATUS.CONNECTING);
        setContent('');
        setErrorMsg('');
        pendingContentRef.current = '';

        // 关闭可能存在的旧连接
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
        }

        // 创建新的EventSource连接
        try {
            eventSourceRef.current = new EventSource(streamUrl);

            // 连接成功回调
            eventSourceRef.current.onopen = () => {
                setStatus(STATUS.STREAMING);
            };

            // 接收数据回调
            eventSourceRef.current.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.done) {
                        // 流结束
                        setStatus(STATUS.DONE);
                        eventSourceRef.current.close();
                    } else if (data.content) {
                        // 处理新内容
                        debouncedContentUpdate(data.content);
                    } else if (data.error) {
                        // 处理错误信息
                        setErrorMsg(data.error);
                        setStatus(STATUS.ERROR);
                        eventSourceRef.current.close();
                    }
                } catch (parseError) {
                    setErrorMsg(`数据解析错误: ${parseError.message}`);
                    setStatus(STATUS.ERROR);
                    eventSourceRef.current.close();
                }
            };

            // 连接错误回调
            eventSourceRef.current.onerror = (error) => {
                setErrorMsg(`连接错误: ${error.message || '未知错误'}`);
                setStatus(STATUS.ERROR);
                eventSourceRef.current.close();
            };

            // 连接关闭回调
            eventSourceRef.current.onclose = () => {
                if (status === STATUS.STREAMING) {
                    setStatus(STATUS.DONE);
                }
            };
        } catch (initError) {
            setErrorMsg(`初始化失败: ${initError.message}`);
            setStatus(STATUS.ERROR);
        }
    }, [status, streamUrl, debouncedContentUpdate]);

    /**
     * 暂停流式传输
     */
    const pauseStreaming = useCallback(() => {
        if (status === STATUS.STREAMING && eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
            setStatus(STATUS.PAUSED);

            // 处理剩余的待更新内容
            if (pendingContentRef.current) {
                setContent(prev => prev + pendingContentRef.current);
                pendingContentRef.current = '';
            }
            if (updateTimerRef.current) {
                clearTimeout(updateTimerRef.current);
                updateTimerRef.current = null;
            }
        }
    }, [status]);

    /**
     * 继续流式传输（需要后端支持断点续传）
     */
    const resumeStreaming = useCallback(() => {
        if (status === STATUS.PAUSED) {
            // 构建续传URL（假设后端支持contentLength参数）
            const resumeUrl = `${streamUrl}?contentLength=${content.length}`;
            setStatus(STATUS.CONNECTING);

            try {
                eventSourceRef.current = new EventSource(resumeUrl);

                eventSourceRef.current.onopen = () => {
                    setStatus(STATUS.STREAMING);
                };

                eventSourceRef.current.onmessage = (event) => {
                    try {
                        const data = JSON.parse(event.data);
                        if (data.done) {
                            setStatus(STATUS.DONE);
                            eventSourceRef.current.close();
                        } else if (data.content) {
                            debouncedContentUpdate(data.content);
                        }
                    } catch (e) {
                        setErrorMsg(`数据解析错误: ${e.message}`);
                        setStatus(STATUS.ERROR);
                        eventSourceRef.current.close();
                    }
                };

                eventSourceRef.current.onerror = (error) => {
                    setErrorMsg(`连接错误: ${error.message || '未知错误'}`);
                    setStatus(STATUS.ERROR);
                    eventSourceRef.current.close();
                };
            } catch (e) {
                setErrorMsg(`续传失败: ${e.message}`);
                setStatus(STATUS.ERROR);
            }
        }
    }, [status, streamUrl, content.length, debouncedContentUpdate]);

    /**
     * 停止流式传输并重置
     */
    const stopStreaming = useCallback(() => {
        // 关闭连接
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
        // 清除定时器
        if (updateTimerRef.current) {
            clearTimeout(updateTimerRef.current);
            updateTimerRef.current = null;
            // 处理剩余内容
            if (pendingContentRef.current) {
                setContent(prev => prev + pendingContentRef.current);
                pendingContentRef.current = '';
            }
        }
        // 重置状态
        setStatus(STATUS.IDLE);
    }, []);

    /**
     * 处理滚动事件，判断是否需要关闭自动滚动
     */
    const handleScroll = useCallback(({ scrollTop }) => {
        lastScrollTopRef.current = scrollTop;

        // 当用户手动滚动时，关闭自动滚动
        const list = listRef.current;
        if (list && autoScroll) {
            const totalHeight = list.getTotalSize();
            const visibleHeight = list.props.height;
            // 如果滚动位置不在底部附近（50px内），关闭自动滚动
            if (scrollTop + visibleHeight < totalHeight - 50) {
                setAutoScroll(false);
            }
        }
    }, [autoScroll]);

    /**
     * 组件卸载时清理资源
     */
    useEffect(() => {
        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
            if (updateTimerRef.current) {
                clearTimeout(updateTimerRef.current);
            }
        };
    }, []);

    // 将内容按行分割，用于虚拟滚动
    const lines = content.split('\n');
    // 计算总行数（包括未合并的pending内容）
    const totalLines = lines.length + pendingContentRef.current.split('\n').length;

    /**
     * 渲染单行内容
     */
    const renderLine = ({ index, style }) => {
        // 处理最后一行可能包含的未合并内容
        if (index === lines.length - 1 && pendingContentRef.current) {
            return (
                <div style={style} className="stream-line">
                    {lines[index]}{pendingContentRef.current.split('\n')[0]}
                </div>
            );
        }
        return (
            <div style={style} className="stream-line">
                {lines[index] || ''}
            </div>
        );
    };

    /**
     * 获取当前状态的显示文本
     */
    const getStatusText = () => {
        switch (status) {
            case STATUS.IDLE: return '就绪';
            case STATUS.CONNECTING: return '连接中...';
            case STATUS.STREAMING: return '接收中...';
            case STATUS.PAUSED: return '已暂停';
            case STATUS.DONE: return '已完成';
            case STATUS.ERROR: return `错误: ${errorMsg}`;
            default: return '';
        }
    };

    return (
        <div className="stream-container">
            {/* 控制区域 */}
            <div className="stream-controls">
                <button
                    onClick={startStreaming}
                    disabled={![STATUS.IDLE, STATUS.DONE, STATUS.ERROR].includes(status)}
                    className="control-btn start-btn"
                >
                    开始
                </button>

                <button
                    onClick={pauseStreaming}
                    disabled={status !== STATUS.STREAMING}
                    className="control-btn pause-btn"
                >
                    暂停
                </button>

                <button
                    onClick={resumeStreaming}
                    disabled={status !== STATUS.PAUSED}
                    className="control-btn resume-btn"
                >
                    继续
                </button>

                <button
                    onClick={stopStreaming}
                    disabled={status === STATUS.IDLE}
                    className="control-btn stop-btn"
                >
                    停止
                </button>

                <label className="auto-scroll-label">
                    <input
                        type="checkbox"
                        checked={autoScroll}
                        onChange={(e) => setAutoScroll(e.target.checked)}
                    />
                    自动滚动到底部
                </label>

                <div className="status-indicator">
                    状态: {getStatusText()}
                </div>
            </div>

            {/* 流式内容显示区域（带虚拟滚动） */}
            <div className="stream-content">
                <div className="virtual-list-wrapper">
                    <AutoSizer>
                        {({ height, width }) => (
                            <List
                                ref={listRef}
                                height={height}
                                width={width}
                                itemCount={totalLines}
                                itemSize={22} // 每行高度
                                onScroll={handleScroll}
                            >
                                {renderLine}
                            </List>
                        )}
                    </AutoSizer>
                </div>

                {/* 加载指示器 */}
                {status === STATUS.STREAMING && (
                    <div className="loading-dots">
                        <span className="dot"></span>
                        <span className="dot" style={{ animationDelay: '0.2s' }}></span>
                        <span className="dot" style={{ animationDelay: '0.4s' }}></span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StreamingWithVirtualScroll;
