
const ASCII_CHARS = 
  "@@##%%SSXXxrr::..  ";

export function convertToASCII(imageUrl, columns = 180) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        const aspectRatio = image.height / image.width;

        const width = columns;
        const height = Math.max(
          1,
          Math.floor(aspectRatio * width * 0.5)
        );

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(image, 0, 0, width, height);

        const imageData = ctx.getImageData(
          0, 0, width, height
        );

        const pixels = imageData.data;
        let ascii = "";

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;

            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];

            let brightness =
              0.299 * red +
              0.587 * green +
              0.114 * blue;

            // Improve contrast
            brightness = Math.max(
              0,
              Math.min(255, (brightness - 128) * 1.25 + 128)
            );

            const charIndex = Math.floor(
              (1 - brightness / 255) *
              (ASCII_CHARS.length - 1)
            );

            ascii += ASCII_CHARS[charIndex];
          }

          ascii += "\n";
        }

        resolve(ascii);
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
