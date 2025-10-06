import { useState, useRef } from "react";
import { Send, Camera, Mic, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import krishiAvatar from "@/assets/krishi-avatar.jpg";
import { useLanguage } from "@/contexts/LanguageContext";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  image?: string;
  language?: string;
}

const ChatInterface = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'नमस्ते! मैं KrishiVaani हूं, आपका कृषि सहायक। मैं आपकी खेती संबंधी समस्याओं में मदद कर सकता हूं। आप हिंदी, अंग्रेजी या किसी भी भाषा में पूछ सकते हैं।',
      sender: 'bot',
      timestamp: new Date(),
      language: 'hi'
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userQuestion = inputText;
    const newMessage: Message = {
      id: Date.now().toString(),
      text: userQuestion,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch('https://fhgsotsehbwlzjswoirp.supabase.co/functions/v1/ai-agricultural-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoZ3NvdHNlaGJ3bHpqc3dvaXJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMzEyNDYsImV4cCI6MjA3MzYwNzI0Nn0.iznLPj4ShXzobhTD6M5EvwNLcWYJUlPpz95qdwrR3Mg`
        },
        body: JSON.stringify({
          question: userQuestion,
          userProfile: null,
          cropData: [],
          weatherData: null,
          category: 'general'
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let msg = 'Failed to get AI response. Please try again.';
        try { const j = JSON.parse(errorText); if (j?.error) msg = j.error; } catch {}
        console.error('AI API Error:', response.status, errorText);
        toast({ title: 'AI service error', description: msg, variant: 'destructive' });
        setIsLoading(false);
        return;
      }

      const aiData = await response.json();
      console.log('AI Response:', aiData);
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: aiData.response || 'I apologize, but I encountered an issue processing your question. Please try asking in a different way.',
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botResponse]);

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        title: "Connection Error",
        description: "Unable to connect to AI service. Please try again.",
        variant: "destructive"
      });
      
      // Fallback response
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: 'मुझे खुशी होगी आपकी मदद करने में! कृपया अपना सवाल दोबारा पूछें या कुछ समय बाद कोशिश करें. / I\'d be happy to help you! Please rephrase your question or try again in a moment.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageMessage: Message = {
          id: Date.now().toString(),
          text: "I've uploaded an image of my crop. Can you help identify any issues?",
          sender: 'user',
          timestamp: new Date(),
          image: e.target?.result as string
        };
        setMessages(prev => [...prev, imageMessage]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoiceRecord = () => {
    setIsRecording(!isRecording);
    // In production, this would integrate with speech recognition
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        const voiceMessage: Message = {
          id: Date.now().toString(),
          text: "Voice message: What fertilizer should I use for wheat crop?",
          sender: 'user',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, voiceMessage]);
      }, 3000);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-start gap-3 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <Avatar className="h-8 w-8">
                {message.sender === 'bot' ? (
                  <>
                    <AvatarImage src={krishiAvatar} alt="KrishiVaani" />
                    <AvatarFallback className="bg-primary text-primary-foreground">KV</AvatarFallback>
                  </>
                ) : (
                  <AvatarFallback className="bg-accent text-accent-foreground">U</AvatarFallback>
                )}
              </Avatar>
              
              <Card className={`p-3 animate-grow ${
                message.sender === 'user' 
                  ? 'gradient-crop text-primary-foreground shadow-crop' 
                  : 'bg-card shadow-soft'
              }`}>
                {message.image && (
                  <img 
                    src={message.image} 
                    alt="Uploaded crop" 
                    className="rounded-lg mb-2 max-w-sm"
                  />
                )}
                <p className="text-sm">{message.text}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs opacity-70">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                  {message.language && (
                    <Badge variant="secondary" className="text-xs">
                      {message.language.toUpperCase()}
                    </Badge>
                  )}
                </div>
              </Card>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <Card className="m-4 p-4 shadow-medium">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => cameraInputRef.current?.click()}
              className="h-10 w-10 p-0"
            >
              <Camera className="h-4 w-4" />
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 w-10 p-0"
            >
              <ImageIcon className="h-4 w-4" />
            </Button>
            
            <Button
              size="sm"
              variant={isRecording ? "destructive" : "outline"}
              onClick={handleVoiceRecord}
              className={`h-10 w-10 p-0 ${isRecording ? 'animate-pulse' : ''}`}
            >
              <Mic className="h-4 w-4" />
            </Button>
          </div>
          
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask me anything about farming... (किसी भी भाषा में पूछें)"
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1"
          />
          
          <Button 
            onClick={handleSendMessage}
            disabled={isLoading || !inputText.trim()}
            className="gradient-primary shadow-glow transition-spring hover:scale-105"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        {isRecording && (
          <div className="mt-2 text-center text-sm text-primary animate-pulse">
            🎤 Recording... Speak now
          </div>
        )}
      </Card>

      {/* Hidden file inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        capture="environment"
        className="hidden"
      />
    </div>
  );
};

export default ChatInterface;