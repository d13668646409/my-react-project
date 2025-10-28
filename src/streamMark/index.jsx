import React, { useState, useEffect, useRef } from 'react';
import {marked} from 'marked';
import * as hljs from 'highlight.js';
import 'highlight.js/styles/github.css';

// 初始化marked解析器
marked.setOptions({
    highlight: function(code, lang) {
        if (lang && hljs.getLanguage(lang)) {
            return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlightAuto(code).value;
    },
    breaks: true,
    gfm: true
});

const StreamingMarkdown = () => {
    // 状态管理
    const [currentText, setCurrentText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const outputRef = useRef(null);

    // 示例Markdown内容
    const sampleMarkdown = `# React流式Markdown输出

这是一个在React中实现的流式输出组件，支持完整的Markdown格式。

## 核心特性

- 逐字符流式输出效果
- 实时Markdown格式解析
- 代码语法高亮
- 自动滚动到最新内容
- 可控制输出速度

## 代码示例

\`\`\`javascript
// 流式输出函数
const streamText = (text, setText, delay = 10) => {
  return new Promise((resolve) => {
    let index = 0;
    let current = '';
    
    const interval = setInterval(() => {
      if (index < text.length) {
        current += text[index];
        setText(current);
        index++;
      } else {
        clearInterval(interval);
        resolve();
      }
    }, delay);
  });
};
\`\`\`

## 使用场景



- AI对话系统回复展示
- 文档逐步展示
- 代码教程分步讲解
- 任何需要渐进式内容展示的场景

> 提示：点击"开始演示"按钮查看流式输出效果
`;

    // 流式输出函数
    const streamText = (text, delay = 10) => {
        return new Promise((resolve) => {
            let index = 0;
            let current = '';

            const interval = setInterval(() => {
                if (index < text.length) {
                    current += text[index];
                    setCurrentText(current);
                    index++;

                    // 自动滚动到底部
                    if (outputRef.current) {
                        // outputRef.current.scrollTop = outputRef.current.scrollHeight
                        outputRef.current.scrollTo({
                            top: outputRef.current.scrollHeight
                        })
                        console.log(outputRef.current.scrollTop , outputRef.current.scrollHeight)
                    }
                } else {
                    clearInterval(interval);
                    setIsStreaming(false);
                    setIsComplete(true);
                    resolve();
                }
            }, delay);
        });
    };

    // 开始流式输出
    const startStreaming = async () => {
        setCurrentText('');
        setIsStreaming(true);
        setIsComplete(false);
        await streamText(sampleMarkdown, 8); // 控制输出速度
    };

    // 重置并重新开始
    const resetStreaming = () => {
        startStreaming();
    };

    return (
        <div className="max-w-3xl mx-auto p-4 bg-white rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">React流式Markdown演示</h2>
                <button
                    onClick={isStreaming ? null : (isComplete ? resetStreaming : startStreaming)}
                    disabled={isStreaming}
                    className={`px-4 py-2 rounded-md flex items-center ${
                        isStreaming
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                    } transition duration-200`}
                >
                    {isStreaming ? (
                        <>
                            <span className="animate-spin mr-2">⟳</span>
                            输出中...
                        </>
                    ) : isComplete ? (
                        <>
                            <span className="mr-2">↺</span>
                            重新演示
                        </>
                    ) : (
                        <>
                            <span className="mr-2">▶</span>
                            开始演示
                        </>
                    )}
                </button>
            </div>

            <div
                ref={outputRef}
                className="border border-gray-200 rounded-lg p-4 min-h-[400px] overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: marked.parse(currentText) }}
                style={{height: '350px',overflow:'auto'}}
            />

            {isStreaming && (
                <div className="mt-4 text-gray-500 flex items-center">
                    <span className="animate-pulse mr-2">◌</span>
                    <span>正在生成内容...</span>
                </div>
            )}
        </div>
    );
};

export default StreamingMarkdown;
