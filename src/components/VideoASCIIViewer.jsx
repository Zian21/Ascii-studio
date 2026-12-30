
import { useEffect, useRef, useState } from "react";

const ASCII_CHARS = "@#W$9876543210?!abc;:,. ";

function VideoASCIIViewer({ videoUrl }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    const sampleCanvas = document.createElement("canvas");
    const sampleCtx = sampleCanvas.getContext("2d");

    let animationId;
    let lastFrameTime = 0;
    let currentChars = [];
    let previousChars = [];
    let isPlaying = false;

    const columns = 190;
    const fpsInterval = 1000 / 15;

    function resizeCanvas() {
      const dpr = window.devicePixelRatio || 1;

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;

      canvas.style.width = "100%";
      canvas.style.height = "100%";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function captureFrame() {
      if (video.readyState < 2) return;

      // Maintain the original video aspect ratio.
      const rows = Math.max(
        1,
        Math.floor(
          (video.videoHeight / video.videoWidth) *
          columns * 0.62
        )
      );

      sampleCanvas.width = columns;
      sampleCanvas.height = rows;

      sampleCtx.drawImage(
        video,
        0,
        0,
        columns,
        rows
      );

      const pixels = sampleCtx.getImageData(
        0, 0, columns, rows
      ).data;

      const nextChars = [];

      for (let i = 0; i < columns * rows; i++) {
        const index = i * 4;

        const brightness =
          0.299 * pixels[index] +
          0.587 * pixels[index + 1] +
          0.114 * pixels[index + 2];

        const charIndex = Math.floor(
          (1 - brightness / 255) *
          (ASCII_CHARS.length - 1)
        );

        nextChars.push(ASCII_CHARS[charIndex]);
      }

      previousChars = currentChars;
      currentChars = nextChars;
    }

    function render(timestamp) {
      animationId = requestAnimationFrame(render);

      if (!isPlaying || video.readyState < 2) return;

      if (timestamp - lastFrameTime >= fpsInterval) {
        captureFrame();
        lastFrameTime = timestamp;
      }

      if (!currentChars.length) return;

      const width = window.innerWidth;
      const height = window.innerHeight;

      const rows = Math.ceil(currentChars.length / columns);

      // Make the ASCII frame use more of the screen.
    //   const fontSize = Math.min(
    //     (width * 0.90) / (columns * 0.62),
    //     (height * 0.78) / rows,
    //     18
    //   );

    //   const cellWidth = fontSize * 0.62;

    //   const totalWidth = columns * cellWidth;
    //   const totalHeight = rows * fontSize;

    //   const offsetX = (width - totalWidth) / 2;
    //   const offsetY = (height - totalHeight) / 2;

    // Force the ASCII video to occupy 90% of screen width.
const fontSize = Math.min(
  (width * 0.90) / (columns * 0.62),
  18
);

const cellWidth = fontSize * 0.62;
const totalWidth = columns * cellWidth;
const totalHeight = rows * fontSize;

const offsetX = (width - totalWidth) / 2;
const offsetY = (height - totalHeight) / 2;

      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;
      ctx.textBaseline = "top";

      currentChars.forEach((char, i) => {
        const row = Math.floor(i / columns);
        const col = i % columns;

        const x = offsetX + col * cellWidth;
        const y = offsetY + row * fontSize;

        // Small movement when a character changes.
        if (
          previousChars[i] !== undefined &&
          previousChars[i] !== char
        ) {
          ctx.globalAlpha = 0.65 + Math.random() * 0.35;
        } else {
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillText(char, x, y);
      });

      ctx.globalAlpha = 1;
    }

    async function startVideo() {
      try {
        await video.play();
        isPlaying = true;
        setError("");
      } catch (err) {
        setError("Video playback failed: " + err.message);
      }
    }

    function handleCanPlay() {
      startVideo();
    }

    function handleError() {
      const code = video.error?.code;

      const messages = {
        1: "Video loading was interrupted.",
        2: "Network error while loading video.",
        3: "Video decoding failed.",
        4: "Unsupported video format or codec."
      };

      setError(messages[code] || "Unable to load video.");
    }

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("error", handleError);

    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";

    video.load();

    animationId = requestAnimationFrame(render);

    return () => {
      isPlaying = false;

      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resizeCanvas);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("error", handleError);

      video.pause();
    };
  }, [videoUrl]);

  return (
    <>
      <video
        ref={videoRef}
        src={videoUrl}
        muted
        loop
        playsInline
        preload="auto"
        style={{ display: "none" }}
      />

      <canvas
        ref={canvasRef}
        className="ascii-canvas"
      />

      {error && (
        <p className="video-error">{error}</p>
      )}
    </>
  );
}

export default VideoASCIIViewer;
