import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CloudRain, Sun, Cloud, Wind, Droplets, Thermometer, Loader2, ArrowLeft, Info } from "lucide-react";
import { useLocationAndWeather } from "@/hooks/useWeather";
import { weatherCodeToCondition } from "@/services/weatherService";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const WeatherPage = () => {
  const { location, weather, isLoading, error } = useLocationAndWeather();
  const navigate = useNavigate();
  const [selectedAlert, setSelectedAlert] = useState<{
    type: string;
    title: string;
    description: string;
    recommendations: string[];
  } | null>(null);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading weather data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !weather || !location) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-muted-foreground">Unable to load weather data</p>
            <p className="text-sm text-muted-foreground mt-2">Please check your internet connection</p>
          </div>
        </div>
      </div>
    );
  }

  const currentWeatherInfo = weatherCodeToCondition(weather.current.weatherCode);
  const getWeatherIcon = (code: number) => {
    const info = weatherCodeToCondition(code);
    switch (info.icon) {
      case 'sunny': return Sun;
      case 'cloudy': return Cloud;
      case 'rainy': return CloudRain;
      case 'windy': return Wind;
      default: return Sun;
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
          <div className="h-12 w-12 rounded-full gradient-earth flex items-center justify-center">
            <Sun className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-primary">Weather Information</h1>
            <p className="text-muted-foreground">Current weather conditions and forecasts for your farm</p>
          </div>
        </div>
      </div>

      {/* Current Weather */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {currentWeatherInfo.icon === 'sunny' ? <Sun className="h-5 w-5" /> :
             currentWeatherInfo.icon === 'cloudy' ? <Cloud className="h-5 w-5" /> :
             currentWeatherInfo.icon === 'rainy' ? <CloudRain className="h-5 w-5" /> :
             <Wind className="h-5 w-5" />}
            Current Weather - {location.city}, {location.country}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <Thermometer className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{weather.current.temperature}°C</p>
                <p className="text-sm text-muted-foreground">Temperature</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Droplets className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{weather.current.humidity}%</p>
                <p className="text-sm text-muted-foreground">Humidity</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Wind className="h-8 w-8 text-gray-500" />
              <div>
                <p className="text-2xl font-bold">{weather.current.windSpeed} km/h</p>
                <p className="text-sm text-muted-foreground">Wind Speed</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {currentWeatherInfo.icon === 'sunny' ? <Sun className="h-8 w-8 text-yellow-500" /> :
               currentWeatherInfo.icon === 'cloudy' ? <Cloud className="h-8 w-8 text-gray-500" /> :
               currentWeatherInfo.icon === 'rainy' ? <CloudRain className="h-8 w-8 text-blue-500" /> :
               <Wind className="h-8 w-8 text-gray-500" />}
              <div>
                <p className="text-2xl font-bold">{currentWeatherInfo.condition}</p>
                <p className="text-sm text-muted-foreground">Condition</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 7-Day Forecast */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {weather.daily.time.map((dateString, index) => {
              const date = new Date(dateString);
              const dayName = index === 0 ? "Today" : 
                           index === 1 ? "Tomorrow" : 
                           date.toLocaleDateString('en-US', { weekday: 'short' });
              
              const weatherInfo = weatherCodeToCondition(weather.daily.weatherCode[index]);
              const WeatherIcon = getWeatherIcon(weather.daily.weatherCode[index]);
              
              return (
                <Card key={index} className="text-center">
                  <CardContent className="p-4">
                    <p className="font-medium">{dayName}</p>
                    <WeatherIcon className="h-8 w-8 mx-auto my-2 text-primary" />
                    <p className="text-lg font-bold">{weather.daily.temperatureMax[index]}°C</p>
                    <p className="text-xs text-muted-foreground">{weather.daily.temperatureMin[index]}°C</p>
                    <p className="text-xs text-muted-foreground">{weatherInfo.condition}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Farming Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Farming Alerts & Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weather.daily.weatherCode.slice(0, 3).map((code, index) => {
              const weatherInfo = weatherCodeToCondition(code);
              const date = new Date(weather.daily.time[index]);
              const dayName = index === 0 ? "today" : 
                           index === 1 ? "tomorrow" : 
                           date.toLocaleDateString('en-US', { weekday: 'long' });
              
              const isRainy = weatherInfo.icon === 'rainy';
              const isSunny = weatherInfo.icon === 'sunny';
              
              const alertDetails = {
                type: isRainy ? 'warning' : isSunny ? 'success' : 'info',
                title: isRainy ? `Heavy Rain Alert - ${dayName}` : 
                       isSunny ? `Perfect Farming Conditions - ${dayName}` : 
                       `Weather Update - ${dayName}`,
                description: isRainy ? 
                  `${weatherInfo.condition} conditions expected with high rainfall. Temperature: ${weather.daily.temperatureMax[index]}°C / ${weather.daily.temperatureMin[index]}°C` :
                  isSunny ? 
                  `Excellent weather for farming operations. Temperature: ${weather.daily.temperatureMax[index]}°C / ${weather.daily.temperatureMin[index]}°C` :
                  `${weatherInfo.condition} conditions expected. Temperature: ${weather.daily.temperatureMax[index]}°C / ${weather.daily.temperatureMin[index]}°C`,
                recommendations: isRainy ? [
                  'Postpone irrigation and field work',
                  'Ensure proper drainage in fields',
                  'Protect young plants from waterlogging',
                  'Apply fungicides after rain stops',
                  'Monitor for pest and disease outbreaks'
                ] : isSunny ? [
                  'Ideal time for crop monitoring',
                  'Perfect conditions for spraying pesticides',
                  'Good for harvesting and drying crops',
                  'Monitor soil moisture levels',
                  'Plan fertilizer application'
                ] : [
                  'Monitor weather conditions regularly',
                  'Plan farm activities accordingly',
                  'Keep emergency supplies ready',
                  'Check crop health daily'
                ]
              };
              
              return (
                <div key={index} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:shadow-md transition-smooth ${
                  isRainy ? 'bg-blue-50 dark:bg-blue-900/20' : 
                  isSunny ? 'bg-green-50 dark:bg-green-900/20' : 
                  'bg-gray-50 dark:bg-gray-900/20'
                }`}
                onClick={() => setSelectedAlert(alertDetails)}
                >
                  <Badge variant="secondary" className={
                    isRainy ? 'bg-blue-500 text-white' : 
                    isSunny ? 'bg-green-500 text-white' : 
                    'bg-gray-500 text-white'
                  }>
                    {isRainy ? 'Alert' : isSunny ? 'Good' : 'Info'}
                  </Badge>
                  <p className="text-sm flex-1">
                    {isRainy ? `${weatherInfo.condition} expected ${dayName}. Consider postponing irrigation.` :
                     isSunny ? `Perfect weather conditions ${dayName} for crop monitoring.` :
                     `${weatherInfo.condition} conditions expected ${dayName}.`}
                  </p>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Alert Details Dialog */}
      {selectedAlert && (
        <Dialog open={true} onOpenChange={() => setSelectedAlert(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedAlert.type === 'warning' && <CloudRain className="h-5 w-5 text-blue-500" />}
                {selectedAlert.type === 'success' && <Sun className="h-5 w-5 text-green-500" />}
                {selectedAlert.type === 'info' && <Cloud className="h-5 w-5 text-gray-500" />}
                {selectedAlert.title}
              </DialogTitle>
              <DialogDescription>
                {selectedAlert.description}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 mt-4">
              <div>
                <h4 className="font-semibold text-sm mb-2">Recommendations:</h4>
                <ul className="space-y-2">
                  {selectedAlert.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default WeatherPage;