import React from 'react';
import { Card } from '@/components/ui/card';
import { Sparkles, Zap, Wand2, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ImageGenerationProgress({ currentStep, generatedImage, isGenerating }) {
  const steps = [
    {
      icon: Sparkles,
      title: "Analisando Imagem",
      description: "Processando a imagem enviada"
    },
    {
      icon: Bot,
      title: "Gerando Imagem",
      description: "IA está criando o modelo humano"
    },
    {
      icon: Zap,
      title: "Finalizando",
      description: "Aplicando os toques finais"
    }
  ];

  return (
    <Card className="p-8">
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-3xl font-bold text-slate-900 mb-3">
          ✨ Criando sua Transformação
        </h3>
        <p className="text-slate-600 text-lg">
          Acompanhe a evolução da geração da imagem
        </p>
      </div>

      {/* Área da Imagem em Evolução */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="aspect-square bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center border-4 border-dashed border-purple-300 overflow-hidden">
          {generatedImage ? (
            <motion.img
              src={generatedImage}
              alt="Imagem sendo gerada"
              className="w-full h-full object-cover rounded-xl"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-white/50 rounded-full flex items-center justify-center">
                <Bot className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-purple-600 font-medium">
                {isGenerating ? "Gerando imagem..." : "Aguardando geração..."}
              </p>
              {isGenerating && (
                <div className="mt-4 flex justify-center">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Progress Steps - Simplificado */}
      <div className="space-y-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          
          return (
            <motion.div
              key={index}
              className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                isActive ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 scale-105' : 
                isCompleted ? 'bg-green-50 border border-green-200' : 'bg-slate-50 border border-slate-200'
              }`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isActive ? 'bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse shadow-lg' :
                isCompleted ? 'bg-green-500' : 'bg-slate-300'
              }`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className={`text-lg font-bold mb-1 ${
                  isActive ? 'text-purple-900' : 
                  isCompleted ? 'text-green-900' : 'text-slate-600'
                }`}>
                  {step.title}
                </h4>
                <p className={`text-sm ${
                  isActive ? 'text-purple-700' : 
                  isCompleted ? 'text-green-700' : 'text-slate-500'
                }`}>
                  {step.description}
                </p>
              </div>
              {isCompleted && (
                <div className="text-green-500 text-xl">✓</div>
              )}
              {isActive && (
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}