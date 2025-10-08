/**
 * Feature flags and configuration
 * Centralized place for feature toggles and limits
 */

export const FLAGS = {
  // UI Features
  ui: {
    showMap: true,
    showSocialShare: true,
    showComments: false, // Not implemented yet
    showRatings: false, // Not implemented yet
  },

  // Feature toggles
  features: {
    eventModeration: true, // Require admin approval for events
    userSuspension: true, // Allow admin to suspend users
    organizerMemberships: true, // Team management for organizers
    auditLogs: true, // Track admin actions
    rateLimit: true, // Enable rate limiting (requires Redis)
  },

  // Upload configuration
  uploads: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    s3Enabled: false, // Set to true when S3 is configured
    cloudinaryEnabled: true, // Using Cloudinary by default
  },

  // Limits
  limits: {
    maxEventsPerOrganizer: 1000,
    maxMembersPerOrganizer: 50,
    bulkApproveLimit: 50,
    auditLogRetentionDays: 90,
  },

  // Admin features
  admin: {
    bulkOperations: true,
    advancedFilters: true,
    exportData: false, // Not implemented yet
  },
} as const;

export type FeatureFlags = typeof FLAGS;
