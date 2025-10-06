import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, AlertTriangle, CheckCircle, XCircle, FileImage } from "lucide-react";

interface DetectionResult {
  analysis: string;
  detected_disease: string;
  confidence_score: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
}

const DiseaseDetection = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [userCrops, setUserCrops] = useState<any[]>([]);

  const cropOptions = [
    'Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Soybean', 'Pulse crops', 
    'Vegetables', 'Fruits', 'Spices', 'Tea', 'Coffee', 'Rubber', 'Coconut'
  ];

  // Load user crops for selection
  useState(() => {
    if (user) {
      loadUserCrops();
    }
  });

  const loadUserCrops = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_crops')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setUserCrops(data || []);
    } catch (error) {
      console.error('Error loading user crops:', error);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setDetectionResult(null);
    };
    reader.readAsDataURL(file);
  };

  const convertImageToBase64 = (imageDataUrl: string): string => {
    // Remove the data URL prefix to get just the base64 data
    return imageDataUrl.split(',')[1];
  };

  const analyzeImage = async () => {
    if (!selectedImage || !user) {
      toast({
        title: "Missing Information",
        description: "Please select an image before analyzing",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const imageBase64 = convertImageToBase64(selectedImage);
      
      const response = await fetch('/supabase/functions/disease-detection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoZ3NvdHNlaGJ3bHpqc3dvaXJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMzEyNDYsImV4cCI6MjA3MzYwNzI0Nn0.iznLPj4ShXzobhTD6M5EvwNLcWYJUlPpz95qdwrR3Mg`
        },
        body: JSON.stringify({
          imageBase64,
          cropType: selectedCrop,
          symptoms,
          location: profile?.location
        })
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const result: DetectionResult = await response.json();
      setDetectionResult(result);

      // Save detection result to database
      await saveDetectionResult(result);

      toast({
        title: "Analysis Complete",
        description: "Disease detection analysis has been completed",
      });

    } catch (error) {
      console.error('Error analyzing image:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze the image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveDetectionResult = async (result: DetectionResult) => {
    if (!user) return;

    try {
      // Find crop ID if user has selected from their crops
      const cropId = userCrops.find(crop => crop.crop_name === selectedCrop)?.id;

      const { error } = await supabase
        .from('disease_detections')
        .insert({
          user_id: user.id,
          crop_id: cropId,
          image_url: selectedImage, // In production, upload to storage
          detected_disease: result.detected_disease,
          confidence_score: result.confidence_score,
          severity: result.severity,
          treatment_recommendations: result.analysis,
          prevention_tips: result.analysis
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving detection result:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'low': return <CheckCircle className="h-4 w-4" />;
      case 'medium': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'critical': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setDetectionResult(null);
    setSelectedCrop('');
    setSymptoms('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-primary">Disease Detection</h2>
        <p className="text-muted-foreground">
          Upload or capture an image of your crop to detect diseases and get treatment recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Image Upload
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="crop-select">Crop Type</Label>
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger>
                  <SelectValue placeholder="Select crop type" />
                </SelectTrigger>
                <SelectContent>
                  {cropOptions.map(crop => (
                    <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="symptoms">Observed Symptoms (Optional)</Label>
              <Textarea
                id="symptoms"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe any symptoms you've noticed (yellowing leaves, spots, wilting, etc.)"
                rows={3}
              />
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Upload Image
                </Button>
                <Button
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex-1 flex items-center gap-2"
                >
                  <Camera className="h-4 w-4" />
                  Take Photo
                </Button>
              </div>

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
            </div>

            {selectedImage && (
              <div className="space-y-3">
                <div className="relative">
                  <img
                    src={selectedImage}
                    alt="Selected crop"
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={resetAnalysis}
                    className="absolute top-2 right-2"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
                
                <Button
                  onClick={analyzeImage}
                  disabled={isAnalyzing}
                  className="w-full"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Image...
                    </>
                  ) : (
                    <>
                      <FileImage className="h-4 w-4 mr-2" />
                      Analyze for Diseases
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedImage && !detectionResult && (
              <div className="text-center py-8 text-muted-foreground">
                <FileImage className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Upload an image to see disease detection results</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing image with AI...</span>
                </div>
                <Progress value={65} className="w-full" />
                <p className="text-sm text-muted-foreground">
                  This may take a few moments while our AI examines your crop image
                </p>
              </div>
            )}

            {detectionResult && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Detection Results</h3>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getSeverityColor(detectionResult.severity)} text-white flex items-center gap-1`}>
                      {getSeverityIcon(detectionResult.severity)}
                      {detectionResult.severity.charAt(0).toUpperCase() + detectionResult.severity.slice(1)}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium">Detected Issue:</Label>
                    <p className="text-sm mt-1">{detectionResult.detected_disease}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Confidence Level:</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={detectionResult.confidence_score * 100} className="flex-1" />
                      <span className="text-sm font-mono">{Math.round(detectionResult.confidence_score * 100)}%</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Analysis & Recommendations:</Label>
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <p className="text-sm whitespace-pre-wrap">{detectionResult.analysis}</p>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Analysis completed on {new Date(detectionResult.timestamp).toLocaleString()}
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={resetAnalysis}
                  className="w-full"
                >
                  Analyze Another Image
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DiseaseDetection;