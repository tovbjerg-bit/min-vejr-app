import React, { useEffect, useState, useCallback } from 'react';
import { WeatherData, LoadingState } from './types';
import { fetchWeatherData } from './services/gemini';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import WeatherMap from './components/WeatherMap';
import { Loader2, AlertTriangle, RefreshCw, Clock, MapPin } from 'lucide-react';

const CACHE_KEY = 'weather_app_cache_aarhus'; // Changed key to be specific
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Aarhus Coordinates
const AARHUS_COORDS = {
    lat: 56.1629,
    lon: 10.2039
};

interface CacheData {
  data: WeatherData;
  timestamp: number;
  lat: number;
  lon: number;
}

const App: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>("");

  const saveToCache = (data: WeatherData, lat: number, lon: number) => {
    const cache: CacheData = {
      data,
      timestamp: Date.now(),
      lat,
      lon
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  };

  const loadFromCache = (lat: number, lon: number): boolean => {
    try {
      const cachedStr = localStorage.getItem(CACHE_KEY);
      if (!cachedStr) return false;

      const cache: CacheData = JSON.parse(cachedStr);
      const now = Date.now();

      // Check if cache is valid (< 30 mins)
      if (now - cache.timestamp < CACHE_DURATION) {
             setWeather(cache.data);
             setLastUpdated(new Date(cache.timestamp));
             setStatus(LoadingState.SUCCESS);
             return true;
      }
    } catch (e) {
      console.error("Cache parsing error", e);
    }
    return false;
  };

  const getWeather = useCallback(async (lat: number, lon: number, forceRefresh = false) => {
    // Try cache first if not forcing refresh
    if (!forceRefresh) {
        if (loadFromCache(lat, lon)) {
            return;
        }
    }

    setStatus(LoadingState.LOADING);
    setErrorMsg(null);
    try {
      const data = await fetchWeatherData(lat, lon);
      setWeather(data);
      setLastUpdated(new Date());
      setStatus(LoadingState.SUCCESS);
      saveToCache(data, lat, lon);
    } catch (err: any) {
      setStatus(LoadingState.ERROR);
      
      let message = "Der skete en uventet fejl.";
      if (err instanceof Error) {
          message = err.message;
      } else if (typeof err === 'string') {
          message = err;
      } else {
        try {
            message = JSON.stringify(err);
        } catch {}
      }
      
      if (message === '[object Object]' || message.includes('[object Object]')) {
          message = "Der opstod en fejl ved hentning af data.";
      }
      
      setErrorMsg(message);
    }
  }, []);

  const handleLocation = useCallback(async (forceRefresh = false) => {
    // Hardcoded logic for Aarhus
    setStatus(LoadingState.LOADING);
    setLocationStatus("Henter vejrdata for Aarhus...");
    getWeather(AARHUS_COORDS.lat, AARHUS_COORDS.lon, forceRefresh);
  }, [getWeather]);

  const handleRefresh = () => {
    handleLocation(true);
  };

  // Initial load
  useEffect(() => {
    handleLocation(false);
  }, [handleLocation]);

  const renderContent = () => {
    switch (status) {
      case LoadingState.LOADING:
        return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse px-4 text-center">
            <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
            <p className="text-cyan-100 font-medium text-lg">{locationStatus || "Arbejder..."}</p>
          </div>
        );
      case LoadingState.ERROR:
        return (
          <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
             <div className="bg-orange-500/20 p-4 rounded-full mb-4">
               <AlertTriangle className="w-10 h-10 text-orange-400" />
            </div>
            <h2 className="text-xl font-bold mb-2">Ups, noget gik galt</h2>
            <p className="text-gray-300 mb-6 max-w-md break-words">{errorMsg || "Kunne ikke forbinde til vejrtjenesten."}</p>
            <button 
              onClick={() => handleLocation(true)}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-semibold transition-colors"
            >
              Prøv Igen
            </button>
          </div>
        );
      case LoadingState.SUCCESS:
        if (!weather) return null;
        return (
          <div className="animate-fade-in pb-10 relative">
            
            <CurrentWeather data={weather.current} location={weather.locationName} />
            
            <HourlyForecast data={weather.hourly24} />
            
            <DailyForecast data={weather.daily7} />

            <WeatherMap lat={AARHUS_COORDS.lat} lon={AARHUS_COORDS.lon} />

            {/* Grounding Source Info */}
            {weather.groundingUrls && weather.groundingUrls.length > 0 && (
                <div className="max-w-3xl mx-auto px-6 mt-2 mb-10">
                    <p className="text-xs text-gray-500 mb-2">Kilder:</p>
                    <div className="flex flex-wrap gap-2">
                        {weather.groundingUrls.slice(0, 3).map((url, i) => (
                            <a 
                                key={i} 
                                href={url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[10px] text-cyan-400/60 hover:text-cyan-400 truncate max-w-[200px] border border-cyan-900/30 rounded px-2 py-1"
                            >
                                {new URL(url).hostname}
                            </a>
                        ))}
                    </div>
                </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white font-sans overflow-x-hidden relative">
      {/* Top Bar / Controls */}
      <div className="absolute top-0 right-0 p-4 z-50 flex items-center space-x-3">
        {lastUpdated && status === LoadingState.SUCCESS && (
            <div className="flex items-center bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] text-gray-300 border border-white/5">
                <Clock className="w-3 h-3 mr-1.5 opacity-70" />
                {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
        )}
        
        <button 
            onClick={handleRefresh}
            disabled={status === LoadingState.LOADING}
            className="p-2 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 text-white transition-all shadow-lg active:scale-95 disabled:opacity-50"
            aria-label="Opdater vejr"
        >
            <RefreshCw className={`w-5 h-5 ${status === LoadingState.LOADING ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      {/* Static Location Indicator */}
      {status === LoadingState.SUCCESS && (
        <div className="absolute top-0 left-0 p-4 z-40 opacity-50 flex items-center gap-1">
           <MapPin className="w-4 h-4 text-white" />
           <span className="text-xs text-white/80">Aarhus</span>
        </div>
      )}

      {/* Header-like safe area spacing for mobile */}
      <div className="h-4 w-full"></div>
      
      {renderContent()}
    </div>
  );
};

export default App;