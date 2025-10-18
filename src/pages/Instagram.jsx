
import React, { useState, useEffect } from 'react';
import { InstagramPost, ImageTransformation } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Instagram, Heart, MessageCircle, Share2, Calendar, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'framer-motion';

export default function InstagramPage() {
  const [posts, setPosts] = useState([]);
  const [transformations, setTransformations] = useState([]);
  const [selectedTransformation, setSelectedTransformation] = useState(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('#ManequimIA #ModaCenter #AIFashion #Transformacao #Moda #Fashion #AI #VitrinVirtual');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [postsData, transformationsData] = await Promise.all([
        InstagramPost.list('-created_date'),
        ImageTransformation.list('-created_date', 10)
      ]);
      setPosts(postsData);
      setTransformations(transformationsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const createPost = async () => {
    if (!selectedTransformation || !caption.trim()) return;

    setLoading(true);
    try {
      const newPost = await InstagramPost.create({
        transformation_id: selectedTransformation.id,
        caption,
        hashtags,
        posted_at: new Date().toISOString(),
        engagement: { likes: 0, comments: 0, shares: 0 }
      });

      setPosts([newPost, ...posts]);
      setCaption('');
      setSelectedTransformation(null);
      alert('Post criado com sucesso!');
    } catch (error) {
      alert('Erro ao criar post');
    }
    setLoading(false);
  };

  const generateCaption = (transformation) => {
    const captions = [
      `✨ Transformação incrível! De manequim de vitrine para modelo humano realista! 🔥\n\nO poder da IA aplicada à moda está revolucionando como vemos nossos produtos! 💫`,
      `👗 Antes vs Depois: A magia da nossa IA em ação!\n\nVocê consegue acreditar nessa transformação? 🤯 Tecnologia e moda juntas criando o futuro! 🚀`,
      `🎨 Arte encontra tecnologia no Manequim IA Moda Center!\n\nTransformamos sua visão em realidade com apenas alguns cliques! ✨`,
      `💎 Resultado premium direto do nosso estúdio virtual!\n\nQualidade profissional que impressiona! Qual sua opinião? 👇`
    ];
    return captions[Math.floor(Math.random() * captions.length)];
  };

  return (
    <div className="min-h-screen bg-[#1a1d2e] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            Instagram Fashion Studio
          </h1>
          <p className="text-lg text-slate-300">
            Compartilhe suas transformações e crie conteúdo viral para redes sociais
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Criação de Posts */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-[#2a2d3e]/80 backdrop-blur-sm border-purple-800">
              <CardHeader className="bg-gradient-to-r from-[#3a3d4e] to-[#4a3d4e] border-b border-purple-700">
                <CardTitle className="flex items-center gap-2 text-purple-200">
                  <Instagram className="w-5 h-5" />
                  Criar Novo Post
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-slate-100 mb-3">Selecionar Transformação</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {transformations.map((transformation) => (
                        <div
                          key={transformation.id}
                          onClick={() => {
                            setSelectedTransformation(transformation);
                            setCaption(generateCaption(transformation));
                          }}
                          className={`relative cursor-pointer rounded-xl overflow-hidden transition-all duration-200 ${
                            selectedTransformation?.id === transformation.id
                              ? 'ring-4 ring-purple-500 scale-105'
                              : 'hover:scale-102 hover:shadow-lg'
                          }`}
                        >
                          <img
                            src={transformation.refined_image_url || transformation.transformed_image_url}
                            alt="Transformação"
                            className="w-full h-32 object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          {selectedTransformation?.id === transformation.id && (
                            <div className="absolute top-2 right-2">
                              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs">✓</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedTransformation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-2">
                          Legenda do Post
                        </label>
                        <Textarea
                          value={caption}
                          onChange={(e) => setCaption(e.target.value)}
                          placeholder="Escreva uma legenda envolvente..."
                          className="h-32 bg-[#3a3d4e] text-slate-100 border-purple-700 focus:ring-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-2">
                          Hashtags
                        </label>
                        <Textarea
                          value={hashtags}
                          onChange={(e) => setHashtags(e.target.value)}
                          placeholder="#hashtag1 #hashtag2"
                          className="h-20 bg-[#3a3d4e] text-slate-100 border-purple-700 focus:ring-purple-500"
                        />
                      </div>

                      <Button
                        onClick={createPost}
                        disabled={loading || !caption.trim()}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                      >
                        {loading ? 'Criando...' : 'Criar Post para Instagram'}
                      </Button>
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Feed de Posts */}
            <Card className="bg-[#2a2d3e]/80 backdrop-blur-sm border-purple-800">
              <CardHeader className="bg-gradient-to-r from-[#3a3d4e] to-[#4a3d4e] border-b border-purple-700">
                <CardTitle className="text-purple-200">Feed de Posts</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {posts.length === 0 ? (
                  <div className="text-center py-12">
                    <Instagram className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                    <h3 className="text-xl font-semibold text-slate-100 mb-2">
                      Nenhum post ainda
                    </h3>
                    <p className="text-slate-400">
                      Crie seu primeiro post para Instagram acima
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {posts.map((post, index) => {
                      const transformation = transformations.find(t => t.id === post.transformation_id);
                      return (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-[#3a3d4e]/60 rounded-2xl p-6 border border-purple-800"
                        >
                          <div className="flex gap-4">
                            {transformation && (
                              <img
                                src={transformation.refined_image_url || transformation.transformed_image_url}
                                alt="Post"
                                className="w-24 h-24 object-cover rounded-xl"
                              />
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <span className="text-sm text-slate-400">
                                  {format(new Date(post.created_date), "d 'de' MMMM, yyyy", { locale: ptBR })}
                                </span>
                              </div>
                              <p className="text-slate-200 mb-3 text-sm line-clamp-3">
                                {post.caption}
                              </p>
                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1 text-red-400">
                                  <Heart className="w-4 h-4" />
                                  <span>{post.engagement?.likes || 0}</span>
                                </div>
                                <div className="flex items-center gap-1 text-blue-400">
                                  <MessageCircle className="w-4 h-4" />
                                  <span>{post.engagement?.comments || 0}</span>
                                </div>
                                <div className="flex items-center gap-1 text-green-400">
                                  <Share2 className="w-4 h-4" />
                                  <span>{post.engagement?.shares || 0}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Analytics Sidebar */}
          <div className="space-y-6">
            <Card className="bg-[#2a2d3e]/80 backdrop-blur-sm border-purple-800">
              <CardHeader className="bg-gradient-to-r from-[#3a3d4e] to-[#4a3d4e] border-b border-purple-700">
                <CardTitle className="flex items-center gap-2 text-purple-200">
                  <TrendingUp className="w-5 h-5" />
                  Analytics
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="bg-purple-900/50 p-4 rounded-xl">
                    <div className="text-2xl font-bold text-purple-200">{posts.length}</div>
                    <div className="text-sm text-purple-400">Total de Posts</div>
                  </div>
                  <div className="bg-pink-900/50 p-4 rounded-xl">
                    <div className="text-2xl font-bold text-pink-200">
                      {posts.reduce((sum, post) => sum + (post.engagement?.likes || 0), 0)}
                    </div>
                    <div className="text-sm text-pink-400">Total de Likes</div>
                  </div>
                  <div className="bg-indigo-900/50 p-4 rounded-xl">
                    <div className="text-2xl font-bold text-indigo-200">
                      {transformations.filter(t => t.status === 'completed').length}
                    </div>
                    <div className="text-sm text-indigo-400">Transformações Disponíveis</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#2a2d3e]/80 backdrop-blur-sm border-purple-800">
              <CardHeader className="bg-gradient-to-r from-[#3a3d4e] to-[#4a3d4e] border-b border-purple-700">
                <CardTitle className="text-purple-200">Dicas para Instagram</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-blue-900/50 rounded-lg text-blue-200">
                    <strong>Melhor horário:</strong> Poste entre 18h-21h
                  </div>
                  <div className="p-3 bg-green-900/50 rounded-lg text-green-200">
                    <strong>Hashtags:</strong> Use 15-20 hashtags relevantes
                  </div>
                  <div className="p-3 bg-purple-900/50 rounded-lg text-purple-200">
                    <strong>Engajamento:</strong> Responda aos comentários rapidamente
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
