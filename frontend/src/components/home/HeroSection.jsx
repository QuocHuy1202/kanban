import React from 'react';
// Tự động import ảnh vào React
import heroImg from '../../assets/images/hero-image.png'; 

export default function HeroSection() {
  return (
    <main className="hero">
      <div className="hero-content">
        <h1>Streamline Your<br/>Team's Workflow.</h1>
        <p>A flexible Kanban platform that helps you track progress,<br/>manage team permissions, and bring every project to 'Done'.</p>
        <a href="#start" className="btn-primary">
          Get Started <span className="arrow">›</span>
        </a>
      </div>
      
      <div className="hero-image">
        <img src={heroImg} alt="Workflow Illustration" />
      </div>
    </main>
  );
}