import type { IncidentErrorTypes } from '../code-type.types';

export const incidentErrorTypes = function (_id?: string): IncidentErrorTypes {
  return {
    INCIDENT_NOT_FOUND: {
      errorCode: 'INCIDENT_NOT_FOUND',
      message: {
        vi: 'Không tìm thấy Incident trong Workspace này',
        en: 'Incident not found in this workspace',
      },
    },
    INCIDENT_ALREADY_RESOLVED: {
      errorCode: 'INCIDENT_ALREADY_RESOLVED',
      message: {
        vi: 'Incident này đã được đánh dấu xử lý xong trước đó',
        en: 'This incident has already been resolved',
      },
    },
  };
};
