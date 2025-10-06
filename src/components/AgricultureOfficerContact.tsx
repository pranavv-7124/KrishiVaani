import { Phone, Mail, MapPin, Clock, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Officer {
  id: string;
  name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
  location: string;
  availability: string;
  specialization: string[];
  status: 'available' | 'busy' | 'offline';
}

const AgricultureOfficerContact = () => {
  const officers: Officer[] = [
    {
      id: '1',
      name: 'Dr. Rajesh Kumar',
      designation: 'Senior Agriculture Officer',
      department: 'Crop Management Division',
      phone: '+91-9876543210',
      email: 'rajesh.kumar@agri.gov.in',
      location: 'Delhi District Office',
      availability: '9:00 AM - 5:00 PM',
      specialization: ['Wheat', 'Rice', 'Pest Control'],
      status: 'available'
    },
    {
      id: '2',
      name: 'Ms. Priya Sharma',
      designation: 'Horticulture Specialist',
      department: 'Horticulture Division',
      phone: '+91-9876543211',
      email: 'priya.sharma@agri.gov.in',
      location: 'Regional Agriculture Center',
      availability: '10:00 AM - 6:00 PM',
      specialization: ['Fruits', 'Vegetables', 'Organic Farming'],
      status: 'available'
    },
    {
      id: '3',
      name: 'Mr. Suresh Patel',
      designation: 'Soil Health Expert',
      department: 'Soil Testing Laboratory',
      phone: '+91-9876543212',
      email: 'suresh.patel@agri.gov.in',
      location: 'State Agriculture University',
      availability: '8:00 AM - 4:00 PM',
      specialization: ['Soil Testing', 'Fertilizer Recommendation', 'Nutrition'],
      status: 'busy'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-success text-white text-xs">Available</Badge>;
      case 'busy':
        return <Badge className="bg-warning text-primary text-xs">Busy</Badge>;
      case 'offline':
        return <Badge variant="secondary" className="text-xs">Offline</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs">Unknown</Badge>;
    }
  };

  const handleCallOfficer = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmailOfficer = (email: string) => {
    window.open(`mailto:${email}?subject=Agriculture Query from KrishiVaani`, '_self');
  };

  return (
    <Card className="w-full shadow-medium">
      <CardHeader className="gradient-earth">
        <CardTitle className="text-primary flex items-center gap-2">
          <User className="h-5 w-5" />
          Contact Agriculture Officers
        </CardTitle>
        <CardDescription>
          Get expert help from government agriculture officers
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-4">
          {officers.map((officer) => (
            <Card key={officer.id} className="shadow-soft">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-primary text-lg">{officer.name}</h4>
                    <p className="text-sm text-muted-foreground">{officer.designation}</p>
                    <p className="text-xs text-muted-foreground">{officer.department}</p>
                  </div>
                  {getStatusBadge(officer.status)}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{officer.location}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-crop-gold" />
                    <span>{officer.availability}</span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-primary mb-2">Specialization:</p>
                  <div className="flex flex-wrap gap-1">
                    {officer.specialization.map((spec, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleCallOfficer(officer.phone)}
                    className="flex-1 gradient-crop text-primary-foreground shadow-crop"
                    disabled={officer.status === 'offline'}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEmailOfficer(officer.email)}
                    className="flex-1"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                </div>
                
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Response time: Usually within 2-4 hours
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h5 className="font-medium text-primary mb-2">Emergency Agriculture Helpline</h5>
          <p className="text-sm text-muted-foreground mb-3">
            For urgent farming emergencies, crop diseases, or pest attacks
          </p>
          <Button 
            className="w-full gradient-primary text-primary-foreground shadow-glow"
            onClick={() => handleCallOfficer('+91-1800-123-4567')}
          >
            <Phone className="h-4 w-4 mr-2" />
            Call Emergency Helpline: 1800-123-4567
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AgricultureOfficerContact;