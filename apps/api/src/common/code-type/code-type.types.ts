import type {
  ErrorType,
  LocalizedMessage,
  SuccessType,
  SupportedLocale,
} from '@devpulse/shared-types';

export type { ErrorType, LocalizedMessage, SuccessType, SupportedLocale };

export interface CommonErrorTypes {
  VALIDATION_ERROR: ErrorType;
  UNAUTHORIZED: ErrorType;
  FORBIDDEN: ErrorType;
  NOT_FOUND: ErrorType;
  CONFLICT: ErrorType;
  TOO_MANY_REQUESTS: ErrorType;
  INTERNAL_SERVER_ERROR: ErrorType;
}

export interface AuthErrorTypes {
  AUTH_EMAIL_ALREADY_EXISTS: ErrorType;
  AUTH_LOGIN_FAILED: ErrorType;
  AUTH_INCORRECT: ErrorType;
  AUTH_MISSING_TOKEN: ErrorType;
  AUTH_TOKEN_ERROR: ErrorType;
  AUTH_REFRESH_TOKEN_MISSING: ErrorType;
  AUTH_REFRESH_TOKEN_EXPIRED: ErrorType;
  AUTH_USER_INACTIVE: ErrorType;
  AUTH_USER_NOT_FOUND: ErrorType;
  AUTH_GITHUB_NOT_CONFIGURED: ErrorType;
  AUTH_GITHUB_INVALID_STATE: ErrorType;
  AUTH_GITHUB_EXCHANGE_FAILED: ErrorType;
  AUTH_GITHUB_EMAIL_REQUIRED: ErrorType;
  AUTH_CURRENT_PASSWORD_INCORRECT: ErrorType;
  AUTH_RESET_TOKEN_INVALID: ErrorType;
}

export interface WorkspaceErrorTypes {
  WORKSPACE_ID_REQUIRED: ErrorType;
  WORKSPACE_NOT_FOUND: ErrorType;
  WORKSPACE_ACCESS_DENIED: ErrorType;
  WORKSPACE_NO_PERMISSION: ErrorType;
  WORKSPACE_SLUG_TAKEN: ErrorType;
  WORKSPACE_MEMBER_USER_NOT_FOUND: ErrorType;
  WORKSPACE_MEMBER_ALREADY_EXISTS: ErrorType;
  WORKSPACE_MEMBER_NOT_FOUND: ErrorType;
  WORKSPACE_CANNOT_MODIFY_OWNER: ErrorType;
  WORKSPACE_ONLY_OWNER_MANAGES_ADMIN: ErrorType;
  WORKSPACE_INVITE_NOT_FOUND: ErrorType;
  WORKSPACE_INVITE_INVALID: ErrorType;
}

export interface AuthSuccessTypes {
  AUTH_REGISTER_SUCCESS: SuccessType;
  AUTH_LOGIN_SUCCESS: SuccessType;
  AUTH_REFRESH_SUCCESS: SuccessType;
  AUTH_LOGOUT_SUCCESS: SuccessType;
  AUTH_PROFILE_UPDATED: SuccessType;
  AUTH_PASSWORD_UPDATED: SuccessType;
  AUTH_FORGOT_PASSWORD_SENT: SuccessType;
  AUTH_PASSWORD_RESET_SUCCESS: SuccessType;
}

export interface WorkspaceSuccessTypes {
  WORKSPACE_CREATED: SuccessType;
  WORKSPACE_UPDATED: SuccessType;
  WORKSPACE_MEMBER_ADDED: SuccessType;
  WORKSPACE_MEMBER_ROLE_UPDATED: SuccessType;
  WORKSPACE_MEMBER_REMOVED: SuccessType;
  WORKSPACE_INVITE_CREATED: SuccessType;
  WORKSPACE_INVITE_REVOKED: SuccessType;
  WORKSPACE_INVITE_ACCEPTED: SuccessType;
}

export interface ProjectErrorTypes {
  PROJECT_NOT_FOUND: ErrorType;
  PROJECT_SLUG_TAKEN: ErrorType;
  ENVIRONMENT_NOT_FOUND: ErrorType;
  ENVIRONMENT_SLUG_TAKEN: ErrorType;
}

export interface ApiKeyErrorTypes {
  API_KEY_NOT_FOUND: ErrorType;
  API_KEY_MISSING: ErrorType;
  API_KEY_INVALID: ErrorType;
  API_KEY_REVOKED: ErrorType;
  API_KEY_EXPIRED: ErrorType;
  API_KEY_ALREADY_REVOKED: ErrorType;
}

export interface ProjectSuccessTypes {
  PROJECT_CREATED: SuccessType;
  PROJECT_UPDATED: SuccessType;
  PROJECT_DELETED: SuccessType;
  ENVIRONMENT_CREATED: SuccessType;
}

export interface ApiKeySuccessTypes {
  API_KEY_CREATED: SuccessType;
  API_KEY_REVOKED: SuccessType;
}

export interface MonitorErrorTypes {
  MONITOR_NOT_FOUND: ErrorType;
  MONITOR_ENVIRONMENT_NOT_FOUND: ErrorType;
}

export interface MonitorSuccessTypes {
  MONITOR_CREATED: SuccessType;
  MONITOR_UPDATED: SuccessType;
  MONITOR_DELETED: SuccessType;
  MONITOR_PAUSED: SuccessType;
  MONITOR_RESUMED: SuccessType;
}

export interface IncidentErrorTypes {
  INCIDENT_NOT_FOUND: ErrorType;
  INCIDENT_ALREADY_RESOLVED: ErrorType;
}

export interface IncidentSuccessTypes {
  INCIDENT_ACKNOWLEDGED: SuccessType;
  INCIDENT_RESOLVED: SuccessType;
}

export interface AlertErrorTypes {
  CHANNEL_NOT_FOUND: ErrorType;
  ALERT_RULE_NOT_FOUND: ErrorType;
  CHANNEL_TEST_FAILED: ErrorType;
}

export interface AlertSuccessTypes {
  CHANNEL_CREATED: SuccessType;
  CHANNEL_DELETED: SuccessType;
  CHANNEL_TEST_SENT: SuccessType;
  ALERT_RULE_CREATED: SuccessType;
  ALERT_RULE_UPDATED: SuccessType;
  ALERT_RULE_DELETED: SuccessType;
  ALERT_RULE_PAUSED: SuccessType;
  ALERT_RULE_RESUMED: SuccessType;
}

export interface TelemetryErrorTypes {
  ERROR_GROUP_NOT_FOUND: ErrorType;
}

export interface TelemetrySuccessTypes {
  TELEMETRY_ACCEPTED: SuccessType;
  ERROR_GROUP_STATUS_UPDATED: SuccessType;
}
