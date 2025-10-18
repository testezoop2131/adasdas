import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Bot, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentInteraction({ 
  agent, 
  question, 
  options, 
  onResponse, 
  isProcessing 
}) {
  const [selectedOption, setSelectedOption] = useState('');
  const [customResponse, setCustomResponse] = useState('');

  const handleSubmit = () => {
    const response = selectedOption || customResponse;
    if (response.trim()) {
      onResponse(response);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <Card className="w-full max-w-2xl bg-white/95 backdrop-blur-sm">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
          <CardTitle className="flex items-center gap-3 text-purple-900">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold">{agent.name}</div>
              <div className="text-sm font-normal text-purple-600">Interação com Agente de IA</div>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-900 mb-1">Pergunta do Agente:</p>
                  <p className="text-blue-800">{question}</p>
                </div>
              </div>
            </div>

            {options && options.length > 0 ? (
              <div className="space-y-3">
                <Label className="text-sm font-medium text-slate-700">
                  Escolha sua preferência:
                </Label>
                <div className="grid gap-3">
                  {options.map((option, index) => (
                    <Button
                      key={index}
                      variant={selectedOption === option ? "default" : "outline"}
                      className={`justify-start text-left h-auto p-4 ${
                        selectedOption === option 
                          ? "bg-purple-500 hover:bg-purple-600" 
                          : "hover:bg-purple-50"
                      }`}
                      onClick={() => {
                        setSelectedOption(option);
                        setCustomResponse('');
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          selectedOption === option 
                            ? "bg-white border-white" 
                            : "border-purple-300"
                        }`}>
                          {selectedOption === option && (
                            <div className="w-2 h-2 bg-purple-500 rounded-full m-0.5"></div>
                          )}
                        </div>
                        <span className="flex-1">{option}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="custom-response" className="text-sm font-medium text-slate-700">
                  Sua resposta:
                </Label>
                <Input
                  id="custom-response"
                  value={customResponse}
                  onChange={(e) => {
                    setCustomResponse(e.target.value);
                    setSelectedOption('');
                  }}
                  placeholder="Digite sua resposta aqui..."
                  className="w-full"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Button
                onClick={handleSubmit}
                disabled={isProcessing || (!selectedOption && !customResponse.trim())}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 px-8"
              >
                {isProcessing ? 'Processando...' : 'Continuar Geração'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}