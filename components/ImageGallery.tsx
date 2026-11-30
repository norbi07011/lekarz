import React, { useState } from 'react';
import { GeneratedImage } from '../services/imageGeneratorService';

interface ImageGalleryProps {
  images: GeneratedImage[];
  isLoading?: boolean;
  onClose?: () => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, isLoading, onClose }) => {
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  const handleImageLoad = (imageId: string) => {
    setLoadedImages(prev => new Set(prev).add(imageId));
  };

  const downloadImage = async (image: GeneratedImage) => {
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `etap_${image.step}_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // Fallback - otwórz w nowej karcie
      window.open(image.url, '_blank');
    }
  };

  const downloadAll = async () => {
    for (const image of images) {
      await downloadImage(image);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  if (images.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-750 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🖼️</span>
          <h3 className="text-lg font-semibold text-white">
            Wizualizacje Etapów ({images.length})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {images.length > 1 && (
            <button
              onClick={downloadAll}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-sm rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <span>📥</span> Pobierz wszystkie
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="p-8 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-4 bg-blue-500/20 rounded-xl">
            <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-blue-400">Generowanie obrazów... (może potrwać do 30s)</span>
          </div>
        </div>
      )}

      {/* Image Grid */}
      <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 max-h-[600px] overflow-y-auto">
        {images.map((image) => (
          <div
            key={image.id}
            className="group relative bg-gray-900 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
            onClick={() => setSelectedImage(image)}
          >
            {/* Step number badge */}
            <div className="absolute top-2 left-2 z-10 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
              {image.step}
            </div>

            {/* Image */}
            <div className="aspect-square relative">
              {!loadedImages.has(image.id) && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                  <div className="w-8 h-8 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin" />
                </div>
              )}
              <img
                src={image.url}
                alt={`Etap ${image.step}`}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  loadedImages.has(image.id) ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => handleImageLoad(image.id)}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="%23374151"/><text x="50%" y="50%" fill="%239ca3af" text-anchor="middle" dy=".3em">Błąd ładowania</text></svg>';
                  handleImageLoad(image.id);
                }}
              />
            </div>

            {/* Overlay with description */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white text-xs line-clamp-2">{image.description}</p>
              </div>
            </div>

            {/* Quick download button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                downloadImage(image);
              }}
              className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
            >
              <span className="text-white text-sm">📥</span>
            </button>
          </div>
        ))}
      </div>

      {/* Fullscreen modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="max-w-4xl w-full bg-gray-800 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
              <h4 className="text-white font-semibold">
                Etap {selectedImage.step}: {selectedImage.description}
              </h4>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Modal image */}
            <div className="relative">
              <img
                src={selectedImage.url}
                alt={`Etap ${selectedImage.step}`}
                className="w-full max-h-[70vh] object-contain bg-gray-900"
              />
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-700">
              <p className="text-gray-400 text-sm flex-1 mr-4">
                {selectedImage.description}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadImage(selectedImage)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-2"
                >
                  <span>📥</span> Pobierz
                </button>
                <button
                  onClick={() => window.open(selectedImage.url, '_blank')}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2"
                >
                  <span>🔗</span> Otwórz
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
