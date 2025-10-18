
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Sparkles, Download, Share2, Image, X, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

import { getAnonymousUsage, incrementAnonymousUsage, canUseFeature, getRemainingUses } from '@/components/utils/usageControl';
import UsageLimitModal from '../components/UsageLimitModal';

export default function Acessorios() {
  const [uploadedAccessories, setUploadedAccessories] = useState([]);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  
  // Novo campo: Tipo de Foto
  const [tipoFoto, setTipoFoto] = useState('corpo_inteiro');
  
  const [tipoModelo, setTipoModelo] = useState('mulher');
  const [idadeAparente, setIdadeAparente] = useState('18-25 anos');
  const [tipoCorpo, setTipoCorpo] = useState('corpo atlético');
  const [cabelo, setCabelo] = useState('cabelo longo e liso');
  const [acaoPose, setAcaoPose] = useState('sorrindo naturalmente');
  const [local, setLocal] = useState('estúdio profissional');
  const [horario, setHorario] = useState('luz do dia brilhante');
  const [estiloCenario, setEstiloCenario] = useState('urbano moderno');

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
            setIsSubscribed(false);
            alert('⚠️ Sua assinatura expirou!\n\nVocê voltou ao plano gratuito (5 gerações).');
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

  const handleAccessoryUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadedAccessories(prev => [...prev, {
            id: Date.now() + Math.random(),
            preview: e.target.result,
            file: file,
            type: 'acessório'
          }]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadedAccessories(prev => [...prev, {
            id: Date.now() + Math.random(),
            preview: e.target.result,
            file: file,
            type: 'acessório'
          }]);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeAccessory = (id) => {
    setUploadedAccessories(prev => prev.filter(acc => acc.id !== id));
  };

  const updateAccessoryType = (id, type) => {
    setUploadedAccessories(prev => prev.map(acc => 
      acc.id === id ? { ...acc, type } : acc
    ));
  };

  const handleGenerateImage = async () => {
    if (!isSubscribed) {
      if (!canUseFeature()) {
        setShowLimitModal(true);
        return;
      }
    }

    if (uploadedAccessories.length === 0) {
      alert('⚠️ Por favor, envie pelo menos um acessório!');
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);
    setRefinementText('');
    
    try {
      setGenerationStep('🎨 Preparando geração...');
      
      const accessoriesDescription = uploadedAccessories.map(acc => 
        `${acc.type} from reference image`
      ).join(', ');
      
      let prompt = '';
      
      if (tipoFoto === 'foco_objeto') {
        // Foco no objeto específico
        const mainAccessoryType = uploadedAccessories.length > 0 ? uploadedAccessories[0].type : '';
        
        let focusArea = '';
        if (mainAccessoryType.includes('óculos') || mainAccessoryType.includes('brinco') || mainAccessoryType.includes('colar')) {
          focusArea = 'Close-up fashion photography focusing on face and head area';
        } else if (mainAccessoryType.includes('sapato')) {
          focusArea = 'Close-up fashion photography focusing on feet and shoes';
        } else if (mainAccessoryType.includes('bolsa')) {
          focusArea = 'Close-up fashion photography focusing on hands holding bag';
        } else if (mainAccessoryType.includes('relógio') || mainAccessoryType.includes('pulseira')) {
          focusArea = 'Close-up fashion photography focusing on hands and wrists';
        } else if (mainAccessoryType.includes('cinto')) {
          focusArea = 'Close-up fashion photography focusing on waist area';
        } else {
          focusArea = 'Close-up fashion photography focusing on the accessory';
        }
        
        prompt = `${focusArea}, high quality 8K resolution, professional lighting.

The model is wearing/using: ${accessoriesDescription}, preserving exact colors, patterns, and details from the reference images.

Studio lighting, professional fashion catalog quality, sharp focus, detailed textures, minimal background.`;
      } else {
        // Corpo inteiro
        prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

Model: ${idadeAparente} ${tipoModelo}, ${tipoCorpo}, ${cabelo}, ${acaoPose}.
Location: ${local}, ${horario}, ${estiloCenario} style.

The model is wearing/using: ${accessoriesDescription}, preserving exact colors, patterns, and details from the reference images.

Studio lighting, professional fashion catalog quality, sharp focus, detailed textures.`;
      }
      
      console.log('🎨 Prompt gerado:', prompt);
      
      setGenerationStep('✨ Gerando modelo com acessórios (30-45 segundos)...');
      
      const result = await base44.integrations.Core.GenerateImage({ prompt });
      
      if (result && result.url) {
        setGeneratedImage(result.url);
        
        await base44.entities.ImageTransformation.create({
          original_image_url: uploadedAccessories[0]?.preview || '',
          transformed_image_url: result.url,
          status: 'completed',
          refinement_prompt: prompt,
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

    setIsRefining(true);
    
    try {
      setGenerationStep('🎨 Refinando imagem...');
      
      let prompt = '';
      
      if (maintainConsistency) {
        if (tipoFoto === 'foco_objeto') {
          prompt = `Professional close-up fashion photography, high quality 8K resolution.

MAINTAIN EXACT CHARACTERISTICS:
- SAME ACCESSORIES: Preserve all accessories from previous image
- SAME ANGLE AND COMPOSITION

APPLY ONLY THESE CHANGES:
${refinementText}

Studio lighting, professional quality, sharp focus.`;
        } else {
          prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

MAINTAIN EXACT CHARACTERISTICS - DO NOT CHANGE:
- SAME PERSON: ${idadeAparente} ${tipoModelo}
- SAME BODY: ${tipoCorpo}
- SAME HAIR: ${cabelo}
- SAME ACCESSORIES: Preserve all accessories from previous image
- PRESERVE ALL: Face, body type, hair style, accessories

APPLY ONLY THESE CHANGES:
${refinementText}

Location: ${local}, ${horario}, ${estiloCenario} style.
Studio lighting, professional quality, sharp focus.`;
        }
      } else {
        prompt = `Professional fashion photography, high quality 8K resolution, realistic lighting.

Based on the previous image, apply these changes:
${refinementText}

Studio lighting, professional quality, sharp focus.`;
      }
      
      console.log('🔧 Prompt de refinamento:', prompt);
      
      setGenerationStep('✨ Gerando versão refinada (30-45 segundos)...');
      
      const result = await base44.integrations.Core.GenerateImage({ prompt });
      
      if (result && result.url) {
        setGeneratedImage(result.url);
        
        await base44.entities.ImageTransformation.create({
          original_image_url: uploadedAccessories[0]?.preview || '',
          transformed_image_url: result.url,
          status: 'completed',
          refinement_prompt: prompt,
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
        
        setRefinementText('');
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
    link.download = `acessorios-${Date.now()}.png`;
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
            Prova Acessórios
          </h1>
          <p className="text-lg text-slate-300">
            Visualize sapatos, bolsas, óculos e outros acessórios em modelos realistas
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* ÁREA DE UPLOAD */}
          <div>
            <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-6">
              <h2 className="text-xl font-bold text-white mb-4">Enviar Acessórios</h2>
              
              <div
                className="border-4 border-dashed border-slate-600 rounded-2xl h-[300px] flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 transition-colors relative overflow-hidden mb-6"
                onClick={() => document.getElementById('accessory-upload').click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <div className="text-center px-8">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <Plus className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-slate-300 text-lg mb-2 font-semibold">
                    Clique ou arraste acessórios aqui
                  </p>
                  <p className="text-slate-400 text-sm mb-4">
                    Sapatos, bolsas, óculos, relógios, etc.
                  </p>
                  <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-3 text-sm text-blue-200">
                    <strong>💡 Dica:</strong> Você pode enviar múltiplos acessórios
                  </div>
                </div>
              </div>
              
              <input
                id="accessory-upload"
                type="file"
                accept="image/*"
                multiple
                onChange={handleAccessoryUpload}
                className="hidden"
              />

              {uploadedAccessories.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-300">Acessórios Adicionados ({uploadedAccessories.length})</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {uploadedAccessories.map((accessory) => (
                      <div key={accessory.id} className="relative bg-slate-700/50 rounded-lg p-2">
                        <img 
                          src={accessory.preview} 
                          alt="Acessório" 
                          className="w-full h-24 object-cover rounded-lg mb-2"
                        />
                        <Select 
                          value={accessory.type} 
                          onValueChange={(value) => updateAccessoryType(accessory.id, value)}
                        >
                          <SelectTrigger className="bg-slate-600/50 border-slate-500 text-white text-xs h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sapato">Sapato</SelectItem>
                            <SelectItem value="bolsa">Bolsa</SelectItem>
                            <SelectItem value="óculos">Óculos</SelectItem>
                            <SelectItem value="relógio">Relógio</SelectItem>
                            <SelectItem value="chapéu">Chapéu</SelectItem>
                            <SelectItem value="colar">Colar</SelectItem>
                            <SelectItem value="brinco">Brinco</SelectItem>
                            <SelectItem value="pulseira">Pulseira</SelectItem>
                            <SelectItem value="lenço">Lenço</SelectItem>
                            <SelectItem value="cinto">Cinto</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          onClick={() => removeAccessory(accessory.id)}
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 bg-red-500 hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* PERSONALIZAÇÃO DO MODELO */}
          <Card className="bg-slate-800/50 backdrop-blur border-slate-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Personalizar Modelo</h2>
            
            <div className="space-y-4">
              {/* TIPO DE FOTO - SEMPRE VISÍVEL */}
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  Tipo de Foto
                </label>
                <Select value={tipoFoto} onValueChange={setTipoFoto}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corpo_inteiro">Corpo Inteiro</SelectItem>
                    <SelectItem value="foco_objeto">Foco no Objeto</SelectItem>
                  </SelectContent>
                </Select>
                {tipoFoto === 'foco_objeto' && (
                  <p className="text-xs text-blue-300 mt-2">
                    📸 A imagem mostrará apenas a área específica do acessório (ex: rosto para óculos, pés para sapatos)
                  </p>
                )}
              </div>

              {/* CAMPOS CONDICIONAIS - APENAS PARA CORPO INTEIRO */}
              {tipoFoto === 'corpo_inteiro' && (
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
              )}
            </div>
          </Card>
        </div>

        {/* BOTÃO GERAR */}
        <Button 
          onClick={handleGenerateImage}
          disabled={isGenerating || uploadedAccessories.length === 0}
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
              ✨ Gerar Modelo com Acessórios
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
                    placeholder="Ex: mudar fundo para praia, adicionar mais iluminação, ajustar posição do modelo..."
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
                    ✨ Manter Consistência do Modelo e Acessórios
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
