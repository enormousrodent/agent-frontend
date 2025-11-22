// Types matching backend
export type TravelState = {
  golfers?: number;
  nonGolfers?: number;
  region?: string;
  country?: string;
  rounds?: number;
  golfOnly?: boolean;
  hotelNeeded?: boolean;
  travelDates?: {
    start?: string;
    end?: string;
  };
  budget?: number;
  hotel?: {
    name: string;
    rating: number;
    location: string;
  }[];
  golfCourses?: {
    name: string;
    difficulty: string;
  }[];
  excursions?: {
    name: string;
    type: string;
  }[];
  transfers?: {
    from: string;
    to: string;
    type: string;
  }[];
  missingFields?: string[];
};

export type TokenUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

