
const ASCII_RAMP = " .:-=01";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

export function convertToASCII(imageUrl, columns = 180) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", {
          willReadFrequently: true
        });

        const width = columns;

        const height = Math.max(
          1,
          Math.floor(
            (image.height / image.width) *
            width * 0.5
          )
        );

        canvas.width = width;
        canvas.height = height;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        ctx.drawImage(image, 0, 0, width, height);

        const imageData = ctx.getImageData(
          0, 0, width, height
        );

        const pixels = imageData.data;
        const totalPixels = width * height;

        const brightness = new Float32Array(totalPixels);
        const histogram = new Uint32Array(256);

        // STEP 1: Convert image to grayscale
        for (let i = 0; i < totalPixels; i++) {
          const index = i * 4;

          const r = pixels[index];
          const g = pixels[index + 1];
          const b = pixels[index + 2];

          const gray = (
            0.299 * r +
            0.587 * g +
            0.114 * b
          );

          brightness[i] = gray / 255;

          histogram[Math.round(gray)]++;
        }

        // STEP 2: Automatically calculate brightness range
        function getPercentile(percentile) {
          const target = totalPixels * percentile;
          let count = 0;

          for (let i = 0; i < 256; i++) {
            count += histogram[i];

            if (count >= target) {
              return i / 255;
            }
          }

          return 1;
        }

        const low = getPercentile(0.02);
        const high = getPercentile(0.98);

        const range = Math.max(0.15, high - low);

        // STEP 3: Adaptive contrast + gamma correction
        for (let i = 0; i < totalPixels; i++) {
          let value = (
            brightness[i] - low
          ) / range;

          value = Math.max(0, Math.min(1, value));

          // Slightly lift dark areas without washing out highlights.
          value = Math.pow(value, 0.85);

          brightness[i] = value;
        }

        // STEP 4: Sobel edge detection
        const edges = new Float32Array(totalPixels);

        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const a = (y - 1) * width + x - 1;
            const b = (y - 1) * width + x;
            const c = (y - 1) * width + x + 1;

            const d = y * width + x - 1;
            const f = y * width + x + 1;

            const g = (y + 1) * width + x - 1;
            const h = (y + 1) * width + x;
            const i = (y + 1) * width + x + 1;

            const gx =
              -brightness[a] +
              brightness[c] -
              2 * brightness[d] +
              2 * brightness[f] -
              brightness[g] +
              brightness[i];

            const gy =
              -brightness[a] -
              2 * brightness[b] -
              brightness[c] +
              brightness[g] +
              2 * brightness[h] +
              brightness[i];

            edges[y * width + x] = Math.min(
              1,
              Math.sqrt(gx * gx + gy * gy) / 4
            );
          }
        }

        // STEP 5: ASCII conversion with gentle dithering
        const rows = [];

        for (let y = 0; y < height; y++) {
          let line = "";

          for (let x = 0; x < width; x++) {
            const index = y * width + x;

            const scaled = brightness[index];

            const bayer =
              (
                BAYER_4X4[y % 4][x % 4] / 16 - 0.5
              ) * 0.045;

            const edge = edges[index];

            const rampSignal = Math.max(
              0,
              Math.min(
                1,
                scaled + bayer + 0.035 * edge * scaled
              )
            );

            let charIndex = Math.round(
              rampSignal * (ASCII_RAMP.length - 1)
            );

            charIndex = Math.max(
              0,
              Math.min(
                ASCII_RAMP.length - 1,
                charIndex
              )
            );

            line += ASCII_RAMP[charIndex];
          }

          rows.push(line);
        }

        resolve(rows.join("\n"));

      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => {
      reject(new Error("Could not load image."));
    };

    image.src = imageUrl;
  });
}
