
import React, { useState, useEffect } from 'react';
import { Agent } from '@/api/entities';
import { Card } from '@/components/ui/card';
import { 
  User, 
  LayoutGrid, 
  Instagram, 
  ShoppingCart, 
  PartyPopper, 
  Camera, 
  Bot 
} from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap = {
  User,
  LayoutGrid,
  Instagram,
  ShoppingCart,
  PartyPopper,
  Camera,
  Bot
};

export default function AgentSelection({ onSelectAgent }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgents = async () => {
      setLoading(true);
      try {
        const agentList = await Agent.list();
        
        // Filtrar apenas agentes que têm image_prompt ou prompt_template
        const validAgents = agentList.filter(agent => 
          agent.image_prompt || agent.prompt_template
        );
        
        setAgents(validAgents);
        
        // Se não houver agentes válidos, mostrar mensagem
        if (validAgents.length === 0) {
          console.warn('Nenhum agente com prompt configurado encontrado');
        }
      } catch (error) {
        console.error("Failed to fetch agents:", error);
      }
      setLoading(false);
    };
    fetchAgents();
  }, []);

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array(6).fill(0).map((_, i) => (
          <Card key={i} className="h-48 animate-pulse bg-slate-100"></Card>
        ))}
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="text-slate-600 mb-4">
          <p className="text-lg font-semibold mb-2">Nenhum agente configurado</p>
          <p className="text-sm">Vá para Configurações → Configurar Agentes para criar seus agentes de IA</p>
        </div>
      </Card>
    );
  }

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-800">Escolha um Agente de IA</h2>
        <p className="text-slate-500 mt-2">Cada agente é especializado em um tipo específico de transformação.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent, index) => {
          const Icon = iconMap[agent.icon] || Bot;
          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                onClick={() => onSelectAgent(agent)}
                className="p-6 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col items-start h-full border-2 hover:border-purple-300"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4 shadow-lg">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{agent.name}</h3>
                <p className="text-sm text-slate-600 flex-grow">{agent.description}</p>
                <div className="mt-4 text-xs text-purple-600 font-medium">
                  Clique para selecionar →
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
