import React from 'react';
import { HourlyData } from '../types';
import WeatherIcon from './WeatherIcon';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

interface Props {
  data: HourlyData[];
  title?: string;
  showChart?: boolean;
}

const HourlyForecast: React.FC<Props> = ({ data, title = "24-Timers Udsigt", showChart = true }) => {
  // Prepare data for chart (simple temp trend)
  const chartData = data.map(d => ({
    time: d.time,
    temp: d.temp
  }));

  const minTemp = Math.min(...data.map(d => d.temp)) - 2;
  const maxTemp = Math.max(...data.map(d => d.temp)) + 2;

  return (
    <div className="w-full max-w-3xl mx-auto my-6">
      <h3 className="text-lg font-semibold px-4 mb-3 text-cyan-50 flex items-center">
        <span className="w-1 h-5 bg-cyan-400 rounded-full mr-2"></span>
        {title}
      </h3>
      
      <div className="relative bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden pb-4">
        {showChart && (
            <div className="h-24 w-full opacity-30 absolute top-10 left-0 pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                    </defs>
                    <YAxis domain={[minTemp, maxTemp]} hide />
                    <Area type="monotone" dataKey="temp" stroke="#22d3ee" fillOpacity={1} fill="url(#colorTemp)" />
                </AreaChart>
                </ResponsiveContainer>
            </div>
        )}

        <div className="flex overflow-x-auto no-scrollbar px-4 pt-6 pb-2 space-x-6 relative z-10">
            {data.map((hour, index) => (
            <div key={index} className="flex flex-col items-center min-w-[65px] space-y-2">
                <span className="text-xs font-medium text-gray-300">{hour.time}</span>
                <WeatherIcon condition={hour.condition} className="w-8 h-8 drop-shadow-lg" />
                <span className="text-lg font-bold">{Math.round(hour.temp)}°</span>
                
                <div className="flex flex-col items-center mt-2 w-full space-y-1">
                    {/* Wind Group */}
                    <div className="flex flex-col items-center leading-none">
                        <span className="text-[10px] text-teal-200/90 whitespace-nowrap">{hour.windSpeed}</span>
                        <span className="text-[9px] text-teal-200/60 font-bold uppercase tracking-wider">{hour.windDirection}</span>
                    </div>

                    {/* Precip */}
                    <span className="text-[10px] text-blue-200/90 font-medium">{hour.precipChance}</span>

                    {/* UV */}
                    {hour.uvIndex !== undefined && (
                         <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded ${hour.uvIndex > 2 ? 'bg-yellow-500/20 text-yellow-200' : 'text-gray-400'}`}>
                            UV {hour.uvIndex}
                         </span>
                    )}
                </div>
            </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default HourlyForecast;