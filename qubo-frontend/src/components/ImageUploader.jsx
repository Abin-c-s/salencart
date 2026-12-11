/* eslint-disable @next/next/no-img-element */
'use client';

import { ImagePlus, X } from 'lucide-react';

export default function ImageUploader({ images, onImagesAdd, onImageRemove, maxImages = 5 }) {
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = maxImages - images.length;
    const toAdd = files.slice(0, remaining).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    onImagesAdd(toAdd);
    e.target.value = '';
  };

  return (
    <div>
      <label className='upload-dropzone'>
        <ImagePlus size={32} className='upload-icon' />
        <span className='upload-title'>Upload Product Photos</span>
        <span className='upload-desc'>JPG, PNG or WEBP · Maximum {maxImages} images</span>
        <input
          type='file'
          accept='image/jpeg,image/png,image/webp'
          multiple
          disabled={images.length >= maxImages}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </label>

      {images.length > 0 && (
        <div className='image-previews'>
          {images.map((img, i) => (
            <div key={i} className='preview-item'>
              <img src={img.preview} alt={`Upload ${i + 1}`} className='preview-img' />
              <button
                type='button'
                onClick={() => onImageRemove(i)}
                className='preview-remove-btn'
                aria-label='Remove photo'
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className='upload-count'>
        {images.length} of {maxImages} images selected
      </p>
    </div>
  );
}

