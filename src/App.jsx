
// import Stream from "./Stream/index.jsx";
// import StreamingText from "./Stream/stream.jsx";
// import StreamingMarkdown from './streamMark/index.jsx';
import Carousel from "./Carousel/index.jsx";
import './App.css'

function App() {
    // 替换为实际的流式API地址
    // const streamApiUrl = 'http://localhost:4000/api/stream-ai';
  return (
    <>
        {/*<div className="App">*/}
        {/*    <h1>流式输出示例（带虚拟滚动）</h1>*/}
        {/*    <StreamingText />*/}
        {/*</div>*/}

        {/*<div className="container mx-auto p-4 bg-gray-50 min-h-screen">*/}
        {/*    <h1 className="text-2xl font-bold text-center my-8">React流式Markdown展示</h1>*/}
        {/*    <StreamingMarkdown />*/}
        {/*</div>*/}
        <Carousel />
    </>

  )
}

export default App
