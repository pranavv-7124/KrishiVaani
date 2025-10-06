import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Send, ThumbsUp, ThumbsDown, Bot, User, Mic, MicOff, Camera, Image as ImageIcon, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useLocationAndWeather } from "@/hooks/useWeather";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

interface ChatMessage {
  id: string;
  question: string;
  response: string;
  category: string;
  confidence_score: number;
  helpful?: boolean;
  created_at: string;
  isLoading?: boolean;
}

const EnhancedChatInterface = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { weather, location } = useLocationAndWeather();
  const { toast } = useToast();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Load or create conversation on component mount
  useEffect(() => {
    if (user) {
      createNewConversation();
    } else {
      setMessages([]);
      setCurrentConversationId(null);
    }
  }, [user]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = profile?.preferred_language === 'hi' ? 'hi-IN' : 'en-US';
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = () => {
        setIsListening(false);
        toast({
          title: "Speech Recognition Error",
          description: "Could not recognize speech. Please try typing instead.",
          variant: "destructive"
        });
      };
      
      recognitionRef.current = recognition;
    }
  }, [profile?.preferred_language, toast]);

  const createNewConversation = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          user_id: user.id,
          title: 'New Conversation'
        })
        .select()
        .single();

      if (error) throw error;
      
      setCurrentConversationId(data.id);
      setMessages([]);
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
  };

  const handleNewChat = async () => {
    await createNewConversation();
    toast({
      title: "New Chat Started",
      description: "Your previous conversation has been saved in History"
    });
  };

  const saveChatMessage = async (question: string, response: string, category: string, confidence: number) => {
    if (!user || !currentConversationId) return null;
    
    try {
      // Update conversation title with first question if it's still "New Conversation"
      const { data: convData } = await supabase
        .from('conversations')
        .select('title')
        .eq('id', currentConversationId)
        .single();

      if (convData?.title === 'New Conversation') {
        await supabase
          .from('conversations')
          .update({ title: question.substring(0, 50) + '...' })
          .eq('id', currentConversationId);
      }

      const { data, error } = await supabase
        .from('chat_history')
        .insert({
          user_id: user.id,
          conversation_id: currentConversationId,
          question,
          response,
          category,
          confidence_score: confidence
        })
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error saving chat message:', error);
      return null;
    }
  };

  const categorizeQuestion = (question: string): string => {
    const lowerQuestion = question.toLowerCase();
    if (lowerQuestion.includes('disease') || lowerQuestion.includes('pest') || lowerQuestion.includes('infection')) return 'disease';
    if (lowerQuestion.includes('weather') || lowerQuestion.includes('rain') || lowerQuestion.includes('temperature')) return 'weather';
    if (lowerQuestion.includes('scheme') || lowerQuestion.includes('subsidy') || lowerQuestion.includes('government')) return 'government_schemes';
    if (lowerQuestion.includes('price') || lowerQuestion.includes('market') || lowerQuestion.includes('sell')) return 'market_prices';
    if (lowerQuestion.includes('crop') || lowerQuestion.includes('plant') || lowerQuestion.includes('grow')) return 'crop_care';
    return 'general';
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !user) return;

    const question = inputMessage.trim();
    const category = categorizeQuestion(question);
    
    // Add user message and loading message
    const tempId = Date.now().toString();
    const newMessages = [
      ...messages,
      {
        id: tempId + '_q',
        question,
        response: '',
        category,
        confidence_score: 0,
        created_at: new Date().toISOString()
      },
      {
        id: tempId + '_loading',
        question: '',
        response: '',
        category,
        confidence_score: 0,
        created_at: new Date().toISOString(),
        isLoading: true
      }
    ];
    
    setMessages(newMessages);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Get user crops data
      const { data: userCrops } = await supabase
        .from('user_crops')
        .select('*')
        .eq('user_id', user.id);

      const response = await fetch('https://fhgsotsehbwlzjswoirp.supabase.co/functions/v1/ai-agricultural-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoZ3NvdHNlaGJ3bHpqc3dvaXJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMzEyNDYsImV4cCI6MjA3MzYwNzI0Nn0.iznLPj4ShXzobhTD6M5EvwNLcWYJUlPpz95qdwrR3Mg`
        },
        body: JSON.stringify({
          question,
          userProfile: profile,
          cropData: userCrops || [],
          weatherData: weather?.current,
          category
        })
      });

      if (!response.ok) {
        const text = await response.text();
        let msg = 'Failed to get AI response. Please try again.';
        try {
          const j = JSON.parse(text);
          if (j?.error) msg = j.error;
        } catch {}
        toast({ title: 'AI service error', description: msg, variant: 'destructive' });
        setMessages(prevMessages => prevMessages.filter(m => m.id !== tempId + '_loading'));
        setIsLoading(false);
        return;
      }

      const aiData = await response.json();
      
      // Save to database
      const messageId = await saveChatMessage(question, aiData.response, category, aiData.confidence_score);
      
      // Update messages with actual response
      setMessages(prevMessages => {
        const filtered = prevMessages.filter(m => m.id !== tempId + '_loading');
        return [
          ...filtered.slice(0, -1), // Remove the question message temporarily
          {
            id: messageId || tempId,
            question,
            response: aiData.response,
            category,
            confidence_score: aiData.confidence_score,
            created_at: new Date().toISOString()
          }
        ];
      });

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });
      
      // Remove loading message on error
      setMessages(prevMessages => prevMessages.filter(m => m.id !== tempId + '_loading'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId: string, helpful: boolean) => {
    try {
      const { error } = await supabase
        .from('chat_history')
        .update({ helpful })
        .eq('id', messageId);

      if (error) throw error;
      
      setMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === messageId ? { ...msg, helpful } : msg
        )
      );
      
      toast({
        title: "Thank you!",
        description: "Your feedback helps us improve our responses.",
      });
    } catch (error) {
      console.error('Error saving feedback:', error);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
      toast({
        title: "Image Selected",
        description: "Describe the issue and send for AI analysis"
      });
    };
    reader.readAsDataURL(file);
  };

  const handleImageAnalysis = async () => {
    if (!selectedImage || !user) return;

    const question = inputMessage.trim() || "Analyze this crop image for diseases or issues";
    setInputMessage("");
    
    const tempId = Date.now().toString();
    const newMessages = [
      ...messages,
      {
        id: tempId + '_q',
        question: `[Image Analysis] ${question}`,
        response: '',
        category: 'disease',
        confidence_score: 0,
        created_at: new Date().toISOString()
      },
      {
        id: tempId + '_loading',
        question: '',
        response: '',
        category: 'disease',
        confidence_score: 0,
        created_at: new Date().toISOString(),
        isLoading: true
      }
    ];
    
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Call disease detection function
      const { data, error } = await supabase.functions.invoke('disease-detection', {
        body: {
          imageBase64: selectedImage.split(',')[1],
          cropType: 'unknown',
          symptoms: question,
          location: location?.city || 'Unknown'
        }
      });

      if (error) throw error;

      const aiResponse = `**Disease Analysis:**\n\n${data.analysis}\n\n**Detected Issue:** ${data.detected_disease}\n**Confidence:** ${Math.round(data.confidence_score * 100)}%\n**Severity:** ${data.severity}`;
      
      const messageId = await saveChatMessage(question, aiResponse, 'disease', data.confidence_score);
      
      setMessages(prevMessages => {
        const filtered = prevMessages.filter(m => m.id !== tempId + '_loading');
        return [
          ...filtered.slice(0, -1),
          {
            id: messageId || tempId,
            question: `[Image Analysis] ${question}`,
            response: aiResponse,
            category: 'disease',
            confidence_score: data.confidence_score,
            created_at: new Date().toISOString()
          }
        ];
      });

      setSelectedImage(null);
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the image. Please try again.",
        variant: "destructive"
      });
      setMessages(prevMessages => prevMessages.filter(m => m.id !== tempId + '_loading'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Voice Input Not Available",
        description: "Speech recognition is not supported in your browser.",
        variant: "destructive"
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'disease': return 'bg-red-500';
      case 'weather': return 'bg-blue-500';
      case 'government_schemes': return 'bg-green-500';
      case 'market_prices': return 'bg-yellow-500';
      case 'crop_care': return 'bg-emerald-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Krishi AI Assistant
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Ask me anything about farming, weather, diseases, or government schemes
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleNewChat}
            disabled={isLoading || messages.length === 0}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Start a conversation by asking any farming-related question!</p>
                <div className="mt-4 space-y-2">
                  <p className="text-sm">Try asking:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline">How to prevent rice blast?</Badge>
                    <Badge variant="outline">What's the weather forecast?</Badge>
                    <Badge variant="outline">PM-KISAN scheme details</Badge>
                  </div>
                </div>
              </div>
            )}
            
            {messages.map((message) => (
              <div key={message.id} className="space-y-3">
                {message.question && (
                  <div className="flex items-start gap-3 justify-end">
                    <div className="bg-primary text-primary-foreground rounded-lg p-3 max-w-[80%]">
                      <p className="text-sm">{message.question}</p>
                    </div>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}
                
                {(message.response || message.isLoading) && (
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="bg-muted rounded-lg p-3 max-w-[80%]">
                        {message.isLoading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span className="text-sm">AI is thinking...</span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-sm whitespace-pre-wrap">{message.response}</p>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className={`text-xs ${getCategoryColor(message.category)} text-white`}>
                                {message.category.replace('_', ' ')}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Confidence: {Math.round(message.confidence_score * 100)}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {message.response && !message.isLoading && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Was this helpful?</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFeedback(message.id, true)}
                            className={`h-6 w-6 p-0 ${message.helpful === true ? 'text-green-600' : ''}`}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFeedback(message.id, false)}
                            className={`h-6 w-6 p-0 ${message.helpful === false ? 'text-red-600' : ''}`}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
        
        <div className="p-4 border-t space-y-3">
          {selectedImage && (
            <div className="relative inline-block">
              <img src={selectedImage} alt="Selected" className="h-20 w-20 object-cover rounded-lg" />
              <Button
                size="sm"
                variant="destructive"
                className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                onClick={() => setSelectedImage(null)}
              >
                ×
              </Button>
            </div>
          )}
          
          <div className="flex gap-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={selectedImage ? "Describe the issue..." : "Ask about crops, weather, diseases, schemes..."}
              onKeyPress={(e) => e.key === 'Enter' && (selectedImage ? handleImageAnalysis() : handleSendMessage())}
              disabled={isLoading}
            />
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              className="hidden"
            />
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Upload Image"
            >
              <ImageIcon className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => cameraInputRef.current?.click()}
              disabled={isLoading}
              title="Take Photo"
            >
              <Camera className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={toggleVoiceInput}
              disabled={isLoading}
              className={isListening ? 'bg-red-100 text-red-600' : ''}
              title="Voice Input"
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            
            <Button 
              onClick={selectedImage ? handleImageAnalysis : handleSendMessage} 
              disabled={isLoading || (!inputMessage.trim() && !selectedImage)}
              size="icon"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedChatInterface;