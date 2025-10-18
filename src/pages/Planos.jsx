
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Check, Sparkles, Zap, Shield, Star, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// Helper function to create page URLs.
// This assumes a convention where page names map to lowercase paths.
// In a Next.js app, you might use `useRouter().push` or a similar method.
const createPageUrl = (pageName) => {
  return `/${pageName.toLowerCase()}`;
};

export default function Planos() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);

  useEffect(() => {
    checkAuthAndSubscription();
  }, []);

  const checkAuthAndSubscription = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      setIsAuthenticated(isAuth);

      if (isAuth) {
        const currentUser = await base44.auth.me();
        setUser(currentUser);

        const subs = await base44.entities.Subscription.filter({ 
          created_by: currentUser.email,
          status: 'active'
        });
        
        if (subs.length > 0) {
          const activeSub = subs[0];
          const endDate = new Date(activeSub.end_date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (endDate < today) {
            await base44.entities.Subscription.update(activeSub.id, {
              status: 'expired'
            });
            setSubscriptionExpired(true);
            setSubscription(null);
          } else {
            setSubscription(activeSub);
            setSubscriptionExpired(false);
          }
        } else {
          const expiredSubs = await base44.entities.Subscription.filter({ 
            created_by: currentUser.email,
            status: 'expired'
          });
          
          if (expiredSubs.length > 0) {
            setSubscriptionExpired(true);
          }
        }
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  const handleSubscribe = () => {
    if (!isAuthenticated) {
      handleGoogleLogin();
      return;
    }

    // Navegar para página de checkout incorporada
    window.location.href = createPageUrl('Checkout');
  };

  const features = [
    { icon: Sparkles, text: 'Gerações ilimitadas de modelos realistas' },
    { icon: Zap, text: 'Marketing ilimitado com IA Gemini 2.5' },
    { icon: Crown, text: 'Análise ultra-precisa de roupas' },
    { icon: Star, text: 'Prioridade no processamento' },
    { icon: Shield, text: 'Suporte prioritário' },
    { icon: Check, text: 'Atualizações e novos recursos em primeira mão' },
  ];

  const renderPlanOptions = () => (
    <>
      <div className="text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold text-white mb-4"
        >
          Escolha Seu Plano
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-purple-200"
        >
          Desbloqueie todo o potencial da IA para seu negócio
        </motion.p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Plano Gratuito */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-white/10 backdrop-blur-lg border border-purple-400 text-white h-full">
            <CardHeader>
              <CardTitle className="text-2xl">Gratuito</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">R$ 0</span>
                <span className="text-purple-200">/sempre</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>5 gerações de modelos</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>5 textos de marketing</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Qualidade HD</span>
                </li>
                <li className="flex items-start gap-2 opacity-50">
                  <span className="w-5 h-5 text-gray-400 mt-0.5">✕</span>
                  <span>Análise com Gemini 2.5</span>
                </li>
                <li className="flex items-start gap-2 opacity-50">
                  <span className="w-5 h-5 text-gray-400 mt-0.5">✕</span>
                  <span>Gerações ilimitadas</span>
                </li>
              </ul>
              <Button
                variant="outline"
                className="w-full mt-6 bg-white/10 border-purple-400 hover:bg-white/20"
                disabled
              >
                Plano Atual
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Plano Premium */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 border-4 border-yellow-300 text-gray-900 h-full relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              MAIS POPULAR
            </div>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Crown className="w-7 h-7" />
                Premium
              </CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-bold">R$ 50</span>
                <span className="text-gray-700">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white/30 rounded-lg p-3 backdrop-blur-sm">
                <p className="font-semibold text-center">
                  ✨ Tudo ilimitado + recursos exclusivos
                </p>
              </div>
              <ul className="space-y-3">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <li key={index} className="flex items-start gap-2">
                      <Icon className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="font-medium">{feature.text}</span>
                    </li>
                  );
                })}
              </ul>
              <Button
                onClick={handleSubscribe}
                className="w-full mt-6 h-14 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-xl"
              >
                {isAuthenticated ? (
                  <>
                    <Crown className="w-5 h-5 mr-2" />
                    Assinar Agora
                  </>
                ) : (
                  <>
                    <Crown className="w-5 h-5 mr-2" />
                    Entrar e Assinar
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-gray-700">
                {isAuthenticated ?
                  '💳 Pagamento seguro via Asaas. Cancele quando quiser.' :
                  '🔐 Login com Google. Rápido e seguro.'
                }
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-12 text-center"
      >
        <p className="text-purple-200 mb-4">
          💡 Dúvidas? Entre em contato conosco
        </p>
        <div className="flex justify-center gap-8 text-sm text-purple-300">
          <span>✓ Cancele quando quiser</span>
          <span>✓ Suporte prioritário</span>
          <span>✓ Pagamento seguro</span>
        </div>
      </motion.div>
    </>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-orange-900 flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  if (subscriptionExpired && !subscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-orange-900 p-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/10 backdrop-blur-lg border-2 border-orange-400 text-white mb-8">
              <CardContent className="p-8">
                <div className="text-center">
                  <AlertCircle className="w-20 h-20 text-orange-400 mx-auto mb-4" />
                  <h2 className="text-3xl font-bold mb-4">Sua Assinatura Expirou</h2>
                  <p className="text-lg text-purple-200 mb-6">
                    Você voltou automaticamente ao <strong>Plano Gratuito</strong> (5 gerações).
                  </p>
                  <p className="text-purple-300 mb-8">
                    Renove sua assinatura para continuar com acesso ilimitado a todas as funcionalidades premium!
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {renderPlanOptions()}
        </div>
      </div>
    );
  }

  if (subscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-orange-900 p-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/10 backdrop-blur-lg border-2 border-yellow-400 text-white">
              <CardHeader className="text-center pb-8">
                <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                  <Crown className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-3xl mb-2">Você é Premium! 🎉</CardTitle>
                <p className="text-purple-200">
                  Aproveite todas as funcionalidades ilimitadas
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-lg p-4">
                    <p className="text-sm text-purple-200 mb-1">Plano Atual</p>
                    <p className="text-xl font-bold">Premium Mensal</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <p className="text-sm text-purple-200 mb-1">Valor</p>
                    <p className="text-xl font-bold">R$ 50,00/mês</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <p className="text-sm text-purple-200 mb-1">Status</p>
                    <p className="text-xl font-bold text-green-400">Ativo ✓</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <p className="text-sm text-purple-200 mb-1">Renova em</p>
                    <p className="text-xl font-bold">
                      {new Date(subscription.end_date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg p-6 border border-green-400">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-400" />
                    Seus Benefícios Ativos
                  </h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {features.map((feature, index) => {
                      const Icon = feature.icon;
                      return (
                        <div key={index} className="flex items-start gap-2">
                          <Icon className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature.text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-orange-500/20 rounded-lg p-4 border border-orange-400">
                  <p className="text-sm text-orange-200">
                    ⚠️ <strong>Importante:</strong> Quando sua assinatura expirar, você voltará automaticamente ao plano gratuito (5 gerações). Renove a tempo para não perder o acesso ilimitado!
                  </p>
                </div>

                <p className="text-center text-sm text-purple-300">
                  💡 Cancele quando quiser através do suporte
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-orange-900 p-8">
      <div className="max-w-6xl mx-auto">
        {renderPlanOptions()}
      </div>
    </div>
  );
}
