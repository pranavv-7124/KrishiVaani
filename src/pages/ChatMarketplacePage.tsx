import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Send, ArrowLeft, Phone, Video } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ChatUser {
  id: string;
  name: string;
  type: 'farmer' | 'buyer';
  avatar?: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image';
}

const ChatMarketplacePage = () => {
  const navigate = useNavigate();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data - will be replaced with Supabase real-time
  const chatUsers: ChatUser[] = [
    {
      id: "1",
      name: "Rajesh Kumar (Farmer)",
      type: "farmer",
      avatar: "/placeholder.svg",
      lastMessage: "My wheat crop is ready for harvest. 500 tons available.",
      timestamp: "2m ago",
      unread: 2,
      online: true
    },
    {
      id: "2", 
      name: "AgriTrade Corp (Buyer)",
      type: "buyer",
      avatar: "/placeholder.svg",
      lastMessage: "Can you provide quality certificates?",
      timestamp: "1h ago",
      unread: 0,
      online: false
    },
    {
      id: "3",
      name: "Suresh Patel (Farmer)", 
      type: "farmer",
      avatar: "/placeholder.svg",
      lastMessage: "Thank you for the deal!",
      timestamp: "3h ago",
      unread: 1,
      online: true
    }
  ];

  const messages: Record<string, Message[]> = {
    "1": [
      {
        id: "1",
        senderId: "1", 
        content: "Hello! I saw your interest in wheat procurement.",
        timestamp: "10:30 AM",
        type: "text"
      },
      {
        id: "2",
        senderId: "current",
        content: "Yes, I'm looking for premium quality wheat. What's your current stock?",
        timestamp: "10:32 AM", 
        type: "text"
      },
      {
        id: "3",
        senderId: "1",
        content: "My wheat crop is ready for harvest. 500 tons available.",
        timestamp: "10:35 AM",
        type: "text"
      }
    ]
  };

  const selectedChatUser = chatUsers.find(user => user.id === selectedChat);
  const chatMessages = selectedChat ? messages[selectedChat] || [] : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const sendMessage = () => {
    if (!message.trim() || !selectedChat) return;
    
    // Here you would send the message to Supabase
    console.log("Sending message:", message);
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="border-b p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-xl font-semibold">Marketplace Chat</h1>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Chat List */}
        <div className="w-80 border-r flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Conversations</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-2">
              {chatUsers.map((user) => (
                <Card
                  key={user.id}
                  className={`cursor-pointer transition-colors hover:bg-accent ${
                    selectedChat === user.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => setSelectedChat(user.id)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        {user.online && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium truncate">{user.name}</p>
                          <div className="flex items-center gap-1">
                            <Badge variant={user.type === 'farmer' ? 'default' : 'secondary'} className="text-xs">
                              {user.type}
                            </Badge>
                            {user.unread > 0 && (
                              <Badge variant="destructive" className="text-xs min-w-5 h-5">
                                {user.unread}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{user.lastMessage}</p>
                        <p className="text-xs text-muted-foreground">{user.timestamp}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedChatUser ? (
            <>
              {/* Chat Header */}
              <div className="border-b p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={selectedChatUser.avatar} />
                      <AvatarFallback>{selectedChatUser.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{selectedChatUser.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedChatUser.online ? 'Online' : 'Last seen 2h ago'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Video className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.senderId === 'current' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.senderId === 'current'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className="text-xs opacity-70 mt-1">{msg.timestamp}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1"
                  />
                  <Button onClick={sendMessage} size="icon">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                <p className="text-muted-foreground">
                  Choose a farmer or buyer from the list to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMarketplacePage;