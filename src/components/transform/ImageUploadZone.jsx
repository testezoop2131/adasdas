import React, { useState, useRef } from 'react';
import { Upload, Camera, Image as ImageIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ImageUploadZone({ onFileSelect, isProcessing }) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
    
    onFileSelect(file);
  };

  const clearPreview = () => {
    setPreview(null);
  };

  return (
    <Card className="relative overflow-hidden">
      {!preview ? (
        <div
          className={`border-2 border-dashed rounded-2xl p-12 transition-all duration-200 ${
            dragActive 
              ? "border-blue-400 bg-blue-50" 
              : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            className="hidden"
          />
          
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
              <Upload className="w-10 h-10 text-white" />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-900 mb-3">
              Envie sua imagem
            </h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              Faça upload de uma foto da roupa vestida em manequim de vitrine para transformá-la em manequim humano realista
            </p>
            
            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-3 rounded-xl shadow-lg transition-all duration-200"
                disabled={isProcessing}
              >
                <ImageIcon className="w-5 h-5 mr-2" />
                Selecionar Arquivo
              </Button>
            </div>
            
            <p className="text-xs text-slate-400 mt-6">
              Formatos suportados: JPG, PNG, WEBP (máx. 10MB)
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-96 object-cover rounded-2xl"
          />
          <Button
            onClick={clearPreview}
            variant="outline"
            size="icon"
            className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm hover:bg-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
    </Card>
  );
}