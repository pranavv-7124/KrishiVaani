interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    time: string;
  };
  hourly: {
    time: string[];
    temperature: number[];
    humidity: number[];
    weatherCode: number[];
  };
  daily: {
    time: string[];
    temperatureMax: number[];
    temperatureMin: number[];
    weatherCode: number[];
  };
}

interface GeolocationData {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

// WMO Weather interpretation codes
const weatherCodeToCondition = (code: number): { condition: string; description: string; icon: 'sunny' | 'cloudy' | 'rainy' | 'windy' } => {
  if (code === 0) return { condition: 'Clear sky', description: 'Clear sky', icon: 'sunny' };
  if (code <= 3) return { condition: 'Partly cloudy', description: 'Mainly clear to partly cloudy', icon: 'cloudy' };
  if (code <= 48) return { condition: 'Foggy', description: 'Fog and depositing rime fog', icon: 'cloudy' };
  if (code <= 57) return { condition: 'Drizzle', description: 'Light drizzle', icon: 'rainy' };
  if (code <= 67) return { condition: 'Rain', description: 'Moderate to heavy rain', icon: 'rainy' };
  if (code <= 77) return { condition: 'Snow', description: 'Snow fall', icon: 'cloudy' };
  if (code <= 82) return { condition: 'Showers', description: 'Rain showers', icon: 'rainy' };
  if (code <= 86) return { condition: 'Snow showers', description: 'Snow showers', icon: 'cloudy' };
  if (code <= 99) return { condition: 'Thunderstorm', description: 'Thunderstorm', icon: 'rainy' };
  return { condition: 'Unknown', description: 'Unknown weather', icon: 'cloudy' };
};

export const getWeatherData = async (latitude: number, longitude: number): Promise<WeatherData> => {
  const baseUrl = 'https://api.open-meteo.com/v1/forecast';
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current_weather: 'true',
    hourly: 'temperature_2m,relative_humidity_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '7'
  });

  const response = await fetch(`${baseUrl}?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const data = await response.json();
  
  return {
    current: {
      temperature: Math.round(data.current_weather.temperature),
      humidity: data.hourly.relative_humidity_2m[0] || 0,
      windSpeed: Math.round(data.current_weather.windspeed),
      weatherCode: data.current_weather.weathercode,
      time: data.current_weather.time,
    },
    hourly: {
      time: data.hourly.time.slice(0, 24), // Next 24 hours
      temperature: data.hourly.temperature_2m.slice(0, 24).map((temp: number) => Math.round(temp)),
      humidity: data.hourly.relative_humidity_2m.slice(0, 24),
      weatherCode: data.hourly.weather_code.slice(0, 24),
    },
    daily: {
      time: data.daily.time,
      temperatureMax: data.daily.temperature_2m_max.map((temp: number) => Math.round(temp)),
      temperatureMin: data.daily.temperature_2m_min.map((temp: number) => Math.round(temp)),
      weatherCode: data.daily.weather_code,
    }
  };
};

export const getUserLocation = (): Promise<GeolocationData> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      // Default to Delhi coordinates if geolocation is not available
      resolve({
        latitude: 28.6139,
        longitude: 77.2090,
        city: 'Delhi',
        country: 'India'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Get city name using reverse geocoding with OpenStreetMap Nominatim API
          const geocodeResponse = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
          );
          const geocodeData = await geocodeResponse.json();
          
          resolve({
            latitude,
            longitude,
            city: geocodeData.address?.city || geocodeData.address?.town || geocodeData.address?.village || 'Unknown',
            country: geocodeData.address?.country || 'Unknown'
          });
        } catch (error) {
          // Fallback without city name
          resolve({
            latitude,
            longitude,
            city: 'Unknown',
            country: 'Unknown'
          });
        }
      },
      (error) => {
        console.warn('Geolocation error:', error);
        // Default to Delhi coordinates
        resolve({
          latitude: 28.6139,
          longitude: 77.2090,
          city: 'Delhi',
          country: 'India'
        });
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  });
};

export { weatherCodeToCondition };
export type { WeatherData, GeolocationData };