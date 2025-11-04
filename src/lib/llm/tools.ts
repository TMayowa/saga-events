export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}

export const TOOLS: Tool[] = [
  {
    name: 'get_free_windows',
    description: 'Get user\'s free time windows from their calendar within a date range',
    parameters: {
      type: 'object',
      properties: {
        from: {
          type: 'string',
          description: 'Start date/time in ISO 8601 format (e.g., 2025-11-15T18:00:00Z)'
        },
        to: {
          type: 'string',
          description: 'End date/time in ISO 8601 format (e.g., 2025-11-17T23:00:00Z)'
        }
      },
      required: ['from', 'to']
    }
  },
  {
    name: 'list_events',
    description: 'Search for events in the Saga index matching filters',
    parameters: {
      type: 'object',
      properties: {
        from: {
          type: 'string',
          description: 'Start date/time in ISO 8601 format'
        },
        to: {
          type: 'string',
          description: 'End date/time in ISO 8601 format'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Filter by tags (e.g., ["music", "indoor", "free"])'
        },
        max: {
          type: 'number',
          description: 'Maximum number of events to return (default: 10)',
          default: 10
        }
      },
      required: ['from', 'to']
    }
  },
  {
    name: 'get_weather',
    description: 'Get weather forecast for a location and time range',
    parameters: {
      type: 'object',
      properties: {
        lat: {
          type: 'number',
          description: 'Latitude of the location'
        },
        lng: {
          type: 'number',
          description: 'Longitude of the location'
        },
        from: {
          type: 'string',
          description: 'Start date/time in ISO 8601 format'
        },
        to: {
          type: 'string',
          description: 'End date/time in ISO 8601 format'
        }
      },
      required: ['lat', 'lng', 'from', 'to']
    }
  },
  {
    name: 'save_event',
    description: 'Mark user\'s interest level for an event (interested or going). This adds it to My Events.',
    parameters: {
      type: 'object',
      properties: {
        eventId: {
          type: 'string',
          description: 'The ID of the event'
        },
        status: {
          type: 'string',
          enum: ['interested', 'going'],
          description: 'User\'s interest level: "interested" or "going"',
          default: 'interested'
        }
      },
      required: ['eventId', 'status']
    }
  },
  {
    name: 'bookmark_event',
    description: 'Bookmark an event to the user\'s Saved Events list for later reference.',
    parameters: {
      type: 'object',
      properties: {
        eventId: {
          type: 'string',
          description: 'The ID of the event to bookmark'
        }
      },
      required: ['eventId']
    }
  },
  {
    name: 'create_hold',
    description: 'Create a calendar hold/placeholder for an event. Only use if user has granted calendar write permission. Also automatically saves the event to My Events.',
    parameters: {
      type: 'object',
      properties: {
        eventId: {
          type: 'string',
          description: 'The ID of the event to create hold for'
        },
        start: {
          type: 'string',
          description: 'Event start date/time in ISO 8601 format'
        },
        end: {
          type: 'string',
          description: 'Event end date/time in ISO 8601 format'
        },
        title: {
          type: 'string',
          description: 'Title of the calendar hold'
        },
        notes: {
          type: 'string',
          description: 'Optional notes or description for the hold'
        }
      },
      required: ['eventId', 'start', 'end', 'title']
    }
  }
];

export type ToolCall = {
  id: string;
  name: string;
  parameters: Record<string, any>;
};

export type ToolResult = {
  id: string;
  result: any;
  error?: string;
};
