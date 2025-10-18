
import React, { useState, useEffect } from 'react';
import { ImageTransformation } from '@/api/entities';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Eye, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';

export default function History() {
  const [transformations, setTransformations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    loadTransformations();
  }, []);

  const loadTransformations = async () => {
    setLoading(true);
    try {
      const data = await ImageTransformation.list('-created_date');
      setTransformations(data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
    setLoading(false);
  };

  const downloadImage = (url, id) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `vitrinai-${id}-${Date.now()}.png`;
    link.click();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'processing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1d2e] p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse">
                <Card className="h-80">
                  <div className="bg-slate-200 h-48 rounded-t-lg"></div>
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-slate-200 rounded"></div>
                    <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1d2e] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-100 mb-4">
            Histórico de Transformações
          </h1>
          <p className="text-lg text-slate-400">
            Todas as suas transformações de imagem em um só lugar
          </p>
        </div>

        {transformations.length === 0 ? (
          <Card className="p-12 text-center bg-[#21263d] border border-[#2a2f4c] shadow-lg">
            <div className="w-20 h-20 mx-auto mb-6 bg-[#2a2f4c] rounded-full flex items-center justify-center">
              <Calendar className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-100 mb-2">
              Nenhuma transformação ainda
            </h3>
            <p className="text-slate-400 mb-6">
              Faça sua primeira transformação para começar a construir seu histórico
            </p>
            <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              Começar Agora
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {transformations.map((transformation, index) => (
              <motion.div
                key={transformation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="overflow-hidden bg-[#21263d] border border-[#2a2f4c] hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-200 group">
                  <div className="relative">
                    <img
                      src={transformation.refined_image_url || transformation.transformed_image_url}
                      alt="Transformação"
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="bg-white/90 hover:bg-white text-slate-900"
                          onClick={() => setSelectedImage(transformation.refined_image_url || transformation.transformed_image_url)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="bg-white/90 hover:bg-white text-slate-900"
                          onClick={() => downloadImage(
                            transformation.refined_image_url || transformation.transformed_image_url,
                            transformation.id
                          )}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Baixar
                        </Button>
                      </div>
                    </div>
                    <div className="absolute top-4 left-4">
                      <Badge className={getStatusColor(transformation.status)}>
                        {transformation.status === 'completed' ? 'Completa' : 
                         transformation.status === 'processing' ? 'Processando' : 
                         'Falhou'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(transformation.created_date), "d 'de' MMMM, yyyy", { locale: ptBR })}
                    </div>
                    
                    {transformation.processing_time && (
                      <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                        <Clock className="w-4 h-4" />
                        {transformation.processing_time}s de processamento
                      </div>
                    )}
                    
                    {transformation.refinement_prompt && (
                      <div className="bg-[#2a2f4c] p-3 rounded-lg">
                        <p className="text-xs text-blue-400 font-medium mb-1">REFINAMENTO:</p>
                        <p className="text-sm text-blue-200">
                          {transformation.refinement_prompt}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Modal para visualizar imagem */}
        {selectedImage && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div className="max-w-4xl max-h-full">
              <img
                src={selectedImage}
                alt="Visualização"
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
