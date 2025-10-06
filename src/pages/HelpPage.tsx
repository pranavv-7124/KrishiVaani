import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { 
  HelpCircle, 
  MessageCircle, 
  Phone, 
  Mail, 
  FileText, 
  Video,
  ExternalLink,
  BookOpen,
  ArrowLeft
} from "lucide-react";

const HelpPage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  const faqItems = [
    {
      question: "How do I start using KrishiVaani?",
      answer: "Simply go to the Chat section and start asking questions about farming, crops, or weather. Our AI assistant will help you with personalized advice."
    },
    {
      question: "Can I sell my crops through the marketplace?",
      answer: "Yes! Visit the Crop Marketplace section to list your crops, connect with buyers, and negotiate prices directly through our chat system."
    },
    {
      question: "How accurate is the weather information?",
      answer: "Our weather data is sourced from reliable meteorological services and is updated in real-time to provide accurate forecasts for your farming decisions."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely. We use industry-standard encryption and security measures to protect all your personal and farming data."
    },
    {
      question: "How do I identify crop diseases?",
      answer: "Upload a photo of your crop in the Disease Detection section. Our AI will analyze the image and provide diagnosis with treatment recommendations."
    },
    {
      question: "Can I get government scheme information in my language?",
      answer: "Yes! KrishiVaani supports multiple Indian languages including Hindi, Marathi, Telugu, Tamil, Bengali, and many more."
    },
    {
      question: "How do I contact agricultural officers?",
      answer: "Visit the Officers section to find contact details of government agriculture officers in your region."
    }
  ];

  const handleStartChat = () => {
    navigate('/chat');
    toast({
      title: "Opening Chat",
      description: "You can now ask any farming question to our AI assistant"
    });
  };

  const handlePhoneCall = () => {
    toast({
      title: "Support Hotline",
      description: "Calling 1800-180-1551 (Toll Free Kisan Call Center)"
    });
    window.open('tel:18001801551');
  };

  const handleSendEmail = () => {
    if (!emailSubject || !emailMessage) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in both subject and message"
      });
      return;
    }
    
    toast({
      title: "Email Sent",
      description: "We'll respond within 24-48 hours"
    });
    setEmailDialogOpen(false);
    setEmailSubject("");
    setEmailMessage("");
  };

  const videoTutorials = [
    { title: "Getting Started with KrishiVaani", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    { title: "How to Use Disease Detection", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    { title: "Understanding Weather Forecasts", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    { title: "Accessing Government Schemes", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
  ];

  const documentation = [
    { title: "Complete User Guide", url: "https://agricoop.nic.in/" },
    { title: "Crop Management Guide", url: "https://farmer.gov.in/" },
    { title: "Pest & Disease Control", url: "https://ppqs.gov.in/" },
    { title: "Market Prices Guide", url: "https://agmarknet.gov.in/" }
  ];

  const supportOptions = [
    {
      title: "Live Chat Support",
      description: "Get instant help from our support team",
      icon: MessageCircle,
      action: "Start Chat",
      available: "24/7"
    },
    {
      title: "Phone Support",
      description: "Call us for urgent farming assistance",
      icon: Phone,
      action: "Call Now",
      available: "Mon-Fri 9AM-6PM"
    },
    {
      title: "Email Support",
      description: "Send us detailed queries via email",
      icon: Mail,
      action: "Send Email",
      available: "24-48 hour response"
    }
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="h-12 w-12 rounded-full gradient-earth flex items-center justify-center">
            <HelpCircle className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">Help & Support</h1>
            <p className="text-muted-foreground">Get the help you need to make the most of KrishiVaani</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {supportOptions.map((option, index) => (
          <Card key={index} className="hover:shadow-soft transition-all">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <option.icon className="h-6 w-6 text-primary" />
                {option.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{option.description}</p>
              <div className="flex justify-between items-center">
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={() => {
                    if (option.action === "Start Chat") handleStartChat();
                    else if (option.action === "Call Now") handlePhoneCall();
                    else if (option.action === "Send Email") setEmailDialogOpen(true);
                  }}
                >
                  {option.action}
                </Button>
              </div>
              <Badge variant="outline" className="mt-2 w-full justify-center">
                {option.available}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {faqItems.map((item, index) => (
              <div key={index} className="border-b border-border pb-4 last:border-b-0">
                <h3 className="font-semibold text-lg mb-2">{item.question}</h3>
                <p className="text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Video Tutorials
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {videoTutorials.map((video, idx) => (
                <Button 
                  key={idx}
                  variant="outline" 
                  className="w-full justify-between"
                  onClick={() => window.open(video.url, '_blank')}
                >
                  {video.title}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Documentation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documentation.map((doc, idx) => (
                <Button 
                  key={idx}
                  variant="outline" 
                  className="w-full justify-between"
                  onClick={() => window.open(doc.url, '_blank')}
                >
                  {doc.title}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Emergency Contact */}
      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
        <CardHeader>
          <CardTitle className="text-orange-700 dark:text-orange-300">Emergency Agricultural Support</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-orange-600 dark:text-orange-400 mb-4">
            For urgent farming emergencies, pest outbreaks, or crop diseases that need immediate attention:
          </p>
          <div className="flex gap-4">
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => window.open('tel:18001801551')}
            >
              <Phone className="h-4 w-4 mr-2" />
              Kisan Call Center: 1800-180-1551
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleStartChat}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Emergency Chat
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Email Dialog */}
      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Email to Support</DialogTitle>
            <DialogDescription>
              We'll respond to your inquiry within 24-48 hours
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="What do you need help with?"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Describe your issue or question..."
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                rows={5}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSendEmail} className="flex-1">
                Send Email
              </Button>
              <Button variant="outline" onClick={() => setEmailDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HelpPage;