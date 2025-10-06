import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar, MessageSquare, Trash2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message: string;
  category: string;
}

const ChatHistory = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Fetch conversations with message count
      const { data: conversationsData, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (convError) throw convError;

      if (!conversationsData) {
        setConversations([]);
        return;
      }

      // Fetch message details for each conversation
      const conversationsWithDetails = await Promise.all(
        conversationsData.map(async (conv) => {
          const { data: messages, error: msgError } = await supabase
            .from('chat_history')
            .select('question, category')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1);

          if (msgError) {
            console.error('Error fetching messages:', msgError);
            return null;
          }

          const { count } = await supabase
            .from('chat_history')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id);

          return {
            id: conv.id,
            title: conv.title || 'Untitled Conversation',
            created_at: conv.created_at,
            updated_at: conv.updated_at,
            message_count: count || 0,
            last_message: messages?.[0]?.question || '',
            category: messages?.[0]?.category || 'general'
          };
        })
      );

      setConversations(conversationsWithDetails.filter(Boolean) as Conversation[]);
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation history",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('conversations')
        .delete()
        .eq('id', conversationId);

      if (error) throw error;

      setConversations(prev => prev.filter(c => c.id !== conversationId));
      
      toast({
        title: "Deleted",
        description: "Conversation deleted successfully"
      });
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive"
      });
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'disease': return 'bg-destructive/10 text-destructive';
      case 'weather': return 'bg-primary/10 text-primary';
      case 'government_schemes': return 'bg-success/10 text-success';
      case 'market_prices': return 'bg-warning/10 text-warning';
      case 'crop_care': return 'bg-emerald-500/10 text-emerald-500';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getCategoryName = (category: string) => {
    const names: Record<string, string> = {
      'disease': 'Disease',
      'weather': 'Weather',
      'government_schemes': 'Schemes',
      'market_prices': 'Market',
      'crop_care': 'Crop Care',
      'general': 'General'
    };
    return names[category] || 'General';
  };

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         conv.last_message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (isLoading) {
    return (
      <Card className="shadow-soft">
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">Loading conversations...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Search */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <MessageSquare className="h-5 w-5" />
            Chat History
          </CardTitle>
          <CardDescription>
            Review and continue your previous conversations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search your conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Conversations */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Recent Conversations</CardTitle>
          <CardDescription>
            {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredConversations.map((conv) => (
              <Card key={conv.id} className="hover:shadow-medium transition-smooth cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-primary">{conv.title}</h4>
                        <Badge className={`text-xs ${getCategoryColor(conv.category)}`}>
                          {getCategoryName(conv.category)}
                        </Badge>
                      </div>
                      {conv.last_message && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                          {conv.last_message}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(conv.updated_at).toLocaleDateString()}
                        </span>
                        <span>{conv.message_count} message{conv.message_count !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-4">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0"
                        onClick={() => navigate('/chat')}
                        title="Open conversation"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-destructive"
                        onClick={() => handleDeleteConversation(conv.id)}
                        title="Delete conversation"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {filteredConversations.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {conversations.length === 0 
                  ? "No conversations yet. Start chatting to see your history here!"
                  : "No conversations found matching your search."
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatHistory;
