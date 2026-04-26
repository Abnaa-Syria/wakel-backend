// Status badge mappings for UI display
export const USER_STATUS_MAP = {
  ACTIVE: { label: 'نشط', labelEn: 'Active', color: 'green' },
  INACTIVE: { label: 'غير نشط', labelEn: 'Inactive', color: 'gray' },
  SUSPENDED: { label: 'موقوف', labelEn: 'Suspended', color: 'red' },
  BANNED: { label: 'محظور', labelEn: 'Banned', color: 'red' },
  PENDING_VERIFICATION: { label: 'بانتظار التحقق', labelEn: 'Pending', color: 'yellow' },
};

export const ONBOARDING_STATUS_MAP = {
  DRAFT: { label: 'مسودة', labelEn: 'Draft', color: 'gray' },
  INCOMPLETE: { label: 'غير مكتمل', labelEn: 'Incomplete', color: 'yellow' },
  SUBMITTED: { label: 'مقدّم', labelEn: 'Submitted', color: 'blue' },
  UNDER_REVIEW: { label: 'قيد المراجعة', labelEn: 'Under Review', color: 'yellow' },
  APPROVED: { label: 'معتمد', labelEn: 'Approved', color: 'green' },
  REJECTED: { label: 'مرفوض', labelEn: 'Rejected', color: 'red' },
};

export const VERIFICATION_STATUS_MAP = {
  UNVERIFIED: { label: 'غير موثق', labelEn: 'Unverified', color: 'gray' },
  PENDING: { label: 'قيد التوثيق', labelEn: 'Pending', color: 'yellow' },
  VERIFIED: { label: 'موثق', labelEn: 'Verified', color: 'green' },
  REJECTED: { label: 'مرفوض', labelEn: 'Rejected', color: 'red' },
};

export const REQUEST_STATUS_MAP = {
  DRAFT: { label: 'مسودة', labelEn: 'Draft', color: 'gray' },
  PUBLISHED: { label: 'منشور', labelEn: 'Published', color: 'blue' },
  OPEN: { label: 'مفتوح', labelEn: 'Open', color: 'green' },
  UNDER_REVIEW: { label: 'قيد المراجعة', labelEn: 'Under Review', color: 'yellow' },
  ASSIGNED: { label: 'مسند', labelEn: 'Assigned', color: 'blue' },
  IN_PROGRESS: { label: 'قيد التنفيذ', labelEn: 'In Progress', color: 'yellow' },
  COMPLETED: { label: 'مكتمل', labelEn: 'Completed', color: 'green' },
  CANCELLED: { label: 'ملغي', labelEn: 'Cancelled', color: 'red' },
  REJECTED: { label: 'مرفوض', labelEn: 'Rejected', color: 'red' },
  EXPIRED: { label: 'منتهي', labelEn: 'Expired', color: 'gray' },
};

export const APPLICATION_STATUS_MAP = {
  SUBMITTED: { label: 'مقدّم', labelEn: 'Submitted', color: 'blue' },
  SHORTLISTED: { label: 'في القائمة المختصرة', labelEn: 'Shortlisted', color: 'yellow' },
  ACCEPTED: { label: 'مقبول', labelEn: 'Accepted', color: 'green' },
  REJECTED: { label: 'مرفوض', labelEn: 'Rejected', color: 'red' },
  WITHDRAWN: { label: 'مسحوب', labelEn: 'Withdrawn', color: 'gray' },
};

export const REVIEW_STATUS_MAP = {
  PENDING: { label: 'بانتظار المراجعة', labelEn: 'Pending', color: 'yellow' },
  APPROVED: { label: 'معتمد', labelEn: 'Approved', color: 'green' },
  REJECTED: { label: 'مرفوض', labelEn: 'Rejected', color: 'red' },
  HIDDEN: { label: 'مخفي', labelEn: 'Hidden', color: 'gray' },
};

export const SUBSCRIPTION_STATUS_MAP = {
  ACTIVE: { label: 'نشط', labelEn: 'Active', color: 'green' },
  EXPIRED: { label: 'منتهي', labelEn: 'Expired', color: 'red' },
  CANCELLED: { label: 'ملغي', labelEn: 'Cancelled', color: 'red' },
  PENDING: { label: 'قيد الانتظار', labelEn: 'Pending', color: 'yellow' },
  GRACE_PERIOD: { label: 'فترة سماح', labelEn: 'Grace Period', color: 'yellow' },
};

export const PAYMENT_STATUS_MAP = {
  PENDING: { label: 'قيد الانتظار', labelEn: 'Pending', color: 'yellow' },
  COMPLETED: { label: 'مكتمل', labelEn: 'Completed', color: 'green' },
  FAILED: { label: 'فشل', labelEn: 'Failed', color: 'red' },
  REFUNDED: { label: 'مسترجع', labelEn: 'Refunded', color: 'blue' },
};

export const REQUEST_TYPE_MAP = {
  CONSULTATION: { label: 'استشارة', labelEn: 'Consultation' },
  ATTENDANCE: { label: 'حضور', labelEn: 'Attendance' },
  DEPUTIZATION: { label: 'توكيل', labelEn: 'Deputization' },
};

export const PLAN_CYCLE_MAP = {
  MONTHLY: { label: 'شهري', labelEn: 'Monthly' },
  YEARLY: { label: 'سنوي', labelEn: 'Yearly' },
};

export const ROLE_MAP = {
  SUPER_ADMIN: { label: 'مدير عام', labelEn: 'Super Admin' },
  ADMIN: { label: 'مدير', labelEn: 'Admin' },
  MODERATOR: { label: 'مشرف', labelEn: 'Moderator' },
  SUPPORT_AGENT: { label: 'دعم فني', labelEn: 'Support Agent' },
  LAWYER: { label: 'محامي', labelEn: 'Lawyer' },
  CLIENT: { label: 'عميل', labelEn: 'Client' },
};

