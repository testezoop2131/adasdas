import React from 'react';
import { Card } from '@/components/ui/card';
import { Sparkles, Zap, Wand2, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProcessingView({ currentStep }) {
  const steps = [
    {
      icon: Sparkles,
      title: "Enviando imagem",
      description: "Carregando sua foto para o servidor"
    },
    {
      icon: Wand2,
      title: "Analisando prompt",
      description: "Nossa IA está processando as instruções do agente"
    },
    {
      icon: Bot,
      title: "Otimizando prompt",
      description: "Convertendo instruções para geração de imagem"
    },
    {
      icon: Zap,
      title: "Gerando imagem",
      description: "Criando o modelo humano realista"
    }
  ];

  return (
    <Card className="p-8">
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-3xl font-bold text-slate-900 mb-3">
          ✨ Transformação em Andamento
        </h3>
        <p className="text-slate-600 text-lg">
          Nossa IA está criando um resultado incrível para você...
        </p>
      </div>

      <div className="space-y-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          
          return (
            <motion.div
              key={index}
              className={`flex items-center gap-6 p-6 rounded-2xl transition-all duration-300 ${
                isActive ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 shadow-lg' : 
                isCompleted ? 'bg-green-50 border border-green-200' : 'bg-slate-50 border border-slate-200'
              }`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.3 }}
            >
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                isActive ? 'bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse shadow-lg' :
                isCompleted ? 'bg-green-500' : 'bg-slate-300'
              }`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h4 className={`text-xl font-bold mb-2 ${
                  isActive ? 'text-purple-900' : 
                  isCompleted ? 'text-green-900' : 'text-slate-600'
                }`}>
                  {step.title}
                </h4>
                <p className={`text-base ${
                  isActive ? 'text-purple-700' : 
                  isCompleted ? 'text-green-700' : 'text-slate-500'
                }`}>
                  {step.description}
                </p>
              </div>
              {isCompleted && (
                <div className="text-green-500 text-2xl">✓</div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 bg-white/80 px-6 py-3 rounded-full border border-purple-200">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <span className="ml-2 text-slate-600 font-medium">Aguarde alguns segundos...</span>
        </div>
      </div>
    </Card>
  );
}