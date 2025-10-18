
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Megaphone, FileText, Gem, Settings, UserPlus, LogIn, Crown } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';

const features = [
  {
    title: "Criar Modelo Realista",
    description: "Transforme manequins em modelos realistas e crie imagens com IA.",
    icon: Sparkles,
    url: createPageUrl("Transform"),
    color: "from-purple-500 to-pink-500"
  },
  {
    title: "Prova Acessórios", // Changed title from "Acessórios" to "Prova Acessórios"
    description: "Visualize sapatos, bolsas e óculos em modelos com consistência.",
    icon: Gem,
    url: createPageUrl("Acessorios"),
    color: "from-amber-500 to-orange-500"
  },
  {
    title: "Marketing",
    description: "Crie textos persuasivos para suas redes sociais com IA Gemini.",
    icon: Megaphone,
    url: createPageUrl("Marketing"),
    color: "from-blue-500 to-cyan-500"
  },
  {
    title: "NF Avulsa",
    description: "Acesse o sistema de emissão de Nota Fiscal Avulsa diretamente.",
    icon: FileText,
    url: createPageUrl("NFAvulsa"),
    color: "from-green-500 to-emerald-500"
  },
  {
    title: "Planos",
    description: "Escolha o plano ideal e desbloqueie todo o potencial da IA.",
    icon: Crown,
    url: createPageUrl("Planos"),
    color: "from-yellow-500 to-orange-500"
  },
  {
    title: "Admin",
    description: "Gerencie configurações e APIs do sistema.",
    icon: Settings,
    url: createPageUrl("Settings"),
    color: "from-slate-500 to-gray-500"
  }
];

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      setIsAuthenticated(isAuth);
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1d2e] flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1d2e] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Manequim IA Moda Center
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-8">
            Transforme seu negócio de moda com inteligência artificial
          </p>

          {!isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <Card className="bg-gradient-to-r from-purple-500 to-pink-500 p-8 max-w-2xl mx-auto">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-white mb-4">
                    Comece Agora Gratuitamente!
                  </h2>
                  <p className="text-white/90 mb-6">
                    Cadastre-se com sua conta Google e ganhe 5 gerações grátis para testar todas as funcionalidades
                  </p>
                  <Button
                    onClick={handleLogin}
                    size="lg"
                    className="bg-white text-purple-600 hover:bg-slate-100 font-bold text-lg px-8 h-14 shadow-xl"
                  >
                    <UserPlus className="w-5 h-5 mr-2" />
                    Cadastrar com Google
                  </Button>
                  <p className="text-white/70 text-sm mt-4">
                    ✓ Sem cartão de crédito  ✓ 5 gerações grátis  ✓ Acesso imediato
                  </p>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={feature.url}>
                  <Card className="bg-[#252938] border-[#2d3348] hover:border-purple-500 transition-all duration-300 cursor-pointer group h-full p-8">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-10 h-10 text-white" />
                      </div>
                      
                      <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">
                        {feature.title}
                      </h3>
                      
                      <p className="text-slate-400 text-sm leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {!isAuthenticated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-12"
          >
            <p className="text-slate-400 mb-4">
              Já tem uma conta?
            </p>
            <Button
              onClick={handleLogin}
              variant="outline"
              size="lg"
              className="border-purple-500 text-purple-400 hover:bg-purple-500 hover:text-white"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Fazer Login
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
