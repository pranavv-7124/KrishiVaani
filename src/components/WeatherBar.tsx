import { Cloud, Sun, CloudRain, Wind, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useLocationAndWeather } from "@/hooks/useWeather";
import { weatherCodeToCondition } from "@/services/weatherService";

interface WeatherHour {
  time: string;
  temp: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'windy';
  humidity: number;
}

const WeatherBar = () => {
  const { location, weather, isLoading, error } = useLocationAndWeather();

  if (isLoading) {
    return (
      <Card className="w-full p-4 mb-4 gradient-earth shadow-soft">
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm text-muted-foreground">Loading weather data...</span>
        </div>
      </Card>
    );
  }

  if (error || !weather || !location) {
    return (
      <Card className="w-full p-4 mb-4 gradient-earth shadow-soft">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-primary mb-2">Weather Unavailable</h3>
          <p className="text-sm text-muted-foreground">Unable to load weather data</p>
        </div>
      </Card>
    );
  }

  // Get current hour and next 6 hours from now
  const now = new Date();
  const currentHourIndex = weather.hourly.time.findIndex(time => {
    const hourTime = new Date(time);
    return hourTime.getTime() >= now.getTime();
  });
  
  const startIndex = currentHourIndex >= 0 ? currentHourIndex : 0;
  const weatherData: WeatherHour[] = weather.hourly.time.slice(startIndex, startIndex + 7).map((time, index) => {
    const date = new Date(time);
    const weatherInfo = weatherCodeToCondition(weather.hourly.weatherCode[startIndex + index]);
    
    // Format time properly in 12-hour format
    const formattedTime = index === 0 
      ? "Now" 
      : date.toLocaleTimeString('en-IN', { hour: 'numeric', hour12: true });
    
    return {
      time: formattedTime,
      temp: weather.hourly.temperature[startIndex + index],
      condition: weatherInfo.icon,
      humidity: Math.round(weather.hourly.humidity[startIndex + index]),
    };
  });

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny': return <Sun className="h-6 w-6 text-crop-gold" />;
      case 'cloudy': return <Cloud className="h-6 w-6 text-muted-foreground" />;
      case 'rainy': return <CloudRain className="h-6 w-6 text-primary" />;
      case 'windy': return <Wind className="h-6 w-6 text-primary-light" />;
      default: return <Sun className="h-6 w-6 text-crop-gold" />;
    }
  };

  return (
    <Card className="w-full p-4 mb-4 gradient-earth shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-primary">Today's Weather</h3>
        <span className="text-sm text-muted-foreground">
          {location.city}, {location.country}
        </span>
      </div>
      
      <div className="flex gap-4 overflow-x-auto pb-2">
        {weatherData.map((hour, index) => (
          <div
            key={index}
            className={`flex-shrink-0 text-center p-3 rounded-lg transition-smooth ${
              index === 0 
                ? 'bg-primary/10 border-2 border-primary/20' 
                : 'bg-background/50 hover:bg-background/80'
            }`}
          >
            <div className="text-sm font-medium text-foreground mb-1">
              {hour.time}
            </div>
            <div className="flex justify-center mb-2">
              {getWeatherIcon(hour.condition)}
            </div>
            <div className="text-lg font-bold text-primary mb-1">
              {hour.temp}°C
            </div>
            <div className="text-xs text-muted-foreground">
              {hour.humidity}% humid
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-3 text-xs text-muted-foreground text-center">
        Perfect conditions for crop monitoring • Next update in 1 hour
      </div>
    </Card>
  );
};

export default WeatherBar;