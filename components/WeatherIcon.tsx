import React from 'react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  CloudSnow, 
  Wind, 
  CloudFog, 
  Moon,
  CloudSun
} from 'lucide-react';

interface WeatherIconProps {
  condition: string;
  className?: string;
  isNight?: boolean;
}

const WeatherIcon: React.FC<WeatherIconProps> = ({ condition, className = "w-6 h-6", isNight = false }) => {
  const lowerCondition = condition.toLowerCase();

  if (lowerCondition.includes("regn") || lowerCondition.includes("byger")) {
    return <CloudRain className={`${className} text-blue-400`} />;
  }
  if (lowerCondition.includes("sne") || lowerCondition.includes("slud")) {
    return <CloudSnow className={`${className} text-white`} />;
  }
  if (lowerCondition.includes("torden") || lowerCondition.includes("lyn")) {
    return <CloudLightning className={`${className} text-yellow-400`} />;
  }
  if (lowerCondition.includes("tåge") || lowerCondition.includes("dis")) {
    return <CloudFog className={`${className} text-gray-400`} />;
  }
  if (lowerCondition.includes("overskyet")) {
    return <Cloud className={`${className} text-gray-300`} />;
  }
  if (lowerCondition.includes("skyet") || lowerCondition.includes("delvis")) {
    return isNight ? <Cloud className={`${className} text-gray-400`} /> : <CloudSun className={`${className} text-yellow-200`} />;
  }
  if (lowerCondition.includes("vind") || lowerCondition.includes("blæst")) {
    return <Wind className={`${className} text-teal-300`} />;
  }
  
  // Default clear/sunny
  return isNight ? <Moon className={`${className} text-blue-200`} /> : <Sun className={`${className} text-yellow-400`} />;
};

export default WeatherIcon;