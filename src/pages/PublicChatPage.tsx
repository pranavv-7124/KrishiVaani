import { useAuth } from "@/contexts/AuthContext";
import EnhancedChatInterface from "@/components/EnhancedChatInterface";
import ChatInterface from "@/components/ChatInterface";
import WeatherBar from "@/components/WeatherBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { User, LogIn, ArrowLeft } from "lucide-react";

const PublicChatPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <h1 className="text-xl font-bold text-primary">KrishiVaani AI Chat</h1>
          </div>
          {!user && (
            <Button asChild variant="outline">
              <Link to="/auth" className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            </Button>
          )}
        </div>
      </header>

      <div className="container mx-auto p-4 max-w-6xl">
        {/* Weather Bar for authenticated users */}
        {user && <WeatherBar />}
        
        {/* Welcome message for guests */}
        {!user && (
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Welcome to KrishiVaani AI Assistant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-3">
                Get instant help with your farming questions! Our AI assistant can help with crop care, 
                disease identification, weather planning, and government schemes.
              </p>
              <p className="text-sm text-muted-foreground">
                For personalized features like saving chat history and crop management, please{" "}
                <Link to="/auth" className="text-primary hover:underline font-medium">
                  create an account
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        )}
        
        <div className="h-[600px]">
          {user ? (
            <EnhancedChatInterface />
          ) : (
            <ChatInterface />
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicChatPage;