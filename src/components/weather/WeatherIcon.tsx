import React from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { wmoCondition } from '../../services/weatherProviders';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  className = 'h-6 w-6',
}) => {
  const { group } = wmoCondition(code, 'en');
  switch (group) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-400`} />
      ) : (
        <Moon className={`${className} text-sky-200`} />
      );
    case 'partly':
      return <CloudSun className={`${className} text-amber-300`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-300`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-300`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-[#7de6f0]`} />;
    case 'rain':
      return <CloudRain className={`${className} text-[#19C7D8]`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-amber-300`} />;
  }
};
