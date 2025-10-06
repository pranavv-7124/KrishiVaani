import { useQuery } from '@tanstack/react-query';
import { getWeatherData, getUserLocation, WeatherData, GeolocationData } from '@/services/weatherService';

export const useLocation = () => {
  return useQuery<GeolocationData, Error>({
    queryKey: ['location'],
    queryFn: getUserLocation,
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useWeather = (latitude?: number, longitude?: number) => {
  return useQuery<WeatherData, Error>({
    queryKey: ['weather', latitude, longitude],
    queryFn: () => {
      if (!latitude || !longitude) {
        throw new Error('Location coordinates are required');
      }
      return getWeatherData(latitude, longitude);
    },
    enabled: !!latitude && !!longitude,
    staleTime: 1000 * 60 * 10, // 10 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
    refetchInterval: 1000 * 60 * 15, // Refetch every 15 minutes
  });
};

export const useLocationAndWeather = () => {
  const { data: location, isLoading: isLocationLoading, error: locationError } = useLocation();
  const { data: weather, isLoading: isWeatherLoading, error: weatherError } = useWeather(
    location?.latitude,
    location?.longitude
  );

  return {
    location,
    weather,
    isLoading: isLocationLoading || isWeatherLoading,
    error: locationError || weatherError,
  };
};