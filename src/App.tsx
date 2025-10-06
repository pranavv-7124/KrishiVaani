import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Header from "./components/Header";
import AppSidebar from "./components/AppSidebar";
import PublicChatPage from "./pages/PublicChatPage";
import HistoryPage from "./pages/HistoryPage";
import SchemesPage from "./pages/SchemesPage";
import OfficersPage from "./pages/OfficersPage";
import MarketplacePage from "./pages/MarketplacePage";
import ChatMarketplacePage from "./pages/ChatMarketplacePage";
import WeatherPage from "./pages/WeatherPage";
import HelpPage from "./pages/HelpPage";
import SettingsPage from "./pages/SettingsPage";
import CropsPage from "./pages/CropsPage";
import SubscriptionPage from "./pages/SubscriptionPage";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import AuthPage from "./pages/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/chat" element={<PublicChatPage />} />
                <Route path="/*" element={
                  <ProtectedRoute>
                    <SidebarProvider>
                      <div className="flex min-h-screen w-full">
                        <AppSidebar />
                        <div className="flex flex-col flex-1">
                          <Header />
                          <main className="flex-1 bg-background">
                            <Routes>
                              <Route path="/" element={<Index />} />
                              <Route path="/weather" element={<WeatherPage />} />
                              <Route path="/history" element={<HistoryPage />} />
                              <Route path="/schemes" element={<SchemesPage />} />
                              <Route path="/officers" element={<OfficersPage />} />
                              <Route path="/marketplace" element={<MarketplacePage />} />
                              <Route path="/marketplace/chat" element={<ChatMarketplacePage />} />
                              <Route path="/crops" element={<CropsPage />} />
                              <Route path="/subscription" element={<SubscriptionPage />} />
                              <Route path="/help" element={<HelpPage />} />
                              <Route path="/settings" element={<SettingsPage />} />
                              <Route path="*" element={<NotFound />} />
                            </Routes>
                          </main>
                        </div>
                      </div>
                    </SidebarProvider>
                  </ProtectedRoute>
                } />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;