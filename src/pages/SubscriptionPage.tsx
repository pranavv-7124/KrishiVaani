import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const SubscriptionPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe",
        variant: "destructive"
      });
      navigate("/auth");
      return;
    }

    setIsProcessing(true);
    
    // Redirect to payment gateway
    setTimeout(() => {
      // Razorpay payment gateway URL (replace with actual payment integration)
      window.location.href = "https://razorpay.com/payment-pages/";
      setIsProcessing(false);
    }, 500);
  };

  const freeFeatures = [
    "AI Chat Assistant (Limited)",
    "Basic Crop Information",
    "Weather Updates",
    "Government Schemes Info",
    "Community Forum Access"
  ];

  const premiumFeatures = [
    "Unlimited AI Chat Queries",
    "Advanced Disease Detection",
    "Personalized Crop Recommendations",
    "Real-time Market Prices",
    "Priority Expert Consultation",
    "Detailed Analytics & Reports",
    "SMS & WhatsApp Alerts",
    "Offline Mode Access",
    "No Advertisements"
  ];

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-gradient-crop text-primary-foreground">
            Limited Time Offer
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Unlock premium features to maximize your farming success
          </p>
        </div>

        {/* Benefits Section */}
        <Card className="mb-12 bg-gradient-earth shadow-medium">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Why Go Premium?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Unlimited AI Support</h3>
                <p className="text-sm text-muted-foreground">
                  Get instant answers to unlimited farming queries 24/7
                </p>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-3">
                  <Crown className="h-6 w-6 text-success" />
                </div>
                <h3 className="font-semibold mb-2">Start Your E-Commerce</h3>
                <p className="text-sm text-muted-foreground">
                  Sell your produce online with our integrated marketplace platform
                </p>
              </div>
              <div className="text-center">
                <div className="h-12 w-12 rounded-full bg-crop-gold/10 flex items-center justify-center mx-auto mb-3">
                  <Check className="h-6 w-6 text-crop-gold" />
                </div>
                <h3 className="font-semibold mb-2">Advanced Disease Detection</h3>
                <p className="text-sm text-muted-foreground">
                  AI-powered image analysis for early disease identification
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <Card className="shadow-medium hover:shadow-glow transition-smooth">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-2xl">Free Plan</CardTitle>
                <Badge variant="secondary">Basic</Badge>
              </div>
              <CardDescription className="text-lg">
                Get started with essential farming tools
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="text-4xl font-bold text-primary">₹0</div>
                <div className="text-muted-foreground">Forever free</div>
              </div>

              <ul className="space-y-3 mb-6">
                {freeFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                variant="outline" 
                className="w-full"
                disabled
              >
                Current Plan
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="shadow-glow border-primary/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-crop text-primary-foreground px-4 py-1 text-sm font-semibold">
              POPULAR
            </div>
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Crown className="h-6 w-6 text-crop-gold" />
                  Premium Plan
                </CardTitle>
                <Badge className="bg-gradient-crop text-primary-foreground">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              </div>
              <CardDescription className="text-lg">
                Complete farming intelligence at your fingertips
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="text-4xl font-bold gradient-crop bg-clip-text text-transparent">
                  ₹99
                </div>
                <div className="text-muted-foreground">per month</div>
              </div>

              <ul className="space-y-3 mb-6">
                {premiumFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                className="w-full gradient-primary text-primary-foreground shadow-glow"
                onClick={handleSubscribe}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : "Upgrade to Premium"}
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-4">
                Cancel anytime • 7-day money-back guarantee
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-center">Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Can I cancel anytime?</h4>
                <p className="text-sm text-muted-foreground">
                  Yes! You can cancel your subscription at any time with no questions asked.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Is there a free trial?</h4>
                <p className="text-sm text-muted-foreground">
                  We offer a 7-day money-back guarantee on all premium subscriptions.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
                <p className="text-sm text-muted-foreground">
                  We accept UPI, credit/debit cards, net banking, and mobile wallets.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <p className="text-muted-foreground mb-4">
            Have more questions about our plans?
          </p>
          <Button variant="link" className="text-primary" asChild>
            <a href="/help">Contact Support</a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;
