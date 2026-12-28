
function ImageUploader({ onImageUpload }) {
  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image!");
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    onImageUpload(imageUrl);
    event.target.value = "";
  };

  return (
    <label className="upload-btn">
      Upload Image ↗

      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        hidden
      />
    </label>
  );
}

export default ImageUploader;
