import React from 'react';

interface Props {
  lat: number;
  lon: number;
}

const WeatherMap: React.FC<Props> = ({ lat, lon }) => {
  // Windy.com embed URL construction
  const src = `https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&width=650&height=450&zoom=8&level=surface&overlay=rain&product=ecmwf&menu=&message=&marker=&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=m%2Fs&metricTemp=%C2%B0C&radarRange=-1`;

  return (
    <div className="w-full max-w-3xl mx-auto px-1 mt-6 mb-12">
      <h3 className="text-lg font-semibold px-3 mb-3 text-cyan-50 flex items-center">
         <span className="w-1 h-5 bg-green-400 rounded-full mr-2"></span>
         Vejrradar & Kort
      </h3>
      <div className="relative w-full h-[400px] bg-white/5 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden shadow-lg">
        <iframe 
          title="Vejr Radar"
          width="100%" 
          height="100%" 
          src={src}
          frameBorder="0"
          className="w-full h-full"
        ></iframe>
        {/* Overlay to intercept touches if needed, or simple attribution */}
        <div className="absolute bottom-0 right-0 bg-black/50 text-[10px] px-2 py-1 rounded-tl-lg pointer-events-none">
            Powered by Windy.com
        </div>
      </div>
    </div>
  );
};

export default WeatherMap;