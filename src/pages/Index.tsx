import { ArrowRight, Sparkles, Users, Shield, Globe, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import krishiHero from "@/assets/krishi-hero.jpg";
import krishiAvatar from "@/assets/krishi-avatar.jpg";

const Index = () => {
  const features = [
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: "AI-Powered Assistance",
      description: "Get expert farming advice powered by advanced AI in your native language"
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: "Multilingual Support",
      description: "Communicate in Hindi, English, and 20+ Indian regional languages"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Expert Network",
      description: "Connect with government agriculture officers and local experts"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Government Schemes",
      description: "Stay updated with latest agricultural subsidies and schemes"
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "Smart Analytics",
      description: "Track your farming progress and get personalized recommendations"
    }
  ];

  const stats = [
    { number: "50K+", label: "Active Farmers" },
    { number: "15+", label: "Languages Supported" },
    { number: "98%", label: "Problem Resolution" },
    { number: "24/7", label: "AI Availability" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-earth">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${krishiHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <Badge className="px-4 py-2 text-sm gradient-crop text-primary-foreground">
                🌾 India's #1 AI Agriculture Assistant
              </Badge>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="gradient-crop bg-clip-text text-transparent">
                KrishiVaani
              </span>
              <br />
              <span className="text-primary">Your Smart Farm Assistant</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Get instant answers to all your farming questions in your native language. 
              From crop diseases to fertilizer recommendations, weather insights to government schemes.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild
                size="lg" 
                className="gradient-primary text-primary-foreground shadow-glow transition-spring hover:scale-105"
              >
                <Link to="/chat">
                  Start Chatting with AI
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              
              <Button 
                asChild
                variant="outline" 
                size="lg"
                className="border-primary/20 hover:gradient-earth"
              >
                <Link to="/schemes">
                  View Government Schemes
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold gradient-crop bg-clip-text text-transparent mb-2">
                  {stat.number}
                </div>
                <div className="text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 gradient-earth">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Everything You Need for Smart Farming
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive agricultural assistance powered by AI and backed by expert knowledge
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="shadow-medium hover:shadow-glow transition-smooth hover:scale-105">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg gradient-crop flex items-center justify-center text-primary-foreground mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-primary">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Assistant Preview */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1">
                <h3 className="text-3xl font-bold text-primary mb-6">
                  Meet Your AI Agriculture Expert
                </h3>
                <div className="space-y-4 text-lg text-muted-foreground">
                  <p>
                    KrishiVaani understands farming challenges across all Indian regions and crops. 
                    Trained on vast agricultural knowledge and updated with latest practices.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      Crop disease identification from photos
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      Fertilizer and pesticide recommendations
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      Weather-based farming advice
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      Government scheme notifications
                    </li>
                  </ul>
                </div>
                <Button 
                  asChild
                  className="mt-6 gradient-primary text-primary-foreground shadow-glow"
                >
                  <Link to="/chat">
                    Start Your First Conversation
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              
              <div className="flex-1">
                <Card className="shadow-glow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <img 
                        src={krishiAvatar}
                        alt="KrishiVaani AI Assistant"
                        className="w-12 h-12 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="bg-primary/10 rounded-lg p-4 mb-4">
                          <p className="text-sm text-primary">
                            🙏 नमस्ते! मैं KrishiVaani हूं। आपकी फसल की कौन सी समस्या है? 
                            आप हिंदी, अंग्रेजी या किसी भी भाषा में पूछ सकते हैं।
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="bg-gradient-crop rounded-lg p-4 text-primary-foreground inline-block">
                            <p className="text-sm">
                              My wheat crop has yellow leaves. What should I do?
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-crop text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of farmers already using KrishiVaani to increase their crop yield 
            and reduce farming risks with AI-powered insights.
          </p>
          <Button 
            asChild
            size="lg" 
            variant="secondary"
            className="shadow-glow"
          >
            <Link to="/chat">
              Get Started for Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Index;
