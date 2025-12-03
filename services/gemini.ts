import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchWeatherData = async (lat: number, lon: number): Promise<WeatherData> => {
  // Optimization: Extremely concise prompt to minimize generation latency.
  // Enforced Danish language and 4 daily slots.
  const prompt = `
    Context: Weather for ${lat}, ${lon}.
    Task: Return JSON data. Language: Danish (Dansk). Use Search for accuracy.
    
    Format:
    {
      "locationName": "City, Country",
      "current": { "temp": 0, "condition": "Short Text (Dansk)", "windSpeed": "5 m/s", "uvIndex": 0, "humidity": "80%", "precipChance": "10%", "feelsLike": 0 },
      "hourly24": [
        // Next 24 hours.
        { "time": "HH:MM", "temp": 0, "condition": "Text (Dansk)", "windSpeed": "5 m/s", "windDirection": "NV", "precipChance": "10%", "uvIndex": 0 }
      ],
      "daily7": [
        // Next 7 days.
        {
          "day": "DayName (Dansk)", "date": "YYYY-MM-DD", "minTemp": 0, "maxTemp": 0, "condition": "Text (Dansk)",
          "hourly": [
             // 4 times/day: Morning, Noon, Evening, Night.
            { "time": "HH:MM", "temp": 0, "condition": "Text (Dansk)", "windSpeed": "...", "windDirection": "...", "precipChance": "...", "uvIndex": 0 }
          ]
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    let jsonStr = "";
    
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    } else {
       const start = text.indexOf('{');
       const end = text.lastIndexOf('}');
       if (start !== -1 && end !== -1) {
         jsonStr = text.substring(start, end + 1);
       }
    }

    if (!jsonStr) {
       console.error("No JSON found in response:", text);
       throw new Error("Kunne ikke hente vejrdata (Ugyldigt format).");
    }

    let data: WeatherData;
    try {
        data = JSON.parse(jsonStr) as WeatherData;
    } catch (e) {
        console.error("JSON parse error:", e, jsonStr);
        throw new Error("Kunne ikke behandle vejrdata.");
    }
    
    // Helper to ensure string
    const ensureString = (val: any, suffix = ""): string => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return val + suffix;
        if (typeof val === 'object' && val !== null) {
             return (val.value || val.amount || '') + (val.unit ? ' ' + val.unit : suffix);
        }
        return "";
    };

    // Helper to ensure number
    const ensureNumber = (val: any): number => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
            const parsed = parseFloat(val);
            return isNaN(parsed) ? 0 : parsed;
        }
        if (typeof val === 'object' && val !== null) {
             const num = val.value ?? val.v ?? val.amount ?? val.temp ?? 0;
             const parsed = parseFloat(num);
             return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
    };

    // Sanitize current weather
    if (data.current) {
        data.current.windSpeed = ensureString(data.current.windSpeed);
        data.current.precipChance = ensureString(data.current.precipChance, "%");
        data.current.humidity = ensureString(data.current.humidity, "%");
        data.current.condition = ensureString(data.current.condition);
        
        data.current.temp = ensureNumber(data.current.temp);
        data.current.uvIndex = ensureNumber(data.current.uvIndex);
        data.current.feelsLike = ensureNumber(data.current.feelsLike);
    } else {
        data.current = {
            temp: 0, condition: "Ukendt", windSpeed: "", uvIndex: 0, humidity: "", precipChance: "", feelsLike: 0
        };
    }

    // Sanitize hourly
    if (Array.isArray(data.hourly24)) {
        data.hourly24 = data.hourly24.map(h => ({
            ...h,
            windSpeed: ensureString(h.windSpeed),
            windDirection: ensureString(h.windDirection),
            precipChance: ensureString(h.precipChance, "%"),
            condition: ensureString(h.condition),
            time: ensureString(h.time),
            temp: ensureNumber(h.temp),
            uvIndex: ensureNumber(h.uvIndex)
        }));
    } else {
        data.hourly24 = [];
    }

    // Sanitize daily
    if (Array.isArray(data.daily7)) {
        data.daily7 = data.daily7.map(d => ({
            ...d,
            day: ensureString(d.day),
            condition: ensureString(d.condition),
            minTemp: ensureNumber(d.minTemp),
            maxTemp: ensureNumber(d.maxTemp),
            hourly: Array.isArray(d.hourly) ? d.hourly.map(h => ({
                ...h,
                windSpeed: ensureString(h.windSpeed),
                windDirection: ensureString(h.windDirection),
                precipChance: ensureString(h.precipChance, "%"),
                condition: ensureString(h.condition),
                time: ensureString(h.time),
                temp: ensureNumber(h.temp),
                uvIndex: ensureNumber(h.uvIndex)
            })) : []
        }));
    } else {
        data.daily7 = [];
    }

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks) {
        data.groundingUrls = groundingChunks
            .map((chunk: any) => chunk.web?.uri)
            .filter((uri: any) => typeof uri === 'string');
    }

    return data;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Kunne ikke hente vejrdata.");
  }
};