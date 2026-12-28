
import { useEffect, useRef } from "react";

function ASCIIViewer({ asciiArt }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!asciiArt || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const lines = asciiArt.split("\n").filter(Boolean);
    const rows = lines.length;
    const columns = Math.max(...lines.map(line => line.length));

    const characters = [];

    lines.forEach((line, row) => {
      for (let col = 0; col < columns; col++) {
        const char = line[col] || " ";

        characters.push({
          char,
          startX: Math.random() * window.innerWidth,
          startY: Math.random() * window.innerHeight,
          col,
          row
        });
      }
    });

    const duration = 1800;
    let animationFrame;

    function draw(timestamp) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, width, height);

      const fontSize = Math.min(
  width / (columns * 0.62),
  height / rows,
  10
);

      const cellWidth = fontSize * 0.62;
      const totalWidth = columns * cellWidth;
      const totalHeight = rows * fontSize;

      const offsetX = (width - totalWidth) / 2;
      const offsetY = (height - totalHeight) / 2;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const ease = 1 - Math.pow(1 - progress, 3);

      ctx.font = `${fontSize}px monospace`;
      ctx.textBaseline = "top";
      ctx.fillStyle = "#ffffff";

      characters.forEach(item => {
        const targetX = offsetX + item.col * cellWidth;
        const targetY = offsetY + item.row * fontSize;

        const x =
          item.startX + (targetX - item.startX) * ease;

        const y =
          item.startY + (targetY - item.startY) * ease;

        ctx.fillText(item.char, x, y);
      });

      if (progress < 1) {
        animationFrame = requestAnimationFrame(draw);
      }
    }

    let startTime = 0;

    function startAnimation(timestamp) {
      if (!startTime) startTime = timestamp;
      draw(timestamp);
    }

    animationFrame = requestAnimationFrame(startAnimation);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [asciiArt]);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-canvas"
    />
  );
}

export default ASCIIViewer;
