import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { 
  Sprout, 
  Calendar, 
  Droplets, 
  Sun, 
  Thermometer,
  Search,
  MapPin,
  TrendingUp,
  AlertTriangle,
  ArrowLeft
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const CropsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedSeason, setSelectedSeason] = useState("all");
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const cropData = [
    {
      name: "Wheat",
      season: "Rabi",
      sowingTime: "Nov - Dec",
      harvestTime: "Mar - Apr",
      waterReq: "Medium",
      soilType: "Well-drained loamy",
      temperature: "15-25°C",
      status: "Optimal",
      image: "🌾",
      region: "north",
      detailedInfo: {
        landPreparation: "Deep ploughing followed by 2-3 harrowing",
        seedRate: "100-125 kg/hectare",
        spacing: "20-25 cm between rows",
        fertilizer: "120 kg N, 60 kg P2O5, 40 kg K2O per hectare",
        irrigation: "4-6 irrigations during crop period",
        pestManagement: "Monitor for aphids, termites. Use recommended pesticides",
        expectedYield: "40-50 quintals per hectare"
      }
    },
    {
      name: "Rice",
      season: "Kharif",
      sowingTime: "Jun - Jul",
      harvestTime: "Oct - Nov",
      waterReq: "High",
      soilType: "Clay loam",
      temperature: "20-35°C",
      status: "Good",
      image: "🌾",
      region: "east",
      detailedInfo: {
        landPreparation: "Puddling for transplanting or direct seeding",
        seedRate: "20-25 kg/hectare for transplanting",
        spacing: "15 x 10 cm for transplanting",
        fertilizer: "120 kg N, 60 kg P2O5, 40 kg K2O per hectare",
        irrigation: "Standing water 2-5 cm during vegetative stage",
        pestManagement: "Monitor for stem borer, leaf folder. Use IPM practices",
        expectedYield: "50-60 quintals per hectare"
      }
    },
    {
      name: "Cotton",
      season: "Kharif",
      sowingTime: "May - Jun",
      harvestTime: "Oct - Dec",
      waterReq: "Medium",
      soilType: "Black cotton soil",
      temperature: "21-32°C",
      status: "Caution",
      image: "🌱",
      region: "central",
      detailedInfo: {
        landPreparation: "Deep ploughing with soil turning",
        seedRate: "10-12 kg/hectare for hybrid varieties",
        spacing: "90 x 60 cm",
        fertilizer: "100 kg N, 50 kg P2O5, 50 kg K2O per hectare",
        irrigation: "8-10 irrigations at critical stages",
        pestManagement: "Bollworm management crucial. Use Bt cotton and IPM",
        expectedYield: "20-25 quintals per hectare"
      }
    },
    {
      name: "Sugarcane",
      season: "Year-round",
      sowingTime: "Feb - Apr",
      harvestTime: "Dec - Mar",
      waterReq: "High",
      soilType: "Deep, fertile loam",
      temperature: "20-26°C",
      status: "Optimal",
      image: "🎋",
      region: "south",
      detailedInfo: {
        landPreparation: "Deep ploughing and leveling",
        seedRate: "60,000-75,000 three-budded setts per hectare",
        spacing: "90-120 cm between rows",
        fertilizer: "250 kg N, 115 kg P2O5, 115 kg K2O per hectare",
        irrigation: "Heavy irrigation requirement throughout",
        pestManagement: "Monitor for borers, whitefly. Trash mulching helps",
        expectedYield: "800-1000 quintals per hectare"
      }
    },
    {
      name: "Maize",
      season: "Kharif/Rabi",
      sowingTime: "Jun-Jul / Nov-Dec",
      harvestTime: "Sep-Oct / Mar-Apr",
      waterReq: "Medium",
      soilType: "Well-drained fertile",
      temperature: "21-27°C",
      status: "Good",
      image: "🌽",
      region: "all",
      detailedInfo: {
        landPreparation: "2-3 ploughings followed by planking",
        seedRate: "20-25 kg/hectare",
        spacing: "60 x 20 cm",
        fertilizer: "120 kg N, 60 kg P2O5, 40 kg K2O per hectare",
        irrigation: "4-5 irrigations at critical stages",
        pestManagement: "Control stem borer, fall armyworm early",
        expectedYield: "50-60 quintals per hectare"
      }
    },
    {
      name: "Tomato",
      season: "Year-round",
      sowingTime: "All seasons",
      harvestTime: "60-80 days",
      waterReq: "Medium",
      soilType: "Sandy loam",
      temperature: "20-25°C",
      status: "Optimal",
      image: "🍅",
      region: "all",
      detailedInfo: {
        landPreparation: "Well-prepared beds with organic matter",
        seedRate: "200-250 g/hectare for transplanting",
        spacing: "75 x 60 cm or 60 x 45 cm",
        fertilizer: "150 kg N, 100 kg P2O5, 100 kg K2O per hectare",
        irrigation: "Light frequent irrigation, drip recommended",
        pestManagement: "Monitor for whitefly, fruit borer. Use IPM",
        expectedYield: "500-700 quintals per hectare"
      }
    }
  ];

  const getCurrentSeason = () => {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 6) return "summer";
    if (month >= 7 && month <= 10) return "kharif";
    if (month >= 11 || month <= 2) return "rabi";
    return "all";
  };

  const filteredCrops = cropData.filter(crop => {
    const matchesSearch = crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.soilType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === "all" || crop.region === "all" || crop.region === selectedRegion;
    const matchesSeason = selectedSeason === "all" || 
                          crop.season.toLowerCase().includes(selectedSeason.toLowerCase()) ||
                          crop.season === "Year-round";
    return matchesSearch && matchesRegion && matchesSeason;
  });

  const handleSeasonFilter = () => {
    const season = getCurrentSeason();
    setSelectedSeason(season);
    toast({
      title: "Season Filter Applied",
      description: `Showing crops suitable for ${season} season`
    });
  };

  const handleViewDetails = (crop: any) => {
    setSelectedCrop(crop);
    setDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Optimal": return "bg-green-500 text-white";
      case "Good": return "bg-blue-500 text-white";
      case "Caution": return "bg-yellow-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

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
          <div className="h-12 w-12 rounded-full gradient-crop flex items-center justify-center">
            <Sprout className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">Crop Guidance</h1>
            <p className="text-muted-foreground">Expert guidance for optimal crop selection and management</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search crops..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant="outline"
              onClick={handleSeasonFilter}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Current Season
            </Button>
          </div>
          <div className="flex gap-4">
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="w-[200px]">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="north">North India</SelectItem>
                <SelectItem value="south">South India</SelectItem>
                <SelectItem value="east">East India</SelectItem>
                <SelectItem value="west">West India</SelectItem>
                <SelectItem value="central">Central India</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedSeason} onValueChange={setSelectedSeason}>
              <SelectTrigger className="w-[200px]">
                <Sun className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by Season" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Seasons</SelectItem>
                <SelectItem value="kharif">Kharif (Jun-Oct)</SelectItem>
                <SelectItem value="rabi">Rabi (Nov-Mar)</SelectItem>
                <SelectItem value="summer">Summer (Mar-Jun)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Showing {filteredCrops.length} crop{filteredCrops.length !== 1 ? 's' : ''}
          </p>
        </CardContent>
      </Card>

      {/* Current Season Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Current Season Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🌾</span>
                <h3 className="font-semibold">Wheat</h3>
                <Badge className="bg-green-500 text-white">Best Time</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Perfect sowing conditions for Rabi season</p>
            </div>
            
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🍅</span>
                <h3 className="font-semibold">Tomato</h3>
                <Badge className="bg-blue-500 text-white">Good Time</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Suitable for protected cultivation</p>
            </div>
            
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🌽</span>
                <h3 className="font-semibold">Maize</h3>
                <Badge className="bg-yellow-500 text-white">Monitor</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Check weather before sowing</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Crop Database */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCrops.map((crop, index) => (
          <Card key={index} className="hover:shadow-soft transition-all">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{crop.image}</span>
                  <span>{crop.name}</span>
                </div>
                <Badge className={getStatusColor(crop.status)}>
                  {crop.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Season:</span>
                <span>{crop.season}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Sprout className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Sowing:</span>
                <span>{crop.sowingTime}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Droplets className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Water:</span>
                <span>{crop.waterReq}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Thermometer className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Temp:</span>
                <span>{crop.temperature}</span>
              </div>
              
              <div className="text-sm">
                <span className="font-medium">Soil:</span>
                <span className="ml-1">{crop.soilType}</span>
              </div>
              
              <Button 
                className="w-full" 
                size="sm"
                onClick={() => handleViewDetails(crop)}
              >
                View Detailed Guide
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts and Warnings */}
      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
            <AlertTriangle className="h-5 w-5" />
            Current Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
              <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Pest Alert - Cotton</h4>
                <p className="text-sm text-muted-foreground">Bollworm activity detected in nearby areas. Monitor crops closely.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-background rounded-lg">
              <Droplets className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <h4 className="font-medium">Water Management</h4>
                <p className="text-sm text-muted-foreground">Optimal irrigation timing for wheat crops in your region.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Crop Information Dialog */}
      {selectedCrop && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <span className="text-3xl">{selectedCrop.image}</span>
                {selectedCrop.name} - Complete Growing Guide
              </DialogTitle>
              <DialogDescription>
                Comprehensive cultivation information for {selectedCrop.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Basic Info Grid */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span className="font-semibold">Season</span>
                    </div>
                    <p className="text-sm">{selectedCrop.season}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Thermometer className="h-4 w-4 text-primary" />
                      <span className="font-semibold">Temperature</span>
                    </div>
                    <p className="text-sm">{selectedCrop.temperature}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Droplets className="h-4 w-4 text-primary" />
                      <span className="font-semibold">Water Requirement</span>
                    </div>
                    <p className="text-sm">{selectedCrop.waterReq}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="font-semibold">Soil Type</span>
                    </div>
                    <p className="text-sm">{selectedCrop.soilType}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Information */}
              <div className="space-y-4">
                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg mb-2">Land Preparation</h3>
                  <p className="text-sm text-muted-foreground">{selectedCrop.detailedInfo.landPreparation}</p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg mb-2">Seed Rate & Spacing</h3>
                  <p className="text-sm text-muted-foreground">
                    <strong>Seed Rate:</strong> {selectedCrop.detailedInfo.seedRate}<br />
                    <strong>Spacing:</strong> {selectedCrop.detailedInfo.spacing}
                  </p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg mb-2">Fertilizer Application</h3>
                  <p className="text-sm text-muted-foreground">{selectedCrop.detailedInfo.fertilizer}</p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg mb-2">Irrigation Schedule</h3>
                  <p className="text-sm text-muted-foreground">{selectedCrop.detailedInfo.irrigation}</p>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-lg mb-2">Pest & Disease Management</h3>
                  <p className="text-sm text-muted-foreground">{selectedCrop.detailedInfo.pestManagement}</p>
                </div>

                <div className="border-l-4 border-success pl-4 bg-success/5 p-3 rounded">
                  <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Expected Yield
                  </h3>
                  <p className="text-sm font-medium">{selectedCrop.detailedInfo.expectedYield}</p>
                </div>
              </div>

              {/* Timing Information */}
              <Card className="bg-muted">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">Important Timings</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Sowing:</span>
                      <p className="font-medium">{selectedCrop.sowingTime}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Harvest:</span>
                      <p className="font-medium">{selectedCrop.harvestTime}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CropsPage;