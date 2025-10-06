import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Sprout, Calendar, MapPin, Droplets, AlertTriangle } from "lucide-react";

interface UserCrop {
  id: string;
  crop_name: string;
  variety: string;
  planted_date: string;
  expected_harvest: string;
  field_location: string;
  field_size: number;
  growth_stage: string;
  health_status: string;
  notes: string;
  image_url?: string;
  created_at: string;
}

const CropManagement = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [crops, setCrops] = useState<UserCrop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingCrop, setEditingCrop] = useState<UserCrop | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    crop_name: '',
    variety: '',
    planted_date: '',
    expected_harvest: '',
    field_location: '',
    field_size: '',
    growth_stage: 'seedling',
    health_status: 'healthy',
    notes: ''
  });

  const cropOptions = [
    'Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Soybean', 'Pulse crops', 
    'Vegetables', 'Fruits', 'Spices', 'Tea', 'Coffee', 'Rubber', 'Coconut'
  ];

  const growthStages = [
    { value: 'seedling', label: 'Seedling', icon: '🌱' },
    { value: 'vegetative', label: 'Vegetative', icon: '🌿' },
    { value: 'flowering', label: 'Flowering', icon: '🌸' },
    { value: 'fruiting', label: 'Fruiting', icon: '🍅' },
    { value: 'harvest', label: 'Ready for Harvest', icon: '🚜' }
  ];

  const healthStatuses = [
    { value: 'healthy', label: 'Healthy', color: 'bg-green-500' },
    { value: 'stressed', label: 'Stressed', color: 'bg-yellow-500' },
    { value: 'diseased', label: 'Diseased', color: 'bg-red-500' },
    { value: 'pest_damage', label: 'Pest Damage', color: 'bg-orange-500' }
  ];

  useEffect(() => {
    if (user) {
      loadCrops();
    }
  }, [user]);

  const loadCrops = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_crops')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCrops(data || []);
    } catch (error) {
      console.error('Error loading crops:', error);
      toast({
        title: "Error",
        description: "Failed to load crops",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);
    try {
      const cropData = {
        ...formData,
        field_size: parseFloat(formData.field_size) || 0,
        user_id: user.id
      };

      if (editingCrop) {
        const { error } = await supabase
          .from('user_crops')
          .update(cropData)
          .eq('id', editingCrop.id);
        
        if (error) throw error;
        toast({ title: "Success", description: "Crop updated successfully" });
      } else {
        const { error } = await supabase
          .from('user_crops')
          .insert(cropData);
        
        if (error) throw error;
        toast({ title: "Success", description: "Crop added successfully" });
      }

      setIsDialogOpen(false);
      resetForm();
      loadCrops();
    } catch (error) {
      console.error('Error saving crop:', error);
      toast({
        title: "Error",
        description: "Failed to save crop",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (cropId: string) => {
    if (!confirm('Are you sure you want to delete this crop?')) return;

    try {
      const { error } = await supabase
        .from('user_crops')
        .delete()
        .eq('id', cropId);

      if (error) throw error;
      
      toast({ title: "Success", description: "Crop deleted successfully" });
      loadCrops();
    } catch (error) {
      console.error('Error deleting crop:', error);
      toast({
        title: "Error",
        description: "Failed to delete crop",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      crop_name: '',
      variety: '',
      planted_date: '',
      expected_harvest: '',
      field_location: '',
      field_size: '',
      growth_stage: 'seedling',
      health_status: 'healthy',
      notes: ''
    });
    setEditingCrop(null);
  };

  const openEditDialog = (crop: UserCrop) => {
    setEditingCrop(crop);
    setFormData({
      crop_name: crop.crop_name,
      variety: crop.variety || '',
      planted_date: crop.planted_date || '',
      expected_harvest: crop.expected_harvest || '',
      field_location: crop.field_location || '',
      field_size: crop.field_size?.toString() || '',
      growth_stage: crop.growth_stage,
      health_status: crop.health_status,
      notes: crop.notes || ''
    });
    setIsDialogOpen(true);
  };

  const getHealthStatusColor = (status: string) => {
    return healthStatuses.find(s => s.value === status)?.color || 'bg-gray-500';
  };

  const getDaysToHarvest = (harvestDate: string) => {
    if (!harvestDate) return null;
    const today = new Date();
    const harvest = new Date(harvestDate);
    const diffTime = harvest.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-primary">My Crops</h2>
          <p className="text-muted-foreground">Manage and monitor your crops</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Crop
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCrop ? 'Edit Crop' : 'Add New Crop'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="crop_name">Crop Name</Label>
                  <Select 
                    value={formData.crop_name} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, crop_name: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select crop" />
                    </SelectTrigger>
                    <SelectContent>
                      {cropOptions.map(crop => (
                        <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="variety">Variety</Label>
                  <Input
                    id="variety"
                    value={formData.variety}
                    onChange={(e) => setFormData(prev => ({ ...prev, variety: e.target.value }))}
                    placeholder="e.g., Basmati, IR64"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="planted_date">Planted Date</Label>
                  <Input
                    id="planted_date"
                    type="date"
                    value={formData.planted_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, planted_date: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="expected_harvest">Expected Harvest</Label>
                  <Input
                    id="expected_harvest"
                    type="date"
                    value={formData.expected_harvest}
                    onChange={(e) => setFormData(prev => ({ ...prev, expected_harvest: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="field_location">Field Location</Label>
                  <Input
                    id="field_location"
                    value={formData.field_location}
                    onChange={(e) => setFormData(prev => ({ ...prev, field_location: e.target.value }))}
                    placeholder="e.g., North Field, Plot A"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="field_size">Field Size (acres)</Label>
                  <Input
                    id="field_size"
                    type="number"
                    step="0.1"
                    value={formData.field_size}
                    onChange={(e) => setFormData(prev => ({ ...prev, field_size: e.target.value }))}
                    placeholder="e.g., 2.5"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="growth_stage">Growth Stage</Label>
                  <Select 
                    value={formData.growth_stage} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, growth_stage: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      {growthStages.map(stage => (
                        <SelectItem key={stage.value} value={stage.value}>
                          {stage.icon} {stage.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="health_status">Health Status</Label>
                  <Select 
                    value={formData.health_status} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, health_status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {healthStatuses.map(status => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes about this crop..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={isLoading}>
                  {editingCrop ? 'Update Crop' : 'Add Crop'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && crops.length === 0 ? (
        <div className="text-center py-8">Loading crops...</div>
      ) : crops.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Sprout className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No crops added yet</h3>
            <p className="text-muted-foreground mb-4">Start by adding your first crop to track its progress</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {crops.map((crop) => {
            const daysToHarvest = getDaysToHarvest(crop.expected_harvest);
            const growthStage = growthStages.find(s => s.value === crop.growth_stage);
            
            return (
              <Card key={crop.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{crop.crop_name}</CardTitle>
                    <Badge className={`${getHealthStatusColor(crop.health_status)} text-white`}>
                      {healthStatuses.find(s => s.value === crop.health_status)?.label}
                    </Badge>
                  </div>
                  {crop.variety && (
                    <p className="text-sm text-muted-foreground">{crop.variety}</p>
                  )}
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Sprout className="h-4 w-4 text-primary" />
                    <span>{growthStage?.icon} {growthStage?.label}</span>
                  </div>
                  
                  {crop.field_location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{crop.field_location}</span>
                    </div>
                  )}
                  
                  {crop.field_size && (
                    <div className="flex items-center gap-2 text-sm">
                      <Droplets className="h-4 w-4 text-primary" />
                      <span>{crop.field_size} acres</span>
                    </div>
                  )}
                  
                  {daysToHarvest !== null && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>
                        {daysToHarvest > 0 
                          ? `${daysToHarvest} days to harvest`
                          : daysToHarvest === 0 
                          ? 'Ready to harvest today!'
                          : `${Math.abs(daysToHarvest)} days overdue`
                        }
                      </span>
                      {daysToHarvest < 0 && (
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  )}
                  
                  {crop.notes && (
                    <p className="text-sm text-muted-foreground border-t pt-2">
                      {crop.notes}
                    </p>
                  )}
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(crop)}
                      className="flex items-center gap-1"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(crop.id)}
                      className="flex items-center gap-1 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CropManagement;