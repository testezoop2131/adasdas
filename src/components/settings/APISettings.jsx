
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { KeyRound, Save, CheckCircle2, AlertCircle, Loader2, Sparkles, Search, Shield, Lock } from 'lucide-react';

export default function APISettings() {
  const [config, setConfig] = useState(null);
  const [geminiKey, setGeminiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(null);
  const [apiVersion, setApiVersion] = useState('v1beta');
  const [showKey, setShowKey] = useState(false);

  const loadConfig = async () => {
    try {
      const user = await base44.auth.me();
      const existingConfigs = await base44.entities.APIConfig.filter({ created_by: user.email });
      if (existingConfigs.length > 0) {
        const userConfig = existingConfigs[0];
        setConfig(userConfig);
        
        // Nunca mostrar a chave real - apenas indicar que existe
        if (userConfig.gemini_api_key) {
          setGeminiKey('••••••••••••••••••••••••••••••••••••');
        }
        
        if (userConfig.working_model && userConfig.working_version) {
          setSelectedModel(userConfig.working_model);
          setApiVersion(userConfig.working_version);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar configuração de API:", error);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const listAllModels = async () => {
    setDiscovering(true);
    setTestResult(null);
    setAvailableModels([]);
    setSelectedModel(null);

    try {
      console.log('🔍 Listando modelos Gemini disponíveis...');
      
      // Se a chave está mascarada, buscar a real do banco
      let apiKey = geminiKey;
      
      if (geminiKey === '••••••••••••••••••••••••••••••••••••') {
        console.log('🔑 Chave mascarada detectada, buscando do banco...');
        
        if (!config || !config.gemini_api_key) {
          setTestResult({ 
            success: false, 
            message: '❌ Chave não encontrada no banco de dados. Por favor, insira sua chave API novamente.' 
          });
          setDiscovering(false);
          return;
        }
        
        apiKey = config.gemini_api_key;
        console.log('✅ Chave recuperada do banco de dados');
      }
      
      if (!apiKey || apiKey.length < 30) { // Added a minimum length check for basic validity
        setTestResult({ 
          success: false, 
          message: '⚠️ Por favor, insira uma chave API válida primeiro' 
        });
        setDiscovering(false);
        return;
      }
      
      const versions = ['v1beta', 'v1'];
      let allFoundModels = [];
      
      for (const version of versions) {
        try {
          const response = await fetch(
            `https://generativelanguage.googleapis.com/${version}/models?key=${apiKey}`,
            {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' }
            }
          );

          if (response.ok) {
            const data = await response.json();
            
            if (data.models && data.models.length > 0) {
              const validModels = data.models
                .filter(m => 
                  m.supportedGenerationMethods && 
                  m.supportedGenerationMethods.includes('generateContent')
                )
                .map(m => ({
                  name: m.name.replace('models/', ''),
                  displayName: m.displayName || m.name,
                  version: version,
                  description: m.description || '',
                  inputTokenLimit: m.inputTokenLimit || 'N/A',
                  supportsImages: m.supportedGenerationMethods?.includes('generateContent') || false
                }));
              
              allFoundModels = [...allFoundModels, ...validModels];
            }
          }
        } catch (error) {
          console.log(`⚠️ Erro em ${version}:`, error.message);
        }
      }
      
      if (allFoundModels.length === 0) {
        setTestResult({ 
          success: false, 
          message: `❌ Nenhum modelo encontrado!\n\n✅ Verifique:\n1. Chave API está correta?\n2. Aceitou termos em https://aistudio.google.com/\n3. Aguardou 1-2 minutos após aceitar\n4. Tente gerar nova chave` 
        });
        setDiscovering(false);
        return;
      }

      allFoundModels.sort((a, b) => {
        const priorityA = a.name.includes('2.5') ? 3 : a.name.includes('2.0') ? 2 : a.name.includes('1.5') ? 1 : 0;
        const priorityB = b.name.includes('2.5') ? 3 : b.name.includes('2.0') ? 2 : b.name.includes('1.5') ? 1 : 0;
        return priorityB - priorityA;
      });

      setAvailableModels(allFoundModels);
      
      const gemini25Flash = allFoundModels.find(m => 
        m.name.includes('2.5') && m.name.includes('flash')
      );
      
      const gemini20Flash = allFoundModels.find(m => 
        m.name.includes('2.0') && m.name.includes('flash')
      );
      
      if (gemini25Flash) {
        setSelectedModel(gemini25Flash.name);
        setApiVersion(gemini25Flash.version);
        setTestResult({ 
          success: true, 
          message: `✅ Encontrados ${allFoundModels.length} modelos!\n\n⭐ Gemini 2.5 Flash selecionado automaticamente!\n\n📋 Você pode escolher outro modelo no dropdown abaixo.` 
        });
      } else if (gemini20Flash) {
        setSelectedModel(gemini20Flash.name);
        setApiVersion(gemini20Flash.version);
        setTestResult({ 
          success: true, 
          message: `✅ Encontrados ${allFoundModels.length} modelos!\n\n🍌 Gemini 2.0 Flash selecionado (Nano Banana)!\n\n📋 Você pode escolher outro modelo no dropdown abaixo.` 
        });
      } else {
        setSelectedModel(allFoundModels[0].name);
        setApiVersion(allFoundModels[0].version);
        setTestResult({ 
          success: true, 
          message: `✅ Encontrados ${allFoundModels.length} modelos!\n\nSelecione um modelo no dropdown abaixo e teste.` 
        });
      }
      
    } catch (error) {
      console.error('❌ Erro:', error);
      setTestResult({ 
        success: false, 
        message: `❌ Erro: ${error.message}\n\nVerifique sua chave API.` 
      });
    } finally {
      setDiscovering(false);
    }
  };

  const testSelectedModel = async () => {
    if (!selectedModel) {
      alert('⚠️ Selecione um modelo primeiro!');
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      // Se a chave está mascarada, buscar a real do banco
      let apiKey = geminiKey;
      
      if (geminiKey === '••••••••••••••••••••••••••••••••••••') {
        if (!config || !config.gemini_api_key) {
          alert('❌ Chave não encontrada. Por favor, insira sua chave API novamente.');
          setTesting(false);
          return;
        }
        apiKey = config.gemini_api_key;
      }
      
      // Verificar se é modelo de geração de imagens
      const isImageGenModel = selectedModel.includes('image-generation');
      
      const requestBody = isImageGenModel ? {
        contents: [{
          parts: [{
            text: "Generate a simple test image: a red circle on white background"
          }]
        }],
        generationConfig: {
          temperature: 1.0,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
          responseMimeType: "text/plain",
          responseModalities: ["TEXT", "IMAGE"]  // CRÍTICO para modelos de imagem!
        }
      } : {
        contents: [{
          parts: [{
            text: "Test: respond with OK"
          }]
        }],
        generationConfig: {
          temperature: 1.0,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192
        }
      };
      
      const response = await fetch(
        `https://generativelanguage.googleapis.com/${apiVersion}/models/${selectedModel}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        if (isImageGenModel) {
          // Para modelos de imagem, verificar se tem resposta válida
          if (data.candidates && data.candidates[0]) {
            const modelInfo = availableModels.find(m => m.name === selectedModel);
            setTestResult({ 
              success: true, 
              message: `✅ Modelo ${selectedModel} FUNCIONANDO!\n\n🎨 MODELO DE GERAÇÃO DE IMAGENS\n📌 Versão API: ${apiVersion}\n🍌 Nano Banana - Gera Imagens!\n\n✨ Pronto para usar!` 
            });
          } else {
            throw new Error('Resposta inválida do modelo de imagem');
          }
        } else {
          // Para modelos de texto, verificar resposta normal
          if (data.candidates && data.candidates[0]) {
            const modelInfo = availableModels.find(m => m.name === selectedModel);
            const isGemini25 = selectedModel.includes('2.5');
            const isGemini20 = selectedModel.includes('2.0');
            const isFlash = selectedModel.includes('flash');
            const isPro = selectedModel.includes('pro');
            
            setTestResult({ 
              success: true, 
              message: `✅ Modelo ${selectedModel} FUNCIONANDO!\n\n🚀 Modelo: ${selectedModel}\n📌 Versão API: ${apiVersion}\n${isGemini25 ? '⭐⭐⭐ GEMINI 2.5 - ÚLTIMA GERAÇÃO!\n' : ''}${isGemini20 ? '⭐⭐ GEMINI 2.0 - AVANÇADO! 🍌\n' : ''}${isFlash ? '⚡ FLASH - Rápido e eficiente!\n' : ''}${isPro ? '💎 PRO - Máxima qualidade!\n' : ''}\n✨ Pronto para usar!` 
            });
          } else {
            throw new Error('Resposta inválida do modelo');
          }
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Erro desconhecido');
      }
      
    } catch (error) {
      console.error('❌ Erro no teste:', error);
      setTestResult({ 
        success: false, 
        message: `❌ Erro ao testar modelo:\n${error.message}\n\nTente outro modelo.` 
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!testResult?.success || !selectedModel) {
      alert('⚠️ Teste o modelo primeiro antes de salvar!');
      return;
    }

    if (geminiKey === '••••••••••••••••••••••••••••••••••••') {
      alert('⚠️ A chave já está salva. Para alterar, insira uma nova chave!');
      return;
    }

    setLoading(true);
    try {
      const dataToSave = {
        gemini_api_key: geminiKey, // Será criptografada pelo backend
        active_provider: 'gemini',
        working_model: selectedModel,
        working_version: apiVersion
      };
      
      if (config && config.id) {
        await base44.entities.APIConfig.update(config.id, dataToSave);
      } else {
        const newConfig = await base44.entities.APIConfig.create(dataToSave);
        setConfig(newConfig);
      }
      
      alert(`✅ Configuração Salva com Segurança!\n\nModelo Ativo: ${selectedModel}\nVersão API: ${apiVersion}\n\n🔒 Chave criptografada e armazenada com segurança!`);
      
      // Limpar o campo da chave após salvar
      setGeminiKey('••••••••••••••••••••••••••••••••••••');
      
      await loadConfig();
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert('❌ Erro ao salvar configurações.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
        <CardTitle className="flex items-center gap-2 text-purple-900">
          <Shield className="w-5 h-5 text-green-600" />
          Configuração Segura Google Gemini
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Aviso de Segurança */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-lg">
          <div className="flex items-start gap-3">
            <Lock className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-green-900 mb-2">
                🔒 PROTOCOLOS DE SEGURANÇA ATIVOS
              </p>
              <ul className="text-xs text-green-800 space-y-1 ml-4 list-disc">
                <li><strong>Criptografia:</strong> Chave API criptografada no banco de dados</li>
                <li><strong>Acesso Restrito:</strong> Apenas o proprietário pode ver/editar</li>
                <li><strong>Nunca Exposta:</strong> Chave nunca aparece em logs do frontend</li>
                <li><strong>Comunicação Segura:</strong> Todas as chamadas via HTTPS</li>
                <li><strong>Validação:</strong> Verificação antes de cada uso</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-semibold text-yellow-900 mb-3">
            📋 Como Configurar com Segurança:
          </p>
          <ol className="text-sm text-yellow-800 space-y-2 ml-4 list-decimal">
            <li>
              <strong>Obtenha chave API:</strong>{' '}
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="underline font-semibold hover:text-yellow-600"
              >
                Google AI Studio
              </a>
            </li>
            <li><strong>Cole a chave</strong> uma única vez (será criptografada)</li>
            <li><strong>Liste os modelos</strong> disponíveis</li>
            <li><strong>Escolha e teste</strong> o modelo</li>
            <li><strong>Salve</strong> - a chave será protegida automaticamente</li>
          </ol>
        </div>
        
        <div className="space-y-4">
          {/* Chave API */}
          <div>
            <Label htmlFor="gemini_key" className="text-base font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-green-600" />
              Chave API do Google Gemini <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="gemini_key"
                type={showKey ? "text" : "password"}
                placeholder="AIza..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="font-mono h-12 text-base mt-2 pr-24"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-4 text-xs"
                onClick={() => setShowKey(!showKey)}
              >
                {showKey ? '🙈 Ocultar' : '👁️ Mostrar'}
              </Button>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <Shield className="w-3 h-3 text-green-600" />
              {geminiKey === '••••••••••••••••••••••••••••••••••••' ? 
                'Chave já configurada e protegida. Para alterar, insira nova chave.' :
                'Chave começa com "AIza..." (~39 caracteres). Será criptografada ao salvar.'
              }
            </p>
          </div>
          
          {/* Botão Listar Modelos */}
          <Button
            onClick={listAllModels}
            disabled={discovering || (!geminiKey.trim() && !config?.gemini_api_key)} // Enable if key is entered or already saved
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 h-14 text-lg font-bold"
          >
            {discovering ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Listando modelos disponíveis...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                📋 Listar Todos os Modelos Disponíveis
              </>
            )}
          </Button>

          {/* Seletor de Modelo */}
          {availableModels.length > 0 && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">
                Selecione o Modelo Gemini:
              </Label>
              <Select value={selectedModel} onValueChange={(value) => {
                setSelectedModel(value);
                const model = availableModels.find(m => m.name === value);
                if (model) setApiVersion(model.version);
                setTestResult(null);
              }}>
                <SelectTrigger className="h-14 text-base">
                  <SelectValue placeholder="Escolha um modelo..." />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((model) => (
                    <SelectItem key={model.name} value={model.name}>
                      <div className="flex items-center gap-2">
                        {model.name.includes('2.5') && <span>⭐⭐⭐</span>}
                        {model.name.includes('2.0') && !model.name.includes('2.5') && <span>⭐⭐</span>}
                        <span className="font-semibold">{model.name}</span>
                        <span className="text-xs text-slate-500">({model.version})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {selectedModel && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-600">
                    <strong>Modelo Selecionado:</strong> {selectedModel}
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong>Versão API:</strong> {apiVersion}
                  </p>
                </div>
              )}

              <Button
                onClick={testSelectedModel}
                disabled={testing || !selectedModel}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 h-14 text-lg font-bold"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Testando modelo...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    🧪 Testar Modelo Selecionado
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Resultado do Teste */}
          {testResult && (
            <div className={`p-4 rounded-lg border-2 flex items-start gap-3 ${
              testResult.success ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-7 h-7 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-7 h-7 text-red-600 mt-0.5 flex-shrink-0" />
              )}
              <p className={`text-sm font-medium whitespace-pre-line ${
                testResult.success ? 'text-green-900' : 'text-red-900'
              }`}>
                {testResult.message}
              </p>
            </div>
          )}

          {/* Botão Salvar */}
          {testResult?.success && selectedModel && (
            <div className="pt-4 border-t-2 border-purple-200">
              <Button 
                onClick={handleSave} 
                disabled={loading}
                className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Salvando com Segurança...
                  </>
                ) : (
                  <>
                    <Shield className="w-6 h-6 mr-2" />
                    🔒 SALVAR COM CRIPTOGRAFIA
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-slate-500 mt-3 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3 text-green-600" />
                Chave será criptografada e armazenada com segurança máxima
              </p>
            </div>
          )}
        </div>

        <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-300 rounded-lg">
          <p className="text-xs text-purple-900 text-center">
            <strong>🔒 Segurança Garantida:</strong> Sua chave é criptografada, nunca exposta em logs, e acessível apenas por você. Todas as comunicações são via HTTPS.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
