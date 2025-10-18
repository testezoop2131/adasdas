
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Instagram, ThumbsUp, Upload, Sparkles, Copy, RefreshCw, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

import { getAnonymousUsage, incrementAnonymousUsage, canUseFeature, getRemainingUses } from '@/components/utils/usageControl';
import UsageLimitModal from '../components/UsageLimitModal';

export default function Marketing() {
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [tipoRoupa, setTipoRoupa] = useState('');
  const [nomeProduto, setNomeProduto] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState('');

  // New state variables for usage control and subscription
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(true);

  // New state variable for debug modal
  const [debugModal, setDebugModal] = useState(null);

  // Check subscription status on component mount
  useEffect(() => {
    checkSubscription();
  }, []);

  const checkSubscription = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      
      if (isAuth) {
        const user = await base44.auth.me();
        const subs = await base44.entities.Subscription.filter({ 
          created_by: user.email,
          status: 'active'
        });
        
        if (subs.length > 0) {
          const subscription = subs[0];
          const endDate = new Date(subscription.end_date);
          const today = new Date();
          
          // Verificar se a assinatura expirou
          if (endDate < today) {
            // Atualizar status para expirado
            await base44.entities.Subscription.update(subscription.id, {
              status: 'expired'
            });
            
            console.log('⚠️ Assinatura expirada - voltando ao plano gratuito');
            setIsSubscribed(false);
            
            // Mostrar modal informando
            alert('⚠️ Sua assinatura expirou!\n\nVocê voltou ao plano gratuito (5 gerações).\nRenove sua assinatura em Planos para continuar com acesso ilimitado.');
          } else {
            setIsSubscribed(true);
          }
        } else {
          setIsSubscribed(false);
        }
      } else {
        setIsSubscribed(false);
      }
    } catch (error) {
      console.error('Erro ao verificar assinatura:', error);
      setIsSubscribed(false);
    } finally {
      setCheckingSubscription(false);
    }
  };

  const platforms = [
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageCircle, color: 'from-green-500 to-green-600' },
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'from-pink-500 to-purple-600' },
    { id: 'facebook', name: 'Facebook', icon: ThumbsUp, color: 'from-blue-500 to-blue-600' }
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const generateMarketingText = async () => {
    // Verificar limite para usuários não autenticados ou não assinantes
    if (!isSubscribed) {
      if (!canUseFeature()) {
        setShowLimitModal(true);
        return;
      }
    }

    if (!selectedPlatform || !uploadedFile || !tipoRoupa) {
      alert('⚠️ Preencha a plataforma, envie a imagem e selecione o tipo de roupa!');
      return;
    }

    setIsGenerating(true);
    setGeneratedText('');
    setDebugModal(null); // Clear debug modal on new generation attempt

    try {
      let configs = [];
      
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const user = await base44.auth.me();
          configs = await base44.entities.APIConfig.filter({ created_by: user.email });
        }
      } catch (error) {
        console.log('Usuário não autenticado, buscando config do admin...');
      }
      
      if (configs.length === 0) {
        const adminEmail = 'soscidadaocopiadora@gmail.com';
        configs = await base44.entities.APIConfig.filter({ created_by: adminEmail });
      }
      
      if (configs.length === 0 || configs[0].active_provider !== 'gemini' || !configs[0].gemini_api_key) {
        alert('⚠️ API Gemini não configurada! Entre em contato com o administrador.');
        setIsGenerating(false);
        return;
      }

      const config = configs[0];
      
      if (!config.working_model || !config.working_version) {
        alert('⚠️ Modelo Gemini não configurado! Entre em contato com o administrador.');
        setIsGenerating(false);
        return;
      }

      const reader = new FileReader();
      const base64Promise = new Promise((resolve) => {
        reader.onload = (e) => resolve(e.target.result.split(',')[1]);
        reader.readAsDataURL(uploadedFile);
      });
      const base64Image = await base64Promise;

      const platformNames = {
        whatsapp: 'WhatsApp',
        instagram: 'Instagram',
        facebook: 'Facebook'
      };

      const platformInstructions = {
        whatsapp: `Formato WhatsApp: texto direto, emojis, informal, máx 150 palavras, call-to-action forte`,
        instagram: `Formato Instagram: envolvente, muitos emojis, hashtags (5-8), máx 180 palavras, aspiracional`,
        facebook: `Formato Facebook: elaborado, emojis moderados, parágrafos curtos, máx 200 palavras, benefícios claros`
      };

      console.log(`🎯 Gerando marketing para ${platformNames[selectedPlatform]}...`);
      console.log(`🔒 Modelo: ${config.working_model}`);
      console.log(`📡 API: ${config.working_version}`);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/${config.working_version}/models/${config.working_model}:generateContent?key=${config.gemini_api_key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                {
                  text: `Create a persuasive ${platformNames[selectedPlatform]} marketing text in Portuguese for this clothing item.

Product Type: ${tipoRoupa}
${nomeProduto ? `Product Name: ${nomeProduto}` : ''}

Instructions: ${platformInstructions[selectedPlatform]}

Write a compelling sales text that describes the clothing, highlights benefits, and includes a strong call-to-action. Make it engaging and suitable for ${platformNames[selectedPlatform]}.

IMPORTANT: Output ONLY the marketing text, no explanations.`
                },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: base64Image
                  }
                }
              ]
            }],
            generationConfig: {
              temperature: 0.8,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 8192  // AUMENTADO DE 600 PARA 8192 (máximo)
            },
            safetySettings: [
              { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
              { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
              { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
              { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
            ]
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // MOSTRAR NA TELA
        setDebugModal({
          title: '🔍 Resposta Completa do Gemini',
          content: JSON.stringify(data, null, 2)
        });
        
        // Verificar se atingiu MAX_TOKENS
        if (data.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
          alert('⚠️ Gemini 2.5 atingiu limite de tokens pensando!\n\nVou tentar gerar de novo com configuração otimizada...');
          
          // Tentar novamente com prompt mais direto
          const retryResponse = await fetch(
            `https://generativelanguage.googleapis.com/${config.working_version}/models/${config.working_model}:generateContent?key=${config.gemini_api_key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    {
                      text: `Write marketing text in Portuguese for ${platformNames[selectedPlatform]}:

Type: ${tipoRoupa}
${nomeProduto ? `Name: ${nomeProduto}` : ''}

${platformInstructions[selectedPlatform]}

Output format: Just the marketing text, nothing else.`
                    },
                    {
                      inline_data: {
                        mime_type: 'image/jpeg',
                        data: base64Image
                      }
                    }
                  ]
                }],
                generationConfig: {
                  temperature: 0.7,
                  topK: 32,
                  topP: 0.9,
                  maxOutputTokens: 8192,
                  candidateCount: 1
                },
                safetySettings: [
                  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
                ]
              })
            }
          );
          
          if (retryResponse.ok) {
            const retryData = await retryResponse.json();
            
            // Atualizar modal com nova tentativa
            setDebugModal({
              title: '🔍 Segunda Tentativa - Resposta do Gemini',
              content: JSON.stringify(retryData, null, 2)
            });
            
            // Tentar extrair texto
            let text = null;
            if (retryData.candidates?.[0]?.content?.parts?.[0]?.text) {
              text = retryData.candidates[0].content.parts[0].text.trim();
            } else if (retryData.candidates?.[0]?.content?.parts) {
              const parts = retryData.candidates[0].content.parts;
              const textParts = parts.filter(p => p.text).map(p => p.text);
              if (textParts.length > 0) {
                text = textParts.join(' ').trim();
              }
            }
            
            if (text && text.length >= 20) {
              setGeneratedText(text);
              setDebugModal(null);
              
              if (!isSubscribed) {
                incrementAnonymousUsage('marketing');
                const remaining = getRemainingUses();
                if (remaining === 0) {
                  setTimeout(() => setShowLimitModal(true), 1000);
                } else if (remaining <= 2) {
                  setShowLimitModal(true);
                }
              }
              
              setIsGenerating(false);
              return;
            }
          }
          
          // Se ainda não funcionou, mostrar erro
          alert('❌ Gemini 2.5 não conseguiu gerar texto.\n\n💡 Recomendação: Configure um modelo diferente em Settings:\n- Gemini 2.0 Flash\n- Gemini 1.5 Flash\n\n📋 Copie a resposta do modal e cole no chat.');
          setIsGenerating(false);
          return;
        }
        
        // Tentar extrair texto normalmente
        let text = null;
        
        // Tentativa 1: candidate.content.parts[0].text
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          text = data.candidates[0].content.parts[0].text.trim();
        }
        // Tentativa 2: Iterar por todos os parts para concatenar
        else if (data.candidates?.[0]?.content?.parts) {
          const parts = data.candidates[0].content.parts;
          const textParts = parts.filter(p => p.text).map(p => p.text);
          if (textParts.length > 0) {
            text = textParts.join(' ').trim();
          }
        }
        
        if (!text || text.length < 20) {
          alert('❌ Não consegui extrair o texto.\n\n📋 Veja o modal com a resposta completa do Gemini e cole no chat.');
          setIsGenerating(false);
          return;
        }
        
        setGeneratedText(text);
        setDebugModal(null);
        
        if (!isSubscribed) {
          incrementAnonymousUsage('marketing');
          const remaining = getRemainingUses();
          if (remaining === 0) {
            setTimeout(() => setShowLimitModal(true), 1000);
          } else if (remaining <= 2) {
            setShowLimitModal(true);
          }
        }
      } else {
        const errorData = await response.json();
        setDebugModal({
          title: '❌ Erro HTTP do Gemini',
          content: JSON.stringify(errorData, null, 2)
        });
        throw new Error(errorData.error?.message || `Erro HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Erro:', error);
      if (!debugModal) {
        alert(`❌ Erro: ${error.message}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedText);
    alert('📋 Texto copiado para a área de transferência!');
  };

  if (checkingSubscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8 flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      {/* Modal de Debug */}
      {debugModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setDebugModal(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4 flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">{debugModal.title}</h3>
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(debugModal.content);
                  alert('📋 Copiado! Cole no chat para eu analisar.');
                }}
                className="bg-white/20 hover:bg-white/30 text-white"
              >
                📋 Copiar
              </Button>
            </div>
            <div className="p-6 overflow-auto max-h-[70vh]">
              <pre className="bg-slate-900 text-green-400 p-4 rounded-lg text-xs whitespace-pre-wrap break-words">
                {debugModal.content}
              </pre>
            </div>
            <div className="p-4 border-t border-slate-700 bg-slate-50 dark:bg-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                💡 Clique em "Copiar" e cole essa resposta no chat para eu analisar o problema!
              </p>
            </div>
          </div>
        </div>
      )}

      {showLimitModal && (
        <UsageLimitModal
          onClose={() => setShowLimitModal(false)}
          remainingUses={getRemainingUses()}
        />
      )}

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Marketing IA
          </h1>
          <p className="text-lg text-slate-300">
            Crie textos persuasivos para suas redes sociais com IA
          </p>
        </div>

        {/* SELEÇÃO DE PLATAFORMA */}
        <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-8 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Para qual plataforma você quer criar o texto?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {platforms.map((platform) => {
              const Icon = platform.icon;
              return (
                <motion.div
                  key={platform.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    onClick={() => setSelectedPlatform(platform.id)}
                    className={`p-8 cursor-pointer transition-all duration-300 ${
                      selectedPlatform === platform.id
                        ? 'bg-gradient-to-br ' + platform.color + ' border-2 border-white scale-105'
                        : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center ${
                        selectedPlatform === platform.id ? 'bg-white/20' : 'bg-slate-600/50'
                      }`}>
                        <Icon className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">{platform.name}</h3>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </Card>

        {/* ANÁLISE DE PRODUTO */}
        <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-8 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Análise de Produto
          </h2>

          {/* Upload de Imagem */}
          <div
            className="border-4 border-dashed border-slate-600 rounded-2xl h-[300px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 transition-colors mb-6 relative overflow-hidden"
            onClick={() => document.getElementById('product-image').click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            {uploadedImage ? (
              <img src={uploadedImage} alt="Produto" className="w-full h-full object-contain p-4" />
            ) : (
              <div className="text-center px-8">
                <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Upload className="w-10 h-10 text-white" />
                </div>
                <p className="text-slate-300 text-lg mb-2 font-semibold">
                  Clique para carregar a imagem do produto
                </p>
                <p className="text-slate-400 text-sm">
                  Envie uma foto clara do produto para análise pela IA
                </p>
              </div>
            )}
          </div>
          <input
            id="product-image"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {/* Tipo de Roupa */}
          <div className="mb-6">
            <Label htmlFor="tipo-roupa" className="text-slate-300 text-base mb-2 block">
              Tipo de Roupa <span className="text-red-400">*</span>
            </Label>
            <Select value={tipoRoupa} onValueChange={setTipoRoupa}>
              <SelectTrigger id="tipo-roupa" className="bg-slate-700/50 border-slate-600 text-white h-14 text-base">
                <SelectValue placeholder="Selecione uma opção..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Camiseta">Camiseta</SelectItem>
                <SelectItem value="Camisa">Camisa</SelectItem>
                <SelectItem value="Blusa">Blusa</SelectItem>
                <SelectItem value="Regata">Regata</SelectItem>
                <SelectItem value="Calça">Calça</SelectItem>
                <SelectItem value="Short">Short</SelectItem>
                <SelectItem value="Saia">Saia</SelectItem>
                <SelectItem value="Vestido">Vestido</SelectItem>
                <SelectItem value="Jaqueta">Jaqueta</SelectItem>
                <SelectItem value="Casaco">Casaco</SelectItem>
                <SelectItem value="Moletom">Moletom</SelectItem>
                <SelectItem value="Jeans">Jeans</SelectItem>
                <SelectItem value="Conjunto">Conjunto</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Nome do Produto */}
          <div>
            <Label htmlFor="nome-produto" className="text-slate-300 text-base mb-2 block">
              Nome do Produto <span className="text-slate-500">(opcional)</span>
            </Label>
            <Input
              id="nome-produto"
              value={nomeProduto}
              onChange={(e) => setNomeProduto(e.target.value)}
              placeholder="Ex: Vestido Longo de Verão"
              className="bg-slate-700/50 border-slate-600 text-white h-14 text-base"
            />
          </div>
        </Card>

        {/* BOTÃO GERAR */}
        <Button
          onClick={generateMarketingText}
          disabled={isGenerating || !selectedPlatform || !uploadedImage || !tipoRoupa}
          className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white h-16 text-xl font-bold rounded-2xl shadow-2xl mb-8"
        >
          {isGenerating ? (
            <>
              <Zap className="w-6 h-6 mr-2 animate-spin" />
              Gerando texto persuasivo...
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6 mr-2" />
              Gerar Texto ✨
            </>
          )}
        </Button>

        {/* RESULTADO */}
        {generatedText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">📱 Texto Gerado</h2>
                <div className="flex gap-3">
                  <Button
                    onClick={copyToClipboard}
                    variant="outline"
                    className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </Button>
                  <Button
                    onClick={generateMarketingText}
                    disabled={isGenerating}
                    variant="outline"
                    className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Gerar Novo
                  </Button>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-6">
                <Textarea
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  className="bg-transparent border-0 text-white text-base leading-relaxed min-h-[300px] resize-none focus-visible:ring-0"
                  placeholder="O texto gerado aparecerá aqui..."
                />
              </div>

              <p className="text-xs text-slate-400 mt-4 text-center">
                💡 Você pode editar o texto diretamente antes de copiar
              </p>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
