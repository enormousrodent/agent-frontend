import type { TravelState } from '../types';

interface StateDisplayProps {
  state: TravelState;
}

export function StateDisplay({ state }: StateDisplayProps) {
  const hasData = Object.keys(state).length > 0 && 
    (state.golfers || state.region || state.rounds || state.hotelNeeded);

  if (!hasData) {
    return (
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Trip Details
        </h2>
        <p className="text-sm text-gray-500">
          No details collected yet. Start chatting to build your trip plan!
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Trip Details
      </h2>
      
      <div className="space-y-4">
        {/* Golfers */}
        {(state.golfers || state.nonGolfers) && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Golfers</h3>
            <div className="text-sm text-gray-600">
              {state.golfers ? `${state.golfers} golfers` : ''}
              {state.golfers && state.nonGolfers ? ', ' : ''}
              {state.nonGolfers ? `${state.nonGolfers} non-golfers` : ''}
            </div>
          </div>
        )}

        {/* Rounds */}
        {state.rounds && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Rounds</h3>
            <div className="text-sm text-gray-600">{state.rounds} rounds</div>
          </div>
        )}

        {/* Destination */}
        {(state.region || state.country) && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Destination
            </h3>
            <div className="text-sm text-gray-600">
              {state.region || state.country}
              {state.region && state.country && `, ${state.country}`}
            </div>
          </div>
        )}

        {/* Accommodation */}
        {state.hotelNeeded !== undefined && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Accommodation
            </h3>
            <div className="text-sm text-gray-600">
              {state.hotelNeeded ? 'Hotel needed' : 'Golf only'}
            </div>
          </div>
        )}

        {/* Travel Dates */}
        {state.travelDates?.start && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Travel Dates
            </h3>
            <div className="text-sm text-gray-600">
              {new Date(state.travelDates.start).toLocaleDateString()}
              {state.travelDates.end &&
                ` - ${new Date(state.travelDates.end).toLocaleDateString()}`}
            </div>
          </div>
        )}

        {/* Budget */}
        {state.budget && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Budget</h3>
            <div className="text-sm text-gray-600">${state.budget.toLocaleString()}</div>
          </div>
        )}

        {/* Golf Courses */}
        {state.golfCourses && state.golfCourses.length > 0 && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Golf Courses ({state.golfCourses.length})
            </h3>
            <div className="space-y-1">
              {state.golfCourses.map((course, idx) => (
                <div key={idx} className="text-sm text-gray-600">
                  • {course.name} ({course.difficulty})
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hotels */}
        {state.hotel && state.hotel.length > 0 && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Hotels ({state.hotel.length})
            </h3>
            <div className="space-y-1">
              {state.hotel.map((hotel, idx) => (
                <div key={idx} className="text-sm text-gray-600">
                  • {hotel.name} ({'★'.repeat(hotel.rating)})
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transfers */}
        {state.transfers && state.transfers.length > 0 && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Transfers</h3>
            <div className="space-y-1">
              {state.transfers.map((transfer, idx) => (
                <div key={idx} className="text-sm text-gray-600">
                  • {transfer.from} → {transfer.to} ({transfer.type})
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Excursions */}
        {state.excursions && state.excursions.length > 0 && (
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Excursions ({state.excursions.length})
            </h3>
            <div className="space-y-1">
              {state.excursions.map((excursion, idx) => (
                <div key={idx} className="text-sm text-gray-600">
                  • {excursion.name} ({excursion.type})
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Missing Fields */}
        {state.missingFields && state.missingFields.length > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <h3 className="text-sm font-medium text-yellow-800 mb-2">
              Still Need
            </h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              {state.missingFields.map((field, idx) => (
                <li key={idx}>• {field}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

