
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Users, Crown, Calendar, Search, TrendingUp, UserX, AlertCircle } from 'lucide-react'; // Added AlertCircle
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allUsers, allSubscriptions] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.Subscription.list()
      ]);

      setUsers(allUsers);
      setSubscriptions(allSubscriptions);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserSubscription = (userEmail) => {
    // This function specifically finds an 'active' subscription
    return subscriptions.find(
      sub => sub.created_by === userEmail && sub.status === 'active'
    );
  };

  const getSubscriptionStatus = (userEmail) => {
    const subscription = getUserSubscription(userEmail); // Checks for an 'active' subscription
    
    if (!subscription) {
      // If no active subscription is found, check if there's any subscription with 'expired' status
      const expiredSub = subscriptions.find(
        sub => sub.created_by === userEmail && sub.status === 'expired'
      );
      
      if (expiredSub) {
        return {
          status: 'expired',
          label: 'Assinatura Expirada',
          color: 'bg-orange-100 text-orange-800 border-orange-300', // Updated color
          icon: AlertCircle, // Updated icon
          endDate: expiredSub.end_date,
          message: 'Voltou ao plano gratuito' // Added message
        };
      }
      
      // If neither active nor explicitly 'expired' subscription found, it's a free plan
      return {
        status: 'free',
        label: 'Plano Gratuito',
        color: 'bg-slate-100 text-slate-800 border-slate-300',
        icon: UserX
      };
    }

    // If an active subscription exists, check its end date
    const endDate = new Date(subscription.end_date);
    const today = new Date();
    const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

    if (subscription.status === 'active' && daysRemaining > 0) {
      return {
        status: 'active',
        label: 'Assinante Ativo',
        color: 'bg-green-100 text-green-800 border-green-300',
        icon: Crown,
        endDate: subscription.end_date,
        daysRemaining
      };
    }

    // If an active subscription was found but its end_date has passed (daysRemaining <= 0)
    // or its status is no longer 'active' (though getUserSubscription already filters for 'active' so this path implies daysRemaining <= 0)
    return {
      status: 'expired',
      label: 'Assinatura Expirada',
      color: 'bg-orange-100 text-orange-800 border-orange-300', // Updated color
      icon: AlertCircle, // Updated icon
      endDate: subscription.end_date,
      message: 'Voltou ao plano gratuito' // Added message
    };
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.full_name && user.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const stats = {
    total: users.length,
    active: users.filter(u => getUserSubscription(u.email)).length,
    // Updated free count to use the new getSubscriptionStatus logic
    free: users.filter(u => getSubscriptionStatus(u.email).status === 'free').length 
  };

  if (loading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardContent className="p-12 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando usuários...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estatísticas */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium mb-1">Total de Usuários</p>
                <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <Users className="w-12 h-12 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium mb-1">Assinantes Ativos</p>
                <p className="text-3xl font-bold text-green-900">{stats.active}</p>
              </div>
              <Crown className="w-12 h-12 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-50 to-gray-50 border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium mb-1">Plano Gratuito</p>
                <p className="text-3xl font-bold text-slate-900">{stats.free}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-slate-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Usuários */}
      <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200">
          <CardTitle className="text-purple-900">Lista de Usuários</CardTitle>
          <div className="mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">
                {searchTerm ? 'Nenhum usuário encontrado com esse termo' : 'Nenhum usuário cadastrado ainda'}
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredUsers.map((user) => {
                const subStatus = getSubscriptionStatus(user.email);
                const StatusIcon = subStatus.icon;
                
                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                          {(user.full_name || user.email)[0].toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {user.full_name || 'Usuário'}
                          </h3>
                          <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-13">
                        <Badge className={`${subStatus.color} border flex items-center gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {subStatus.label}
                        </Badge>
                        
                        {subStatus.status === 'active' && (
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Calendar className="w-3 h-3" />
                            <span>
                              Expira em: {format(new Date(subStatus.endDate), "dd/MM/yyyy", { locale: ptBR })}
                              {subStatus.daysRemaining <= 7 && (
                                <span className="ml-2 text-orange-600 font-medium">
                                  ({subStatus.daysRemaining} {subStatus.daysRemaining === 1 ? 'dia' : 'dias'} restantes)
                                </span>
                              )}
                            </span>
                          </div>
                        )}

                        {subStatus.status === 'expired' && (
                          <div className="flex items-center gap-2 text-xs">
                            <AlertCircle className="w-3 h-3 text-orange-600" />
                            <span className="text-orange-600 font-medium">
                              {subStatus.message} - Expirou em: {format(new Date(subStatus.endDate), "dd/MM/yyyy", { locale: ptBR })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-slate-400">
                      Cadastrado em: {format(new Date(user.created_date), "dd/MM/yyyy", { locale: ptBR })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
