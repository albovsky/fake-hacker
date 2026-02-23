import React, { useEffect, useRef } from 'react';

export const AsciiBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const chars = ' .:;~=#>xX$&O0@'; // Plasma texture density characters
        const fontSize = 16;
        let time = 0;

        const draw = () => {
            // Using precise measurements for monospace fonts approx 0.6 aspect ratio
            const cols = Math.floor(canvas.width / (fontSize * 0.6));
            const rows = Math.floor(canvas.height / fontSize);

            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = 'rgba(0, 255, 0, 0.25)'; // Softer green for background
            ctx.font = `${fontSize}px monospace`;

            time += 0.003; // Animation speed (Slowed down significantly more)

            const cx = cols / 2;
            const cy = rows / 2;
            const aspect = canvas.width / canvas.height;

            for (let y = 0; y < rows; y++) {
                let line = '';
                const dy = (y - cy) / cy; // Normalized -1 to 1

                for (let x = 0; x < cols; x++) {
                    const dx = (x - cx) / cx; // Normalized -1 to 1
                    const mappedDx = dx * aspect; // Fix aspect ratio stretch

                    const r = Math.sqrt(mappedDx * mappedDx + dy * dy) + 0.01; // Avoid div by 0
                    const a = Math.atan2(dy, mappedDx);

                    // 3D projection
                    const depth = 1.0 / r;

                    // Thermonuclear warp core equation
                    const spiral = a * 4.0 + depth * 2.0 - time * 3.0; // Twist the tunnel and move forward

                    const plasma = Math.sin(spiral) * Math.cos(depth * Math.PI - time * 6.0);
                    const energyBurst = Math.sin(depth * 10.0 - time * 15.0) * 0.7;

                    const val = plasma + energyBurst;

                    // Map from roughly -1.7..1.7 into char array index
                    let charIndex = Math.floor(((val + 1.5) / 3.0) * chars.length);
                    if (charIndex < 0) charIndex = 0;
                    if (charIndex >= chars.length) charIndex = chars.length - 1;

                    line += chars[charIndex];
                }
                ctx.fillText(line, 0, y * fontSize + fontSize);
            }
        };

        let animationFrameId: number;
        const renderLoop = () => {
            draw();
            animationFrameId = requestAnimationFrame(renderLoop);
        };
        renderLoop();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 0,
                pointerEvents: 'none'
            }}
        />
    );
};
