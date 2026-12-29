import type { IncidentSuccessTypes } from '../code-type.types';

export const incidentSuccessTypes = function (_id?: string): IncidentSuccessTypes {
  return {
    INCIDENT_ACKNOWLEDGED: {
      successCode: 'INCIDENT_ACKNOWLEDGED',
      message: {
        vi: 'Đã xác nhận đang xử lý Incident',
        en: 'Incident acknowledged successfully',
      },
    },
    INCIDENT_RESOLVED: {
      successCode: 'INCIDENT_RESOLVED',
      message: {
        vi: 'Đã đánh dấu Incident hoàn tất xử lý',
        en: 'Incident resolved successfully',
      },
    },
  };
};
