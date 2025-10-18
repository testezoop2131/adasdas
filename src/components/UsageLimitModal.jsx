
import React from 'react';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Sparkles, Crown } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';

export default function UsageLimitModal({ onClose, remainingUses }) {
  const handleSubscribe = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      
      if (!isAuth) {
        // Se não estiver autenticado, redireciona para login
        base44.auth.redirectToLogin(createPageUrl('Checkout'));
      } else {
        // Se já estiver autenticado, vai direto para checkout
        window.location.href = createPageUrl('Checkout');
      }
    } catch (error) {
      // Em caso de erro, tenta ir para checkout de qualquer forma
      window.location.href = createPageUrl('Checkout');
    }
    
    if (onClose) onClose();
  };

  if (remainingUses > 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="w-full max-w-md bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-900">
                <AlertCircle className="w-6 h-6" />
                Você está no Modo Gratuito
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-yellow-600 mb-2">
                  {remainingUses}
                </div>
                <p className="text-yellow-800 font-medium">
                  {remainingUses === 1 ? 'Geração restante' : 'Gerações restantes'}
                </p>
              </div>

              <div className="bg-white/80 rounded-lg p-4 border border-yellow-300">
                <p className="text-sm text-yellow-900 mb-3">
                  💡 <strong>Dica:</strong> Assine agora e tenha acesso ilimitado!
                </p>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>✨ Gerações ilimitadas</li>
                  <li>🎨 Análise com Gemini 2.5</li>
                  <li>📱 Marketing para redes sociais</li>
                  <li>🚀 Novos recursos em primeira mão</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                >
                  Continuar Gratuito
                </Button>
                <Button
                  onClick={handleSubscribe}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Assinar Agora
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <Card className="w-full max-w-md bg-gradient-to-br from-purple-900 to-pink-900 border-2 border-purple-500 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Crown className="w-7 h-7 text-yellow-400" />
              Limite Atingido!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">
                Você usou suas 5 gerações gratuitas!
              </h3>
              <p className="text-purple-200">
                Assine agora e tenha acesso ilimitado a todas as funcionalidades
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Plano Premium - R$ 50/mês
              </h4>
              <ul className="space-y-2 text-sm text-purple-100">
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span>Gerações ilimitadas de modelos</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span>Marketing ilimitado com IA</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span>Análise avançada com Gemini 2.5</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span>Prioridade no processamento</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <span>Suporte prioritário</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={handleSubscribe}
              className="w-full h-14 text-lg font-bold bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-gray-900"
            >
              <Crown className="w-5 h-5 mr-2" />
              Assinar Agora - R$ 50/mês
            </Button>

            <p className="text-xs text-center text-purple-300">
              Cancele quando quiser. Sem compromisso.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
