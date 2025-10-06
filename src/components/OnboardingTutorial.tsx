import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Sprout, MapPin, Leaf, Thermometer, MessageSquare, Camera, ArrowRight, ArrowLeft, SkipForward } from "lucide-react";

interface OnboardingProps {
  onComplete: () => void;
}

const OnboardingTutorial = ({ onComplete }: OnboardingProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    location: '',
    selected_region: '',
    farm_size: '',
    farming_experience: '',
    farming_type: '',
    soil_type: '',
    irrigation_method: '',
    primary_crops: [] as string[],
    phone_number: '',
    has_weather_station: false,
    preferred_units: 'metric',
  });

  const totalSteps = 6;
  const progress = (currentStep / totalSteps) * 100;

  const cropOptions = [
    'Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Soybean', 'Pulse crops', 
    'Vegetables', 'Fruits', 'Spices', 'Tea', 'Coffee', 'Rubber', 'Coconut'
  ];

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
    'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
    'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCropToggle = (crop: string) => {
    setFormData(prev => ({
      ...prev,
      primary_crops: prev.primary_crops.includes(crop)
        ? prev.primary_crops.filter(c => c !== crop)
        : [...prev.primary_crops, crop]
    }));
  };

  const saveProfileData = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...formData,
          onboarding_completed: true,
          tutorial_step: currentStep
        })
        .eq('user_id', user.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile data",
        variant: "destructive"
      });
    }
  };

  const nextStep = async () => {
    await saveProfileData();
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const skipTutorial = async () => {
    if (!user) return;
    
    try {
      await supabase
        .from('profiles')
        .update({
          onboarding_completed: true,
          skip_tutorial: true
        })
        .eq('user_id', user.id);
      
      onComplete();
    } catch (error) {
      console.error('Error skipping tutorial:', error);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Sprout className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold text-primary mb-2">Welcome to Krishi AI!</h2>
              <p className="text-muted-foreground">
                Your intelligent farming companion that helps you grow better crops with AI-powered insights,
                real-time weather updates, and government scheme information.
              </p>
            </div>
            
            <div className="space-y-4">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => handleInputChange('full_name', e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <MapPin className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold text-primary mb-2">Location Information</h2>
              <p className="text-muted-foreground">
                We need your location to provide accurate weather forecasts and region-specific farming advice.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Current Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="City, District"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="selected_region">State/Region</Label>
                <Select value={formData.selected_region} onValueChange={(value) => handleInputChange('selected_region', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your state" />
                  </SelectTrigger>
                  <SelectContent>
                    {indianStates.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Leaf className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold text-primary mb-2">Farm Details</h2>
              <p className="text-muted-foreground">
                Tell us about your farming operation to get personalized recommendations.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="farm_size">Farm Size</Label>
                <Input
                  id="farm_size"
                  value={formData.farm_size}
                  onChange={(e) => handleInputChange('farm_size', e.target.value)}
                  placeholder="e.g., 2 acres, 5 hectares"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="farming_experience">Farming Experience</Label>
                <Select value={formData.farming_experience} onValueChange={(value) => handleInputChange('farming_experience', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner (0-2 years)</SelectItem>
                    <SelectItem value="intermediate">Intermediate (3-10 years)</SelectItem>
                    <SelectItem value="expert">Expert (10+ years)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="farming_type">Farming Type</Label>
                <Select value={formData.farming_type} onValueChange={(value) => handleInputChange('farming_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select farming type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="traditional">Traditional</SelectItem>
                    <SelectItem value="organic">Organic</SelectItem>
                    <SelectItem value="hydroponic">Hydroponic</SelectItem>
                    <SelectItem value="mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="soil_type">Soil Type</Label>
                <Input
                  id="soil_type"
                  value={formData.soil_type}
                  onChange={(e) => handleInputChange('soil_type', e.target.value)}
                  placeholder="e.g., Clay, Sandy loam, Black soil"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Leaf className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold text-primary mb-2">Your Crops</h2>
              <p className="text-muted-foreground">
                Select the crops you grow to receive specific care recommendations and disease alerts.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {cropOptions.map(crop => (
                <div key={crop} className="flex items-center space-x-2">
                  <Checkbox
                    id={crop}
                    checked={formData.primary_crops.includes(crop)}
                    onCheckedChange={() => handleCropToggle(crop)}
                  />
                  <Label htmlFor={crop} className="text-sm">{crop}</Label>
                </div>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Thermometer className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold text-primary mb-2">Additional Settings</h2>
              <p className="text-muted-foreground">
                Final touches to personalize your experience.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="irrigation_method">Irrigation Method</Label>
                <Input
                  id="irrigation_method"
                  value={formData.irrigation_method}
                  onChange={(e) => handleInputChange('irrigation_method', e.target.value)}
                  placeholder="e.g., Drip irrigation, Sprinkler, Flood"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone_number">Phone Number (Optional)</Label>
                <Input
                  id="phone_number"
                  value={formData.phone_number}
                  onChange={(e) => handleInputChange('phone_number', e.target.value)}
                  placeholder="For important alerts"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="weather_station"
                  checked={formData.has_weather_station}
                  onCheckedChange={(checked) => handleInputChange('has_weather_station', checked)}
                />
                <Label htmlFor="weather_station">I have a personal weather station</Label>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold">AI Chat</h3>
                  <p className="text-sm text-muted-foreground">Ask any farming question</p>
                </div>
                <div className="text-center">
                  <Thermometer className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold">Weather</h3>
                  <p className="text-sm text-muted-foreground">Real-time updates</p>
                </div>
                <div className="text-center">
                  <Camera className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold">Disease Detection</h3>
                  <p className="text-sm text-muted-foreground">Photo analysis</p>
                </div>
                <div className="text-center">
                  <Sprout className="h-12 w-12 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold">Crop Management</h3>
                  <p className="text-sm text-muted-foreground">Track your crops</p>
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-primary mb-2">You're All Set!</h2>
              <p className="text-muted-foreground">
                Your profile is complete. You can now access all features of Krishi AI including
                personalized farming advice, weather alerts, disease detection, and government scheme information.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-elegant">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Setup Your Farm Profile</CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={skipTutorial}
              className="flex items-center gap-2"
            >
              <SkipForward className="h-4 w-4" />
              Skip Tutorial
            </Button>
          </div>
          <div className="space-y-2">
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground">Step {currentStep} of {totalSteps}</p>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {renderStep()}
          
          <div className="flex justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <Button
              onClick={nextStep}
              className="flex items-center gap-2"
            >
              {currentStep === totalSteps ? 'Complete Setup' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingTutorial;