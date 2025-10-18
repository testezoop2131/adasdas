import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, KeyRound } from 'lucide-react';
import UserManagement from '../components/settings/UserManagement';
import APISettings from '../components/settings/APISettings';

export default function Settings() {
  return (
    <div className="min-h-screen bg-[#1a1d2e] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Painel Administrativo
          </h1>
          <p className="text-lg text-slate-400">
            Gerencie usuários, assinaturas e configurações do sistema
          </p>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/70 backdrop-blur-sm">
            <TabsTrigger value="users" className="data-[state=active]:bg-purple-100">
              <Users className="w-4 h-4 mr-2" />
              Usuários e Assinaturas
            </TabsTrigger>
            <TabsTrigger value="apis" className="data-[state=active]:bg-purple-100">
              <KeyRound className="w-4 h-4 mr-2" />
              Configurar APIs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>
          <TabsContent value="apis">
            <APISettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}