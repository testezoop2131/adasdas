

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Sparkles, Megaphone, FileText, Gem, Settings, LogOut, UserPlus, Crown } from "lucide-react"; // Added Crown import
import { base44 } from "@/api/base44Client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const ADMIN_EMAIL = 'soscidadaocopiadora@gmail.com';

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setIsAdmin(currentUser.email === ADMIN_EMAIL);
      }
    } catch (error) {
      console.log('Usuário não autenticado');
      // If user is not authenticated, ensure user state is null and isAdmin is false
      setUser(null);
      setIsAdmin(false);
    }
  };

  const navigationItems = [
    {
      title: "Início",
      url: createPageUrl("Home"),
      icon: Home,
      showToAll: true
    },
    {
      title: "Criar Modelo Realista",
      url: createPageUrl("Transform"),
      icon: Sparkles,
      showToAll: true
    },
    {
      title: "Prova Acessórios", // Changed from "Acessórios" to "Prova Acessórios"
      url: createPageUrl("Acessorios"),
      icon: Gem,
      showToAll: true
    },
    {
      title: "Marketing",
      url: createPageUrl("Marketing"),
      icon: Megaphone,
      showToAll: true
    },
    {
      title: "NF Avulsa",
      url: createPageUrl("NFAvulsa"),
      icon: FileText,
      showToAll: true
    },
    {
      title: "Planos",
      url: createPageUrl("Planos"),
      icon: Crown, // Changed icon for Planos from Gem to Crown
      showToAll: true
    },
    {
      title: "Admin",
      url: createPageUrl("Settings"),
      icon: Settings,
      showToAll: false,
      adminOnly: true
    },
  ];

  // Logic to determine which items are visible based on user authentication and roles
  const visibleItems = navigationItems.filter(item => {
    // If an item is marked to be shown to all, it's visible
    if (item.showToAll) return true;
    // If an item is admin-only, it's visible only if the user is an admin
    if (item.adminOnly) return isAdmin;
    // By default, if not shown to all and not admin-only, it's not visible
    return false;
  });

  const handleLogout = () => {
    base44.auth.logout();
    // After logout, clear user state and reset admin status
    setUser(null);
    setIsAdmin(false);
    // Optionally redirect to home or login page after logout
    // window.location.href = createPageUrl("Home"); 
  };

  return (
    <SidebarProvider>
      <style>
        {`
          :root {
            --background: 26 29 46;
            --foreground: 255 255 255;
            --card: 37 41 56;
            --primary: 168 85 247;
            --primary-foreground: 255 255 255;
            --secondary: 45 51 72;
            --border: 45 51 72;
            --muted: 51 58 83;
          }
          
          body {
            background: #1a1d2e;
          }
        `}
      </style>
      <div className="min-h-screen flex w-full bg-[#1a1d2e]">
        <Sidebar className="border-r border-[#2d3348] bg-[#1e2130]">
          <SidebarHeader className="border-b border-[#2d3348] p-6">
            <div className="flex items-center gap-3">
              <div className="text-xl font-bold">
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Manequim IA
                </span>
                <span className="block text-sm text-slate-400 font-normal mt-1">
                  Moda Center
                </span>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {visibleItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`h-12 rounded-xl transition-all duration-200 ${
                          location.pathname === item.url ? 
                          'bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium shadow-lg' : 
                          'text-slate-400 hover:text-white hover:bg-[#252938]'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4">
                          <item.icon className="w-5 h-5" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-[#2d3348] p-4">
            {user ? (
              <div className="space-y-2">
                <div className="px-4 py-2 text-slate-400 text-sm">
                  {user.full_name || user.email}
                  {isAdmin && (
                    <span className="ml-2 text-xs bg-gradient-to-r from-yellow-400 to-orange-400 text-slate-900 px-2 py-0.5 rounded-full font-bold">
                      ADMIN
                    </span>
                  )}
                </div>
                <SidebarMenuButton
                  onClick={handleLogout}
                  className="h-12 rounded-xl text-slate-400 hover:text-white hover:bg-[#252938] transition-all duration-200 w-full"
                >
                  <div className="flex items-center gap-3 px-4">
                    <LogOut className="w-5 h-5" />
                    <span>Sair</span>
                  </div>
                </SidebarMenuButton>
              </div>
            ) : (
              <SidebarMenuButton
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition-all duration-200 w-full shadow-lg"
              >
                <div className="flex items-center gap-3 px-4 justify-center">
                  <UserPlus className="w-5 h-5" />
                  <span className="font-semibold">Entrar / Cadastrar</span>
                </div>
              </SidebarMenuButton>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col bg-[#1a1d2e]">
          <header className="bg-[#1e2130] border-b border-[#2d3348] px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-white hover:bg-[#252938] p-2 rounded-lg" />
              <div>
                <h1 className="text-lg font-bold text-white">Manequim IA</h1>
                <p className="text-xs text-slate-400">Moda Center</p>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

