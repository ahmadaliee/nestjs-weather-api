export interface AqiCategory {
  label: string;
  level: 'good' | 'fair' | 'moderate' | 'poor' | 'very-poor' | 'hazardous';
}

export interface AirQualityData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  time: string;
  europeanAqi: number | null;
  europeanCategory: AqiCategory | null;
  usAqi: number | null;
  usCategory: AqiCategory | null;
  pollutants: {
    pm2_5: number | null;
    pm10: number | null;
    carbonMonoxide: number | null;
    nitrogenDioxide: number | null;
    ozone: number | null;
  };
  units: {
    pm2_5: string;
    pm10: string;
    carbonMonoxide: string;
    nitrogenDioxide: string;
    ozone: string;
  };
}

export interface OpenMeteoAirQualityResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current?: {
    time: string;
    european_aqi?: number | null;
    us_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
    carbon_monoxide?: number | null;
    nitrogen_dioxide?: number | null;
    ozone?: number | null;
  };
  current_units?: {
    pm2_5?: string;
    pm10?: string;
    carbon_monoxide?: string;
    nitrogen_dioxide?: string;
    ozone?: string;
  };
}
