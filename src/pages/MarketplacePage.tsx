import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { MessageCircle, MapPin, Star, Phone, ArrowLeft, Search, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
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

const MarketplacePage = () => {
  const [selectedTab, setSelectedTab] = useState("crops");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [selectedBuyer, setSelectedBuyer] = useState<any>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [buyerDialogOpen, setBuyerDialogOpen] = useState(false);
  const navigate = useNavigate();

  // Mock data for demonstration - ready for Supabase integration
  const cropListings = [
    {
      id: 1,
      crop: "Wheat", 
      quantity: "500 tons",
      price: "₹25,000/ton",
      farmer: "Rajesh Kumar",
      location: "Punjab",
      quality: "A Grade",
      harvestDate: "March 2024",
      region: "north",
      phone: "+91 98765 11111",
      description: "Premium quality wheat from Punjab. Well-dried and cleaned. Available for immediate delivery."
    },
    {
      id: 2,
      crop: "Rice",
      quantity: "300 tons", 
      price: "₹22,000/ton",
      farmer: "Suresh Patel",
      location: "Haryana",
      quality: "Premium",
      harvestDate: "April 2024",
      region: "north",
      phone: "+91 98765 22222",
      description: "Basmati rice with excellent aroma and grain length. Organic farming practices."
    },
    {
      id: 3,
      crop: "Cotton",
      quantity: "200 tons",
      price: "₹48,000/ton",
      farmer: "Amit Shah",
      location: "Gujarat",
      quality: "A Grade",
      harvestDate: "December 2024",
      region: "west",
      phone: "+91 98765 33333",
      description: "High-quality cotton with good staple length. Suitable for textile industry."
    },
    {
      id: 4,
      crop: "Sugarcane",
      quantity: "800 tons",
      price: "₹3,200/ton",
      farmer: "Ravi Kumar",
      location: "Maharashtra",
      quality: "Premium",
      harvestDate: "January 2024",
      region: "west",
      phone: "+91 98765 44444",
      description: "Fresh sugarcane with high sugar content. Direct farm delivery available."
    }
  ];

  const buyers = [
    {
      id: 1,
      name: "AgriTrade Corp",
      location: "Mumbai, Maharashtra", 
      rating: 4.8,
      experience: "10+ years",
      speciality: "Wheat, Rice, Pulses",
      currentRate: "₹26,000/ton",
      phone: "+91 98765 43210",
      region: "west",
      description: "Leading agricultural commodities trader with pan-India presence. We offer competitive rates and immediate payment."
    },
    {
      id: 2,
      name: "FreshHarvest Ltd",
      location: "Delhi",
      rating: 4.6,
      experience: "8 years", 
      speciality: "Vegetables, Fruits",
      currentRate: "₹23,500/ton",
      phone: "+91 98765 43211",
      region: "north",
      description: "Specialized in fresh produce with cold storage facilities. Direct market access and fair pricing."
    },
    {
      id: 3,
      name: "Cotton Traders Inc",
      location: "Ahmedabad, Gujarat",
      rating: 4.9,
      experience: "15+ years",
      speciality: "Cotton, Textiles",
      currentRate: "₹50,000/ton",
      phone: "+91 98765 43212",
      region: "west",
      description: "Premium cotton buyers with export facilities. Best prices for quality cotton with immediate clearance."
    }
  ];

  const filteredCrops = cropListings.filter(crop => {
    const matchesSearch = crop.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.farmer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === "all" || crop.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const filteredBuyers = buyers.filter(buyer => {
    const matchesSearch = buyer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         buyer.speciality.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === "all" || buyer.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const handleChatClick = () => {
    navigate('/marketplace/chat');
  };

  const handleViewCropDetails = (crop: any) => {
    setSelectedCrop(crop);
    setCropDialogOpen(true);
  };

  const handleViewBuyerDetails = (buyer: any) => {
    setSelectedBuyer(buyer);
    setBuyerDialogOpen(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-primary">Crop Marketplace</h1>
        </div>
        <p className="text-muted-foreground">
          Connect with buyers and sellers across India for the best crop deals
        </p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="crops">Available Crops</TabsTrigger>
          <TabsTrigger value="buyers">Find Buyers</TabsTrigger>
        </TabsList>

        <TabsContent value="crops" className="space-y-4">
          {/* Search and Filter for Crops */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search crops or farmers..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger className="w-[200px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by Region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    <SelectItem value="north">North India</SelectItem>
                    <SelectItem value="south">South India</SelectItem>
                    <SelectItem value="east">East India</SelectItem>
                    <SelectItem value="west">West India</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Showing {filteredCrops.length} listing{filteredCrops.length !== 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Current Crop Listings</h2>
            <Button>+ List Your Crop</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <Card key={crop.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{crop.crop}</CardTitle>
                      <CardDescription>{crop.quantity} available</CardDescription>
                    </div>
                    <Badge variant="secondary">{crop.quality}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-2xl font-bold text-primary">{crop.price}</div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{crop.location}</span>
                      </div>
                      <div>Farmer: {crop.farmer}</div>
                      <div>Harvest: {crop.harvestDate}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1" 
                        variant="outline" 
                        onClick={() => handleViewCropDetails(crop)}
                      >
                        View Details
                      </Button>
                      <Button className="flex-1" onClick={handleChatClick}>
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Contact
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="buyers" className="space-y-4">
          {/* Search and Filter for Buyers */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search buyers..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger className="w-[200px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by Region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    <SelectItem value="north">North India</SelectItem>
                    <SelectItem value="south">South India</SelectItem>
                    <SelectItem value="east">East India</SelectItem>
                    <SelectItem value="west">West India</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Showing {filteredBuyers.length} buyer{filteredBuyers.length !== 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Verified Buyers</h2>
            <Button>+ Register as Buyer</Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredBuyers.map((buyer) => (
              <Card key={buyer.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>{buyer.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{buyer.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        {buyer.location}
                      </CardDescription>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{buyer.rating}</span>
                        <span className="text-xs text-muted-foreground">({buyer.experience})</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-muted-foreground">Current Rate Offering</div>
                      <div className="text-xl font-bold text-green-600">{buyer.currentRate}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Specializes in</div>
                      <div className="text-sm">{buyer.speciality}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1" 
                        variant="outline"
                        onClick={() => handleViewBuyerDetails(buyer)}
                      >
                        View Profile
                      </Button>
                      <Button className="flex-1" onClick={handleChatClick}>
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Chat
                      </Button>
                      <Button variant="outline" size="icon">
                        <Phone className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          </TabsContent>
      </Tabs>

      {/* Crop Details Dialog */}
      {selectedCrop && (
        <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedCrop.crop} - Listing Details</DialogTitle>
              <DialogDescription>
                Posted by {selectedCrop.farmer} from {selectedCrop.location}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">Price per Ton</p>
                    <p className="text-2xl font-bold text-primary">{selectedCrop.price}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">Available Quantity</p>
                    <p className="text-2xl font-bold">{selectedCrop.quantity}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">About This Listing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Quality Grade</span>
                    <Badge variant="secondary">{selectedCrop.quality}</Badge>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Harvest Date</span>
                    <span className="font-medium">{selectedCrop.harvestDate}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {selectedCrop.location}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Contact</span>
                    <span className="font-medium flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {selectedCrop.phone}
                    </span>
                  </div>
                  <div className="pt-3">
                    <p className="text-sm text-muted-foreground mb-2">Description</p>
                    <p className="text-sm">{selectedCrop.description}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleChatClick}>
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Contact Farmer
                </Button>
                <Button variant="outline" onClick={() => window.open(`tel:${selectedCrop.phone}`)}>
                  <Phone className="mr-2 h-4 w-4" />
                  Call Now
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Buyer Details Dialog */}
      {selectedBuyer && (
        <Dialog open={buyerDialogOpen} onOpenChange={setBuyerDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback>{selectedBuyer.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {selectedBuyer.name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {selectedBuyer.location}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-2xl font-bold">{selectedBuyer.rating}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Based on verified transactions
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Buyer Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-medium">{selectedBuyer.experience}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Specialization</span>
                    <span className="font-medium">{selectedBuyer.speciality}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Current Offering Rate</span>
                    <span className="font-bold text-success text-lg">{selectedBuyer.currentRate}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Contact</span>
                    <span className="font-medium flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {selectedBuyer.phone}
                    </span>
                  </div>
                  <div className="pt-3">
                    <p className="text-sm text-muted-foreground mb-2">About</p>
                    <p className="text-sm">{selectedBuyer.description}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleChatClick}>
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Start Chat
                </Button>
                <Button variant="outline" onClick={() => window.open(`tel:${selectedBuyer.phone}`)}>
                  <Phone className="mr-2 h-4 w-4" />
                  Call Now
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default MarketplacePage;