import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ImageIcon, X, Loader2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage, t } from "@/lib/i18n";

export default function ImageUploader({ images = [], onChange, readOnly = false }) {
  useLanguage();
  const [uploading, setUploading] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const inputRef = useRef();

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const uploadedUrls = [];
    for (const file of Array.from(files)) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      uploadedUrls.push(file_url);
    }
    onChange([...images, ...uploadedUrls]);
    setUploading(false);
  };

  const handleRemove = (index) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <>
      <Card className="clay-card shadow-none border border-green-200">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ImageIcon className="w-5 h-5 text-green-700" />
            {t("images.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {images.map((url, index) => (
              <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-green-200 group">
                <img
                  src={url}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={() => setLightboxSrc(url)}
                />
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="absolute top-1 left-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                )}
              </div>
            ))}
            {!readOnly && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="aspect-square rounded-xl border-2 border-dashed border-green-300 flex flex-col items-center justify-center gap-1 bg-green-50 hover:bg-green-100 transition-colors cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="w-6 h-6 text-green-600 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-6 h-6 text-green-600" />
                    <span className="text-xs text-green-600">{t("images.add")}</span>
                  </>
                )}
              </button>
            )}
          </div>
          {images.length === 0 && readOnly && (
            <p className="text-sm text-gray-400 text-center py-4">{t("images.noImages")}</p>
          )}
        </CardContent>
      </Card>

      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />

      {lightboxSrc && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setLightboxSrc(null)}>
          <button className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center" onClick={() => setLightboxSrc(null)}>
            <X className="w-5 h-5 text-white" />
          </button>
          <img src={lightboxSrc} alt="Enlarged photo" className="max-w-full max-h-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}