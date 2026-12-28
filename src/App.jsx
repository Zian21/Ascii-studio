
import { useState, useEffect } from "react";
import "./App.css";

import ImageUploader from "./components/imageUploader";
import ASCIIViewer from "./components/ASCIIViewer";
import { convertToASCII } from "./utils/asciiConverter";

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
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
          setError("Image conversion failed. Try another image.");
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

  return (
    <div className="app">
      {!uploadedImage && (
        <main className="hero">
          <p className="tagline">
            ✦ IMAGE TO ASCII ART GENERATOR
          </p>

          <h1>
            Turn Images Into
            <br />
            <span>Digital Art.</span>
          </h1>

          <p className="description">
            Upload an image and watch it transform
            into animated ASCII artwork.
          </p>

         <ImageUploader onImageUpload={setUploadedImage} />

          {error && <p className="error">{error}</p>}
        </main>
      )}

      {uploadedImage && (
        <div className="terminal-screen">
          <div className="terminal-header">
            <h2>ASCII<span>STUDIO</span></h2>

            <ImageUploader onImageUpload={setUploadedImage} />

            <button
              className="back-btn"
              onClick={() => {
                setUploadedImage(null);
                setAsciiArt("");
              }}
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

          {error && <p className="error">{error}</p>}
        </div>
      )}
    </div>
  );
}

export default App;
