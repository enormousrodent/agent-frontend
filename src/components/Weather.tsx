"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CloudIcon, SunIcon, CloudRainIcon, CloudSnowIcon } from "lucide-react";

type WeatherData = {
  cityName?: string;
  current?: {
    temperature_2m: number;
    time: string;
  };
  daily?: {
    sunrise: string[];
    sunset: string[];
  };
  hourly?: {
    temperature_2m: number[];
    time: string[];
  };
  error?: string;
};

type WeatherProps = {
  weatherAtLocation: WeatherData;
};

const getWeatherIcon = (temp: number) => {
  if (temp >= 25) {
    return <SunIcon className="size-8 text-yellow-500" />;
  } else if (temp >= 15) {
    return <CloudIcon className="size-8 text-gray-400" />;
  } else if (temp >= 5) {
    return <CloudRainIcon className="size-8 text-blue-400" />;
  } else {
    return <CloudSnowIcon className="size-8 text-blue-300" />;
  }
};

export function Weather({ weatherAtLocation }: WeatherProps) {
  if (weatherAtLocation.error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-500 dark:bg-red-950/50">
        {weatherAtLocation.error}
      </div>
    );
  }

  const currentTemp = weatherAtLocation.current?.temperature_2m;
  const cityName = weatherAtLocation.cityName || "Unknown Location";
  const sunrise = weatherAtLocation.daily?.sunrise?.[0];
  const sunset = weatherAtLocation.daily?.sunset?.[0];

  if (currentTemp === undefined) {
    return (
      <div className="rounded-lg border p-4 text-muted-foreground">
        Weather data unavailable
      </div>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {getWeatherIcon(currentTemp)}
        </div>
        <div className="flex-1 space-y-2">
          <div>
            <h3 className="font-semibold text-lg">{cityName}</h3>
            <p className="text-muted-foreground text-sm">
              {new Date(weatherAtLocation.current?.time || Date.now()).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">{Math.round(currentTemp)}°C</span>
          </div>
          {(sunrise || sunset) && (
            <div className="flex gap-4 text-muted-foreground text-sm">
              {sunrise && (
                <div>
                  <span className="font-medium">Sunrise:</span>{" "}
                  {new Date(sunrise).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
              {sunset && (
                <div>
                  <span className="font-medium">Sunset:</span>{" "}
                  {new Date(sunset).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

