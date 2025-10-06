import { useState } from "react";
import { ExternalLink, Calendar, DollarSign, Users, Search, Filter, Sun } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface Scheme {
  id: string;
  title: string;
  description: string;
  amount: string;
  eligibility: string;
  deadline: string;
  status: 'active' | 'ending-soon' | 'new';
  beneficiaries: string;
  link: string;
}

const GovernmentSchemes = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedSeason, setSelectedSeason] = useState("all");

  const allSchemes: (Scheme & { region: string; season: string })[] = [
    {
      id: '1',
      title: 'PM-KISAN Samman Nidhi',
      description: 'Direct income support of ₹6,000 per year to small and marginal farmers in three equal installments.',
      amount: '₹6,000/year',
      eligibility: 'Small & marginal farmers with up to 2 hectares land',
      deadline: 'Ongoing',
      status: 'active',
      beneficiaries: '12 crore+',
      link: 'https://pmkisan.gov.in',
      region: 'all',
      season: 'all'
    },
    {
      id: '2',
      title: 'Pradhan Mantri Fasal Bima Yojana',
      description: 'Crop insurance scheme providing financial support to farmers suffering crop loss/damage.',
      amount: 'Up to ₹2 lakh',
      eligibility: 'All farmers growing notified crops',
      deadline: 'Season-wise registration',
      status: 'active',
      beneficiaries: '5.5 crore+',
      link: 'https://pmfby.gov.in',
      region: 'all',
      season: 'kharif'
    },
    {
      id: '3',
      title: 'Kisan Credit Card (KCC)',
      description: 'Credit facility for farmers to meet production credit and investment credit requirements.',
      amount: 'As per requirement',
      eligibility: 'All farmers including sharecroppers, tenant farmers',
      deadline: 'Ongoing',
      status: 'active',
      beneficiaries: '7 crore+',
      link: 'https://kcc.gov.in',
      region: 'all',
      season: 'all'
    },
    {
      id: '4',
      title: 'PM Kisan Maandhan Yojana',
      description: 'Voluntary pension scheme ensuring old age protection for small and marginal farmers.',
      amount: '₹3,000/month pension',
      eligibility: 'Small & marginal farmers aged 18-40 years',
      deadline: 'March 31, 2024',
      status: 'ending-soon',
      beneficiaries: '22 lakh+',
      link: 'https://maandhan.in',
      region: 'all',
      season: 'all'
    },
    {
      id: '5',
      title: 'Soil Health Card Scheme',
      description: 'Provides soil health cards to farmers with nutrient recommendations for improving productivity.',
      amount: 'Free service',
      eligibility: 'All farmers',
      deadline: 'Ongoing',
      status: 'new',
      beneficiaries: '24 crore+',
      link: 'https://soilhealth.dac.gov.in',
      region: 'all',
      season: 'all'
    },
    {
      id: '6',
      title: 'National Mission for Sustainable Agriculture',
      description: 'Promotes sustainable agriculture through climate resilient practices and soil conservation.',
      amount: 'Up to ₹50,000/hectare',
      eligibility: 'All farmers in drought-prone areas',
      deadline: 'Ongoing',
      status: 'active',
      beneficiaries: '1.2 crore+',
      link: 'https://nmsa.dac.gov.in',
      region: 'north',
      season: 'rabi'
    },
    {
      id: '7',
      title: 'Rashtriya Krishi Vikas Yojana',
      description: 'State plan scheme for strengthening agriculture and allied sectors infrastructure.',
      amount: 'State-specific',
      eligibility: 'Farmer groups, cooperatives',
      deadline: 'State-wise deadlines',
      status: 'active',
      beneficiaries: '8 crore+',
      link: 'https://rkvy.nic.in',
      region: 'all',
      season: 'all'
    },
    {
      id: '8',
      title: 'Micro Irrigation Fund',
      description: 'Financial support for micro irrigation systems including drip and sprinkler irrigation.',
      amount: 'Up to 90% subsidy',
      eligibility: 'All farmers',
      deadline: 'Ongoing',
      status: 'new',
      beneficiaries: '50 lakh+',
      link: 'https://pmksy.gov.in',
      region: 'south',
      season: 'summer'
    }
  ];

  // Get current season based on month
  const getCurrentSeason = () => {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 6) return 'summer';
    if (month >= 7 && month <= 10) return 'kharif';
    if (month >= 11 || month <= 2) return 'rabi';
    return 'all';
  };

  // Filter schemes
  const filteredSchemes = allSchemes.filter(scheme => {
    const matchesSearch = scheme.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === 'all' || scheme.region === 'all' || scheme.region === selectedRegion;
    const matchesSeason = selectedSeason === 'all' || scheme.season === 'all' || scheme.season === selectedSeason;
    return matchesSearch && matchesRegion && matchesSeason;
  });

  const handleSeasonFilter = () => {
    const season = getCurrentSeason();
    setSelectedSeason(season);
    toast({
      title: "Season Filter Applied",
      description: `Showing schemes for ${season} season`
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-success text-white">Active</Badge>;
      case 'ending-soon':
        return <Badge variant="destructive">Ending Soon</Badge>;
      case 'new':
        return <Badge className="bg-crop-gold text-primary">New</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card className="w-full shadow-medium">
      <CardHeader className="gradient-earth">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-primary flex items-center gap-2">
              <Users className="h-5 w-5" />
              Government Schemes
            </CardTitle>
            <CardDescription>
              Latest agricultural schemes and subsidies for farmers
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            Updated Daily
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Search and Filters */}
        <div className="mb-6 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search schemes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button 
              variant="outline"
              onClick={handleSeasonFilter}
              className="flex items-center gap-2"
            >
              <Sun className="h-4 w-4" />
              Current Season
            </Button>
          </div>
          
          <div className="flex gap-2">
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
                <SelectItem value="central">Central India</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedSeason} onValueChange={setSelectedSeason}>
              <SelectTrigger className="w-[200px]">
                <Calendar className="h-4 w-4 mr-2" />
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

          <p className="text-sm text-muted-foreground">
            Showing {filteredSchemes.length} scheme{filteredSchemes.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {filteredSchemes.map((scheme) => (
            <Card key={scheme.id} className="shadow-soft hover:shadow-medium transition-smooth">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base text-primary leading-tight">
                    {scheme.title}
                  </CardTitle>
                  {getStatusBadge(scheme.status)}
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {scheme.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-success" />
                    <span className="font-medium text-success">{scheme.amount}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">{scheme.beneficiaries} beneficiaries</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-crop-gold" />
                    <span className="text-muted-foreground">Deadline: {scheme.deadline}</span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground mb-2">
                    <strong>Eligibility:</strong> {scheme.eligibility}
                  </p>
                  
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full group hover:gradient-crop hover:text-primary-foreground"
                    onClick={() => window.open(scheme.link, '_blank')}
                  >
                    Learn More
                    <ExternalLink className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-6 text-center">
          <Button 
            variant="outline" 
            className="gradient-primary text-primary-foreground"
            onClick={() => window.open('https://agricoop.nic.in/en/major-schemes', '_blank')}
          >
            View All Government Schemes
            <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GovernmentSchemes;