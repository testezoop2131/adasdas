import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, CreditCard } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col bg-[#1a1d2e]">
      {/* Header */}
      <div className="bg-[#252938] border-b border-[#2d3348] px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Checkout - Plano Premium</h1>
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span>Pagamento Seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <span>R$ 50,00/mês</span>
              </div>
            </div>
          </div>
          <Button
            onClick={() => navigate(createPageUrl('Planos'))}
            variant="outline"
            className="bg-white/10 border-purple-400 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      </div>

      {/* Iframe Container */}
      <div className="flex-1 overflow-hidden">
        <iframe
          src="https://www.asaas.com/c/dc89ifyirlhdo1y2"
          className="w-full h-full border-0"
          title="Checkout Asaas - Manequim IA Moda Center"
          allow="payment"
        />
      </div>
    </div>
  );
}