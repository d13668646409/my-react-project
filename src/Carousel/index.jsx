import React from "react";
import { Carousel } from "antd";
import "antd/dist/reset.css";
import "./index.css"; // 放自定义样式

const Banner = () => {
    const images = [
        {
            imgUrl:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
            title:'标题',
            date:'2021-01-01',
            content:'这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字。'
        },
        {
            imgUrl:'https://images.unsplash.com/photo-1522202176988-66273c2fd55f',
            title:'标题',
            date:'2021-01-02',
            content:'这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字。'
        },
        {
            imgUrl:'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
            title:'标题',
            date:'2021-01-03',
            content:'这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字这是一串文字。'
        },
    ];

    return (
        <div className="banner-container">
            <Carousel autoplay effect="fade">
                {images.map((item, index) => (
                    <div key={index} className="banner-slide">
                        <img src={item.imgUrl} alt={`slide-${index}`} className="banner-img" />
                        <div className="banner-overlay">
                            <h2 className="banner-title">{item.title}</h2>
                            <p className="banner-date">今日日期: {item.date}</p>
                        </div>
                        <p className={"banner-content"}>
                            {item.content}
                        </p>
                    </div>
                ))}
            </Carousel>
        </div>
    );
};

export default Banner;
