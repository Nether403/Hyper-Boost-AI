import React, { useEffect, useRef } from 'react';

const DynamicBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Configuration
    const particleCount = Math.min(50, Math.floor(width / 20)); // Adaptive count
    const orbCount = 3;

    // State
    const particles: any[] = [];
    const orbs: any[] = [];

    const init = () => {
        canvas.width = width;
        canvas.height = height;
        
        particles.length = 0;
        orbs.length = 0;

        // Init Particles (Tech Dust)
        for(let i=0; i<particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 1.5 + 0.5,
                speedY: Math.random() * -0.2 - 0.05, // Float up slowly
                speedX: (Math.random() - 0.5) * 0.2,
                opacity: Math.random() * 0.4 + 0.1,
                color: Math.random() > 0.7 ? '249, 115, 22' : '255, 255, 255' // Orange or White
            });
        }

        // Init Orbs (Abstract Gradients)
        for(let i=0; i<orbCount; i++) {
            orbs.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * (Math.min(width, height) * 0.4) + 200,
                vx: (Math.random() - 0.5) * 0.3, // Very slow
                vy: (Math.random() - 0.5) * 0.3,
                color: i === 0 ? '79, 70, 229' : (i === 1 ? '249, 115, 22' : '139, 92, 246'), // Indigo, Orange, Violet
                opacity: 0.12 // Subtle
            });
        }
    };

    const render = () => {
        ctx.clearRect(0, 0, width, height);
        
        // Draw Orbs (Glow)
        // 'screen' composite creates nice light blending
        ctx.globalCompositeOperation = 'screen';
        orbs.forEach(orb => {
            orb.x += orb.vx;
            orb.y += orb.vy;

            // Bounce off walls with padding
            if (orb.x < -orb.radius) orb.vx = Math.abs(orb.vx); 
            if (orb.x > width + orb.radius) orb.vx = -Math.abs(orb.vx);
            if (orb.y < -orb.radius) orb.vy = Math.abs(orb.vy);
            if (orb.y > height + orb.radius) orb.vy = -Math.abs(orb.vy);

            const gradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
            gradient.addColorStop(0, `rgba(${orb.color}, ${orb.opacity})`);
            gradient.addColorStop(1, `rgba(${orb.color}, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw Particles
        ctx.globalCompositeOperation = 'source-over';
        particles.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;

            // Wrap around
            if (p.y < -10) p.y = height + 10;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;

            ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });

        animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        init();
    };

    window.addEventListener('resize', handleResize);
    init();
    render();

    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
        ref={canvasRef} 
        className="fixed inset-0 w-full h-full pointer-events-none z-[-5]"
    />
  );
};

export default DynamicBackground;