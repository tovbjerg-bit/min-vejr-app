import React from 'react';
import { CurrentWeather as CurrentWeatherType } from '../types';
import WeatherIcon from './WeatherIcon';
import { Wind, Droplets, Sun, Thermometer } from 'lucide-react';

interface Props {
  data: CurrentWeatherType;
  location: string;
}

const CurrentWeather: React.FC<Props> = ({ data, location }) => {
  const isNight = new Date().getHours() > 20 || new Date().getHours() < 6;

  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <h1 className="text-3xl font-bold tracking-wide mb-1 drop-shadow-md">{location}</h1>
      <div className="text-sm font-light opacity-80 mb-6 uppercase tracking-widest">Lige Nu</div>

      <div className="flex flex-col items-center mb-8">
         <WeatherIcon condition={data.condition} className="w-24 h-24 mb-4 drop-shadow-2xl" isNight={isNight} />
         <div className="text-8xl font-thin tracking-tighter ml-4">
            {Math.round(data.temp)}°
         </div>
         <div className="text-xl font-medium mt-2 capitalize text-cyan-100">
            {data.condition}
         </div>
         <div className="text-sm opacity-70 mt-1">
            Føles som {Math.round(data.feelsLike)}°
         </div>
      </div>

      <div className="grid grid-cols-3 gap-4 w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 shadow-lg">
        <div className="flex flex-col items-center justify-center p-2">
            <Wind className="w-5 h-5 mb-1 text-teal-300" />
            <span className="text-xs opacity-60">Vind</span>
            <span className="font-semibold text-sm">{data.windSpeed}</span>
        </div>
        <div className="flex flex-col items-center justify-center p-2 border-l border-r border-white/10">
            <Droplets className="w-5 h-5 mb-1 text-blue-300" />
            <span className="text-xs opacity-60">Nedbør</span>
            <span className="font-semibold text-sm">{data.precipChance}</span>
        </div>
        <div className="flex flex-col items-center justify-center p-2">
            <Sun className="w-5 h-5 mb-1 text-yellow-300" />
            <span className="text-xs opacity-60">UV Index</span>
            <span className="font-semibold text-sm">{data.uvIndex}</span>
        </div>
      </div>
    </div>
  );
};

export default CurrentWeather;