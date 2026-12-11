const cloudinary = require("../config/cloudinary");

// Upload a multer memory buffer to Cloudinary and return { url, publicId }
function uploadBufferToCloudinary(buffer, folder = "qubo/uploads") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

module.exports = { uploadBufferToCloudinary };
