
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Sparkles, Download, Share2, RefreshCw, Image } from 'lucide-react';
import { motion } from 'framer-motion';

import { getAnonymousUsage, incrementAnonymousUsage, canUseFeature, getRemainingUses } from '@/components/utils/usageControl';
import UsageLimitModal from '../components/UsageLimitModal';

export default function Transform() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  
  const [tipoModelo, setTipoModelo] = useState('mulher');
  const [idadeAparente, setIdadeAparente] = useState('18-25 anos');
  const [tipoCorpo, setTipoCorpo] = useState('corpo atlético');
  const [cabelo, setCabelo] = useState('cabelo longo e liso');
  const [acaoPose, setAcaoPose] = useState('sorrindo naturalmente');
  const [local, setLocal] = useState('estúdio profissional');
  const [horario, setHorario] = useState('luz do dia brilhante');
  const [estiloCenario, setEstiloCenario] = useState('urbano moderno');

  // Novo estado para refinamento
  const [refinementText, setRefinementText] = useState('');
  const [maintainConsistency, setMaintainConsistency] = useState(true);
  const [isRefining, setIsRefining] = useState(false);

  const [showLimitModal, setShowLimitModal] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(true);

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
          
          if (endDate < today) {
            await base44.entities.Subscription.update(subscription.id, {
              status: 'expired'
            });
            
            console.log('⚠️ Assinatura expirada - voltando ao plano gratuito');
            setIsSubscribed(false);
            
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

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target.result);
      reader.readAsDataURL(file);
      setGeneratedImage(null); // Clear generated image on new upload
      setRefinementText(''); // Clear refinement text
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target.result);
      reader.readAsDataURL(file);
      setGeneratedImage(null); // Clear generated image on new upload
      setRefinementText(''); // Clear refinement text
    }
  };

  const handleGenerateImage = async () => {
    if (!isSubscribed) {
      if (!canUseFeature()) {
        setShowLimitModal(true);
        return;
      }
    }

    if (!uploadedFile) {
      alert('⚠️ Por favor, envie a imagem da roupa primeiro!');
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);
    setRefinementText(''); // Limpar texto de refinamento
    
    try {
      // Construir prompt baseado nas personalizações do modelo
      setGenerationStep('🎨 Preparando geração...');
      
      const prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

Model: ${idadeAparente} ${tipoModelo}, ${tipoCorpo}, ${cabelo}, ${acaoPose}.
Location: ${local}, ${horario}, ${estiloCenario} style.

The model is wearing the exact same clothing from the reference image, preserving all colors, patterns, and details.

Studio lighting, professional fashion catalog quality, sharp focus, detailed textures.`;
      
      console.log('🎨 Prompt gerado:', prompt);
      
      setGenerationStep('✨ Gerando modelo realista (30-45 segundos)...');
      
      const result = await base44.integrations.Core.GenerateImage({ prompt });
      
      if (result && result.url) {
        setGeneratedImage(result.url);
        
        await base44.entities.ImageTransformation.create({
          original_image_url: uploadedImage || '',
          transformed_image_url: result.url,
          status: 'completed',
          refinement_prompt: prompt, // Store the initial prompt as refinement_prompt for tracking
        });
        
        if (!isSubscribed) {
          incrementAnonymousUsage('transform');
          const remaining = getRemainingUses();
          if (remaining === 0) {
            setTimeout(() => setShowLimitModal(true), 1000);
          } else if (remaining <= 2) {
            setShowLimitModal(true);
          }
        }
        
        console.log('✅ Geração completa!');
        setGenerationStep('');
      } else {
        throw new Error('Resposta inválida da API');
      }
    } catch (error) {
      console.error('❌ Erro:', error);
      alert(`❌ Erro ao gerar imagem: ${error.message}\n\nTente novamente.`);
      setGenerationStep('');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefineImage = async () => {
    if (!refinementText.trim()) {
      alert('⚠️ Digite o que deseja refinar na imagem!');
      return;
    }

    if (!isSubscribed) {
      if (!canUseFeature()) {
        setShowLimitModal(true);
        return;
      }
    }

    if (!generatedImage) {
        alert('⚠️ Por favor, gere uma imagem primeiro para poder refiná-la!');
        return;
    }

    setIsRefining(true);
    
    try {
      setGenerationStep('🎨 Refinando imagem...');
      
      let prompt = '';
      
      if (maintainConsistency) {
        // Manter características do modelo E das roupas
        prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

MAINTAIN EXACT CHARACTERISTICS - DO NOT CHANGE:
- SAME PERSON: ${idadeAparente} ${tipoModelo}
- SAME BODY: ${tipoCorpo}
- SAME HAIR: ${cabelo}
- SAME CLOTHING: Exact same outfit, colors, patterns, and details from previous image
- PRESERVE ALL: Face, body type, hair style, clothing

APPLY ONLY THESE CHANGES:
${refinementText}

Location: ${local}, ${horario}, ${estiloCenario} style.
Studio lighting, professional quality, sharp focus.`;
      } else {
        // Permitir mudanças completas
        prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

Based on the previous image, apply these changes:
${refinementText}

Studio lighting, professional quality, sharp focus.`;
      }
      
      console.log('🔧 Prompt de refinamento:', prompt);
      
      setGenerationStep('✨ Gerando versão refinada (30-45 segundos)...');
      
      // Call the API with the last generated image and the refinement prompt
      const result = await base44.integrations.Core.GenerateImage({
        prompt: prompt,
        image_url: generatedImage // Pass the last generated image for refinement
      });
      
      if (result && result.url) {
        setGeneratedImage(result.url);
        
        await base44.entities.ImageTransformation.create({
          original_image_url: uploadedImage || '', // Original upload
          transformed_image_url: result.url, // New refined image
          status: 'completed',
          refinement_prompt: prompt, // Store the refinement prompt
        });
        
        if (!isSubscribed) {
          incrementAnonymousUsage('transform');
          const remaining = getRemainingUses();
          if (remaining === 0) {
            setTimeout(() => setShowLimitModal(true), 1000);
          } else if (remaining <= 2) {
            setShowLimitModal(true);
          }
        }
        
        setRefinementText(''); // Limpar após refinar
        console.log('✅ Refinamento completo!');
        setGenerationStep('');
      } else {
        throw new Error('Resposta inválida da API');
      }
    } catch (error) {
      console.error('❌ Erro:', error);
      alert(`❌ Erro ao refinar imagem: ${error.message}\n\nTente novamente.`);
      setGenerationStep('');
    } finally {
      setIsRefining(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `modelo-${Date.now()}.png`;
    link.click();
  };

  const handleShare = () => {
    if (!generatedImage) return;
    navigator.clipboard.writeText(generatedImage);
    alert('📋 Link copiado!');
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
      {showLimitModal && (
        <UsageLimitModal
          onClose={() => setShowLimitModal(false)}
          remainingUses={getRemainingUses()}
        />
      )}

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Criar Modelo Realista
          </h1>
          <p className="text-lg text-slate-300">
            Transforme manequim de vitrine em modelo humano realista
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* ÁREA DE UPLOAD */}
          <div>
            <Card className="bg-slate-800/50 backdrop-blur border-slate-700">
              <div
                className="border-4 border-dashed border-slate-600 rounded-2xl h-[500px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 transition-colors relative overflow-hidden"
                onClick={() => document.getElementById('image-upload').click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                {uploadedImage ? (
                  <div className="relative w-full h-full">
                    <img src={uploadedImage} alt="Upload" className="w-full h-full object-contain p-4" />
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                      📷 Imagem Carregada
                    </div>
                  </div>
                ) : (
                  <div className="text-center px-8">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                      <Image className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-slate-300 text-lg mb-2 font-semibold">
                      Clique ou arraste a imagem do manequim aqui
                    </p>
                    <p className="text-slate-400 text-sm mb-4">
                      Envie uma foto clara da roupa no manequim de vitrine
                    </p>
                    <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-3 text-sm text-blue-200">
                      <strong>💡 Dica:</strong> Use fotos com boa iluminação para melhores resultados
                    </div>
                  </div>
                )}
              </div>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </Card>
          </div>

          {/* PERSONALIZAÇÃO DO MODELO */}
          <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Personalizar Modelo</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Tipo de Modelo
                </label>
                <Select value={tipoModelo} onValueChange={setTipoModelo}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mulher">Mulher</SelectItem>
                    <SelectItem value="homem">Homem</SelectItem>
                    <SelectItem value="modelo não-binário">Modelo Não-Binário</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Idade Aparente
                </label>
                <Select value={idadeAparente} onValueChange={setIdadeAparente}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="18-25 anos">18-25 anos</SelectItem>
                    <SelectItem value="26-35 anos">26-35 anos</SelectItem>
                    <SelectItem value="36-45 anos">36-45 anos</SelectItem>
                    <SelectItem value="46-55 anos">46-55 anos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Tipo de Corpo
                </label>
                <Select value={tipoCorpo} onValueChange={setTipoCorpo}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corpo ampulheta">Corpo ampulheta</SelectItem>
                    <SelectItem value="corpo atlético">Corpo atlético</SelectItem>
                    <SelectItem value="corpo esbelto">Corpo esbelto</SelectItem>
                    <SelectItem value="corpo curvilíneo">Corpo curvilíneo</SelectItem>
                    <SelectItem value="corpo plus size">Corpo plus size</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Cabelo
                </label>
                <Select value={cabelo} onValueChange={setCabelo}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cabelo longo e liso">Longo e liso</SelectItem>
                    <SelectItem value="cabelo longo e ondulado">Longo e ondulado</SelectItem>
                    <SelectItem value="cabelo longo e cacheado">Longo e cacheado</SelectItem>
                    <SelectItem value="cabelo de comprimento médio">Cabelo médio</SelectItem>
                    <SelectItem value="cabelo curto">Cabelo curto</SelectItem>
                    <SelectItem value="corte militar">Raspado</SelectItem>
                    <SelectItem value="careca">Careca</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Ação/Pose
                </label>
                <Select value={acaoPose} onValueChange={setAcaoPose}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sorrindo naturalmente">Sorrindo</SelectItem>
                    <SelectItem value="em pé confiante">Em pé confiante</SelectItem>
                    <SelectItem value="pose de ensaio fotográfico">Pose de ensaio fotográfico</SelectItem>
                    <SelectItem value="caminhando para frente">Caminhando</SelectItem>
                    <SelectItem value="sentado elegantemente">Sentado elegante</SelectItem>
                    <SelectItem value="olhando para a câmera">Olhando para câmera</SelectItem>
                    <SelectItem value="foto de perfil">Perfil</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Local
                </label>
                <Select value={local} onValueChange={setLocal}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="estúdio profissional">Estúdio com fundo neutro</SelectItem>
                    <SelectItem value="fundo branco sem emendas">Fundo branco infinito</SelectItem>
                    <SelectItem value="ambiente externo urbano">Ambiente urbano</SelectItem>
                    <SelectItem value="ambiente externo natural">Ambiente natural</SelectItem>
                    <SelectItem value="interior moderno">Interior moderno</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Horário
                </label>
                <Select value={horario} onValueChange={setHorario}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="luz do dia brilhante">Luz do dia</SelectItem>
                    <SelectItem value="luz suave da manhã">Luz da manhã</SelectItem>
                    <SelectItem value="hora dourada">Pôr do sol</SelectItem>
                    <SelectItem value="iluminação de estúdio profissional">Iluminação de estúdio</SelectItem>
                    <SelectItem value="luz noturna">Luz noturna</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Estilo do Cenário
                </label>
                <Select value={estiloCenario} onValueChange={setEstiloCenario}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urbano moderno">Urbano moderno</SelectItem>
                    <SelectItem value="minimalista limpo">Minimalista limpo</SelectItem>
                    <SelectItem value="editorial de alta moda">Editorial de moda</SelectItem>
                    <SelectItem value="estilo de vida casual">Estilo de vida casual</SelectItem>
                    <SelectItem value="luxo elegante">Luxo elegante</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </div>

        {/* BOTÃO GERAR */}
        <Button 
          onClick={handleGenerateImage}
          disabled={isGenerating || !uploadedFile}
          className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white h-20 text-xl font-bold rounded-2xl shadow-2xl"
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-6 h-6 mr-2 animate-spin" />
              {generationStep || 'Processando...'}
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6 mr-2" />
              ✨ Gerar Modelo Realista
            </>
          )}
        </Button>

        {/* RESULTADO */}
        {generatedImage && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-6">
              <h2 className="text-xl font-bold text-white mb-4">🎉 Transformação Completa!</h2>
              
              <div className="bg-slate-900/50 rounded-lg h-[600px] mb-6 flex items-center justify-center overflow-hidden">
                <img src={generatedImage} alt="Resultado" className="max-w-full max-h-full object-contain" />
              </div>

              {/* CAMPO DE REFINAMENTO */}
              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Refinar Imagem (opcional)
                  </label>
                  <textarea
                    value={refinementText}
                    onChange={(e) => setRefinementText(e.target.value)}
                    placeholder="Ex: mudar fundo para praia, adicionar óculos de sol, ajustar iluminação..."
                    className="w-full h-24 bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                <div className="flex items-center gap-3 bg-slate-700/30 p-4 rounded-lg border border-slate-600">
                  <input
                    type="checkbox"
                    id="maintain-consistency"
                    checked={maintainConsistency}
                    onChange={(e) => setMaintainConsistency(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-500 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 bg-slate-700 cursor-pointer"
                  />
                  <label htmlFor="maintain-consistency" className="text-slate-300 font-medium cursor-pointer">
                    ✨ Manter Consistência do Modelo e das Roupas
                  </label>
                </div>

                <Button
                  onClick={handleRefineImage}
                  disabled={isRefining || !refinementText.trim()}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white h-14 text-lg font-bold rounded-xl"
                >
                  {isRefining ? (
                    <>
                      <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                      {generationStep || 'Refinando...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      🎨 Refinar Imagem
                    </>
                  )}
                </Button>
              </div>

              {/* BOTÕES DE AÇÃO */}
              <div className="flex gap-3">
                <Button 
                  onClick={handleDownload}
                  variant="outline"
                  className="flex-1 bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar HD
                </Button>
                
                <Button 
                  onClick={handleShare}
                  variant="outline"
                  className="flex-1 bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
