import React, { useState } from 'react';
import { DailyData } from '../types';
import WeatherIcon from './WeatherIcon';
import HourlyForecast from './HourlyForecast';
import { ChevronDown, ChevronUp, Droplets } from 'lucide-react';

interface Props {
  data: DailyData[];
}

const DailyForecast: React.FC<Props> = ({ data }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleDay = (index: number) => {
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-1 mb-20">
      <h3 className="text-lg font-semibold px-3 mb-3 text-cyan-50 flex items-center">
         <span className="w-1 h-5 bg-purple-400 rounded-full mr-2"></span>
         7-Dages Udsigt
      </h3>
      <div className="space-y-3">
        {data.map((day, index) => (
          <div 
            key={index} 
            className={`
                bg-white/5 backdrop-blur-md rounded-xl border border-white/5 overflow-hidden transition-all duration-300 ease-in-out
                ${expandedIndex === index ? 'bg-white/10 border-cyan-500/30 shadow-lg ring-1 ring-cyan-500/20' : 'hover:bg-white/10'}
            `}
          >
            <div 
                onClick={() => toggleDay(index)}
                className="flex items-center justify-between p-4 cursor-pointer"
            >
              <div className="w-24 font-medium text-lg text-left">{day.day}</div>
              
              <div className="flex flex-1 items-center justify-center space-x-2">
                 <div className="flex flex-col items-center w-8">
                     <WeatherIcon condition={day.condition} className="w-8 h-8" />
                 </div>
                 <div className="flex flex-col text-xs text-gray-400 w-24 text-center">
                    <span className="truncate max-w-full">{day.condition}</span>
                 </div>
              </div>

              <div className="flex items-center space-x-4 w-32 justify-end">
                <div className="flex items-center space-x-2">
                    <span className="text-gray-400 text-sm">{Math.round(day.minTemp)}°</span>
                    <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden relative">
                         <div 
                            className="absolute h-full bg-gradient-to-r from-teal-400 to-orange-400 rounded-full"
                            style={{ 
                                left: '10%', 
                                right: '10%' // Mock visual range bar
                            }} 
                         ></div>
                    </div>
                    <span className="text-white font-bold text-sm">{Math.round(day.maxTemp)}°</span>
                </div>
                {expandedIndex === index ? <ChevronUp className="w-4 h-4 text-cyan-400" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
              </div>
            </div>

            {/* Expanded Content */}
            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                {expandedIndex === index && day.hourly && day.hourly.length > 0 && (
                    <div className="border-t border-white/10 bg-black/20 pb-2">
                        <HourlyForecast data={day.hourly} title={`Time for time - ${day.day}`} showChart={false} />
                    </div>
                )}
                 {expandedIndex === index && (!day.hourly || day.hourly.length === 0) && (
                    <div className="p-4 text-center text-gray-400 text-sm border-t border-white/10">
                        Ingen time-data tilgængelig.
                    </div>
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DailyForecast;