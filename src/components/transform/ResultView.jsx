import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, Edit3, Share2, RefreshCw, Check, Eye, Instagram, Facebook, Twitter } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ResultView({ 
  originalImage, 
  transformedImage, 
  onRefine, 
  isRefining,
  refinedImage 
}) {
  const [refinementPrompt, setRefinementPrompt] = useState('');
  const [showRefinement, setShowRefinement] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showShareOptions, setShowShareOptions] = useState(false);

  const handleRefine = () => {
    if (refinementPrompt.trim()) {
      onRefine(refinementPrompt);
      setRefinementPrompt('');
    }
  };

  const downloadImage = (url, filename = 'manequim-ia-transformacao') => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}-${Date.now()}.png`;
    link.click();
  };

  const shareToSocial = (platform, imageUrl) => {
    const text = encodeURIComponent('Confira essa transformação incrível feita com IA no Manequim IA Moda Center! 🔥✨ #ManequimIA #ModaCenter #AIFashion');
    const url = encodeURIComponent(window.location.origin);
    
    switch (platform) {
      case 'instagram':
        navigator.clipboard.writeText(`Confira essa transformação incrível feita com IA! 🔥✨ #ManequimIA #ModaCenter #AIFashion`);
        alert('Texto copiado! Cole no Instagram junto com a imagem baixada.');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
        break;
    }
  };

  const finalImage = refinedImage || transformedImage;

  // Só renderiza se tiver pelo menos a imagem transformada
  if (!transformedImage) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Resultado Principal - Foco na imagem gerada */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">
              🎉 Sua transformação está pronta!
            </h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedImage(finalImage)}
              >
                <Eye className="w-4 h-4 mr-2" />
                Visualizar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadImage(finalImage, 'transformacao-manequim-ia')}
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowShareOptions(!showShareOptions)}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Compartilhar
              </Button>
            </div>
          </div>

          {/* Opções de Compartilhamento */}
          {showShareOptions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200"
            >
              <p className="text-sm font-medium text-purple-900 mb-3">Compartilhe nas redes sociais:</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => shareToSocial('instagram', finalImage)}
                  className="flex items-center gap-2"
                >
                  <Instagram className="w-4 h-4" />
                  Instagram
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => shareToSocial('facebook', finalImage)}
                  className="flex items-center gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => shareToSocial('twitter', finalImage)}
                  className="flex items-center gap-2"
                >
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Exibir apenas a imagem gerada - Layout centralizado */}
        <div className="p-8">
          <div className="max-w-2xl mx-auto">
            <div className="relative overflow-hidden rounded-2xl bg-slate-100 shadow-lg">
              <img
                src={finalImage}
                alt="Transformação IA"
                className="w-full h-auto object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setSelectedImage(finalImage)}
              />
              <div className="absolute top-4 left-4">
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm px-3 py-1 rounded-full shadow-lg">
                  {refinedImage ? 'Refinada ✨' : 'Gerada por IA 🔥'}
                </span>
              </div>
              
              {/* Botões de Ação na Imagem */}
              <div className="absolute bottom-4 right-4 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/90 hover:bg-white shadow-lg"
                  onClick={() => downloadImage(finalImage, 'resultado-manequim-ia')}
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/90 hover:bg-white shadow-lg"
                  onClick={() => setShowRefinement(!showRefinement)}
                >
                  <Edit3 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Área de Refinamento */}
      {showRefinement && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="overflow-hidden"
        >
          <Card className="p-6">
            <h4 className="text-lg font-semibold text-slate-900 mb-4">
              ✨ Faça ajustes na sua transformação
            </h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="refinement" className="text-sm font-medium text-slate-700">
                  Descreva os ajustes que deseja fazer:
                </Label>
                <Input
                  id="refinement"
                  placeholder="Ex: tornar o tom de pele mais claro, mudar a cor do cabelo, ajustar a pose..."
                  value={refinementPrompt}
                  onChange={(e) => setRefinementPrompt(e.target.value)}
                  className="mt-2"
                  disabled={isRefining}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleRefine}
                  disabled={!refinementPrompt.trim() || isRefining}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  {isRefining ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Refinando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Aplicar Ajustes
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRefinement(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Modal para Visualizar Imagem */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="max-w-4xl max-h-full relative">
            <img
              src={selectedImage}
              alt="Visualização"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                className="bg-white/90 hover:bg-white"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadImage(selectedImage, 'visualizacao-manequim-ia');
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}