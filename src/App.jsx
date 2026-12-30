import VideoASCIIViewer from "./components/VideoASCIIViewer";
import { useState, useEffect } from "react";
import "./App.css";

import ImageUploader from "./components/ImageUploader";
import ASCIIViewer from "./components/ASCIIViewer";
import { convertToASCII } from "./utils/asciiConverter";

function App() {
  const [mode, setMode] = useState("photo");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedVideo, setUploadedVideo] = useState(null);

  const [asciiArt, setAsciiArt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uploadedImage) return;

    let cancelled = false;

    async function generateASCII() {
      setLoading(true);
      setError("");
      setAsciiArt("");

      try {
        const result = await convertToASCII(uploadedImage);

        if (!cancelled) {
          setAsciiArt(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Image conversion failed.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    generateASCII();

    return () => {
      cancelled = true;
    };
  }, [uploadedImage]);

  const handleImageUpload = (url) => {
    setUploadedImage(url);
    setUploadedVideo(null);
    setAsciiArt("");
    setError("");
  };

  const handleVideoUpload = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please upload a valid video.");
      return;
    }

    const videoUrl = URL.createObjectURL(file);

    setUploadedVideo(videoUrl);
    setUploadedImage(null);
    setAsciiArt("");
    setError("");

    event.target.value = "";
  };

  const resetStudio = () => {
    setUploadedImage(null);
    setUploadedVideo(null);
    setAsciiArt("");
    setError("");
  };

  return (
    <div className="app">

      {!uploadedImage && !uploadedVideo && (
        <main className="hero">

          <p className="tagline">
            ✦ ASCII TERMINAL STUDIO
          </p>

          <h1>
            Transform Reality
            <br />
            <span>Into ASCII.</span>
          </h1>

          <p className="description">
            Convert your photos and videos into
            animated terminal artwork.
          </p>

          <div className="mode-selector">
            <button
              className={mode === "photo" ? "active" : ""}
              onClick={() => setMode("photo")}
            >
              Photo Mode
            </button>

            <button
              className={mode === "video" ? "active" : ""}
              onClick={() => setMode("video")}
            >
              Video Mode
            </button>
          </div>

          {mode === "photo" && (
            <ImageUploader
              onImageUpload={handleImageUpload}
            />
          )}

          {mode === "video" && (
            <label className="upload-btn">
              Upload Video ↗

              <input
                type="file"
                accept="video/*"
                hidden
                onChange={handleVideoUpload}
              />
            </label>
          )}

          {error && <p className="error">{error}</p>}

        </main>
      )}

      {(uploadedImage || uploadedVideo) && (
        <div className="terminal-screen">

          <div className="terminal-header">
            <h2>ASCII<span>STUDIO</span></h2>

            <button
              className="back-btn"
              onClick={resetStudio}
            >
              BACK
            </button>
          </div>

          {loading && (
            <p className="loading-text">
              GENERATING ASCII ART...
            </p>
          )}

          {asciiArt && (
            <ASCIIViewer asciiArt={asciiArt} />
          )}

          {uploadedVideo && (
           <VideoASCIIViewer videoUrl={uploadedVideo} />
         )}

          {error && <p className="error">{error}</p>}

        </div>
      )}

    </div>
  );
}

export default App;
