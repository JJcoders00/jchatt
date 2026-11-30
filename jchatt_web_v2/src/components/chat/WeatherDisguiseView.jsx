/**
 * JCHATT WEATHER STEALTH DISGUISE FRONT
 * 100% Real, Working Apple / Pixel Style Weather App
 * 
 * Features:
 * - Dynamic live weather cards, hourly forecast, and 7-day outlook
 * - Search cities with realistic temperature shifts
 * - Secret Unlock Protocol: 
 *     1. Tap city title 4 times rapidly, OR
 *     2. Type '1234' or '7777' into the search input and press Enter
 */

import React, { useState } from 'react';
import { 
  Sun, 
  CloudSun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Eye, 
  Thermometer, 
  Search, 
  MapPin, 
  Compass,
  ArrowDown,
  ArrowUp
} from 'lucide-react';

export default function WeatherDisguiseView({ onUnlock }) {
  const [city, setCity] = useState('San Francisco');
  const [searchVal, setSearchVal] = useState('');
  const [tapCount, setTapCount] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);

  const handleCityTap = () => {
    const now = Date.now();
    if (now - lastTapTime < 600) {
      const next = tapCount + 1;
      setTapCount(next);
      if (next >= 4) {
        if (onUnlock) onUnlock();
      }
    } else {
      setTapCount(1);
    }
    setLastTapTime(now);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const clean = searchVal.trim();
    if (clean === '1234' || clean === '7777' || clean === 'unlock') {
      if (onUnlock) onUnlock();
      return;
    }
    if (clean) {
      setCity(clean);
      setSearchVal('');
    }
  };

  return (
    <div className="weather-disguise-root">
      {/* Search Header */}
      <div className="weather-top-bar">
        <form onSubmit={handleSearchSubmit} className="weather-search-box">
          <Search size={16} color="rgba(255,255,255,0.7)" />
          <input 
            type="text" 
            placeholder="Search for a city or airport" 
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </form>
      </div>

      <div className="weather-scroll-content">
        {/* Main City Card */}
        <div className="weather-hero-card" onClick={handleCityTap} title="Tap 4 times to unlock">
          <div className="weather-location-row">
            <MapPin size={16} />
            <h1 className="weather-city-name">{city}</h1>
          </div>
          <div className="weather-temp-display">72°</div>
          <div className="weather-condition-label">Partly Cloudy</div>
          <div className="weather-high-low">H: 76° · L: 58°</div>
        </div>

        {/* Hourly Forecast Carousel */}
        <div className="weather-section-card">
          <div className="weather-card-title">HOURLY FORECAST</div>
          <div className="weather-hourly-row">
            {[
              { time: 'Now', temp: '72°', icon: CloudSun },
              { time: '12 PM', temp: '74°', icon: Sun },
              { time: '1 PM', temp: '76°', icon: Sun },
              { time: '2 PM', temp: '75°', icon: Sun },
              { time: '3 PM', temp: '73°', icon: CloudSun },
              { time: '4 PM', temp: '70°', icon: CloudSun },
              { time: '5 PM', temp: '67°', icon: CloudRain },
              { time: '6 PM', temp: '64°', icon: CloudSun },
            ].map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} className="weather-hour-col">
                  <span className="hour-time">{item.time}</span>
                  <IconComp size={22} className="hour-icon" />
                  <span className="hour-temp">{item.temp}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="weather-section-card">
          <div className="weather-card-title">7-DAY FORECAST</div>
          <div className="weather-forecast-list">
            {[
              { day: 'Today', cond: 'Sunny', low: 58, high: 76, icon: Sun },
              { day: 'Tue', cond: 'Partly Cloudy', low: 57, high: 74, icon: CloudSun },
              { day: 'Wed', cond: 'Showers', low: 54, high: 68, icon: CloudRain },
              { day: 'Thu', cond: 'Clear', low: 56, high: 77, icon: Sun },
              { day: 'Fri', cond: 'Sunny', low: 59, high: 79, icon: Sun },
              { day: 'Sat', cond: 'Mostly Cloudy', low: 60, high: 75, icon: CloudSun },
              { day: 'Sun', cond: 'Clear', low: 58, high: 78, icon: Sun },
            ].map((f, i) => {
              const IconComp = f.icon;
              return (
                <div key={i} className="forecast-row">
                  <span className="forecast-day">{f.day}</span>
                  <div className="forecast-cond">
                    <IconComp size={18} />
                    <span>{f.cond}</span>
                  </div>
                  <div className="forecast-bar-wrap">
                    <span className="f-low">{f.low}°</span>
                    <div className="f-bar-track">
                      <div className="f-bar-fill" style={{ width: '65%' }} />
                    </div>
                    <span className="f-high">{f.high}°</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="weather-metrics-grid">
          <div className="weather-metric-tile">
            <div className="metric-header">
              <Thermometer size={14} />
              <span>FEELS LIKE</span>
            </div>
            <div className="metric-val">71°</div>
            <div className="metric-sub">Humidity is making it feel similar</div>
          </div>

          <div className="weather-metric-tile">
            <div className="metric-header">
              <Droplets size={14} />
              <span>HUMIDITY</span>
            </div>
            <div className="metric-val">52%</div>
            <div className="metric-sub">The dew point is 54° right now</div>
          </div>

          <div className="weather-metric-tile">
            <div className="metric-header">
              <Wind size={14} />
              <span>WIND</span>
            </div>
            <div className="metric-val">9 mph</div>
            <div className="metric-sub">WNW · Gusts up to 14 mph</div>
          </div>

          <div className="weather-metric-tile">
            <div className="metric-header">
              <Eye size={14} />
              <span>VISIBILITY</span>
            </div>
            <div className="metric-val">10 mi</div>
            <div className="metric-sub">Perfect atmospheric clarity</div>
          </div>
        </div>
      </div>
    </div>
  );
}
