import AgricultureOfficerContact from "@/components/AgricultureOfficerContact";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const OfficersPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="mb-4">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>
      <AgricultureOfficerContact />
    </div>
  );
};

export default OfficersPage;