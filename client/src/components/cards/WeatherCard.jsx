import React from 'react';
import { Wind, Droplets, CloudRain, Sparkles } from 'lucide-react';
import WeatherIcon from '../common/WeatherIcon';

export default function WeatherCard({ weather }) {
  if (!weather) return null;

  return (
    <div className="rounded-[24px] bg-pine text-sand p-6 sm:p-8 shadow-elevated border border-pine-soft relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-terracotta/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-sand/65">
              Live Conditions • Open-Meteo
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-sand leading-tight">
              {weather.city}
              {weather.country ? (
                <span className="text-lg font-sans font-normal text-sand/65 ml-2">{weather.country}</span>
              ) : null}
            </h3>
            <p className="text-sm text-sand/80 font-medium">{weather.condition}</p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-sand/10 border border-sand/15 backdrop-blur-md flex items-center justify-center shrink-0">
            <WeatherIcon type={weather.icon} className="w-8 h-8 text-terracotta" />
          </div>
        </div>

        {/* Hero Temp */}
        <div className="flex items-baseline gap-3">
          <span className="font-sans text-6xl font-bold tracking-tight text-sand">
            {weather.temp}°
          </span>
          <span className="text-sm text-sand/65">Celsius</span>
        </div>

        {/* Metric Pills */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-sand/15">
          <div className="bg-sand/10 backdrop-blur-md border border-sand/10 rounded-2xl p-3.5 text-center space-y-1">
            <Droplets className="w-4 h-4 text-sage mx-auto" />
            <span className="text-[11px] text-sand/65 block">Humidity</span>
            <span className="text-sm font-bold text-sand">{weather.humidity}%</span>
          </div>

          <div className="bg-sand/10 backdrop-blur-md border border-sand/10 rounded-2xl p-3.5 text-center space-y-1">
            <Wind className="w-4 h-4 text-sage mx-auto" />
            <span className="text-[11px] text-sand/65 block">Wind</span>
            <span className="text-sm font-bold text-sand">{weather.wind_speed} km/h</span>
          </div>

          <div className="bg-sand/10 backdrop-blur-md border border-sand/10 rounded-2xl p-3.5 text-center space-y-1">
            <CloudRain className="w-4 h-4 text-sage mx-auto" />
            <span className="text-[11px] text-sand/65 block">Rain</span>
            <span className="text-sm font-bold text-sand">{weather.precipitation_today ?? 0} mm</span>
          </div>
        </div>

        {/* Contextual Advice */}
        {weather.recommendation && (
          <div className="p-4 rounded-2xl bg-sand/10 border border-sand/15 flex items-start gap-3 text-sm text-sand/90 leading-relaxed">
            <Sparkles className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
            <span>{weather.recommendation}</span>
          </div>
        )}
      </div>
    </div>
  );
}
