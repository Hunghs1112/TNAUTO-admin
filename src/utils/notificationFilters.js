/**
 * Utility functions cho filtering và processing notifications
 * - Lọc khách hàng theo tiêu chí (loại xe, dịch vụ, tên xe, tìm kiếm)
 * - Normalize dữ liệu recipient
 */

/**
 * Normalize text để tìm kiếm (không dấu, case-insensitive)
 */
export function normalizeSearchText(text) {
  if (!text) return '';
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Kiểm tra xem text có match với search term hay không
 */
export function matchesSearchTerm(text, searchTerm) {
  if (!searchTerm) return true;
  const normalized = normalizeSearchText(text);
  const normalizedSearch = normalizeSearchText(searchTerm);
  return normalized.includes(normalizedSearch);
}

/**
 * Lọc danh sách recipients dựa vào các filter
 * @param {Array} recipients - Danh sách khách hàng/nhân viên
 * @param {Object} filters - Object chứa các bộ lọc:
 *   - search: string (tìm kiếm theo tên/phone/email)
 *   - vehicleType: string (loại xe)
 *   - vehicleName: string (tên/biển số xe)
 *   - serviceType: string (tên dịch vụ đã sử dụng)
 * @returns {Array} Danh sách recipients đã lọc
 */
export function filterRecipients(recipients = [], filters = {}) {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    return [];
  }

  return recipients.filter((recipient) => {
    // Lọc theo tìm kiếm (tên, phone, email)
    if (filters.search && filters.search.trim()) {
      const searchLower = normalizeSearchText(filters.search);
      const matchName = matchesSearchTerm(recipient.name || '', filters.search);
      const matchPhone = matchesSearchTerm(recipient.phone || '', filters.search);
      const matchEmail = matchesSearchTerm(recipient.email || '', filters.search);

      if (!matchName && !matchPhone && !matchEmail) {
        return false;
      }
    }

    // Lọc theo loại xe
    if (filters.vehicleType && filters.vehicleType.trim()) {
      let hasVehicleType = false;

      // Kiểm tra vehicle_type trực tiếp
      if (recipient.vehicle_type === filters.vehicleType) {
        hasVehicleType = true;
      }

      // Kiểm tra trong mảng vehicles
      if (!hasVehicleType && Array.isArray(recipient.vehicles)) {
        hasVehicleType = recipient.vehicles.some(
          (v) => v.vehicle_type === filters.vehicleType
        );
      }

      if (!hasVehicleType) {
        return false;
      }
    }

    // Lọc theo tên/biển số xe
    if (filters.vehicleName && filters.vehicleName.trim()) {
      const searchVehicle = normalizeSearchText(filters.vehicleName);
      let hasVehicle = false;

      // Kiểm tra license_plate và name trực tiếp
      if (
        matchesSearchTerm(recipient.license_plate || '', filters.vehicleName) ||
        matchesSearchTerm(recipient.vehicle_name || '', filters.vehicleName) ||
        matchesSearchTerm(recipient.name || '', filters.vehicleName)
      ) {
        hasVehicle = true;
      }

      // Kiểm tra trong mảng vehicles
      if (!hasVehicle && Array.isArray(recipient.vehicles)) {
        hasVehicle = recipient.vehicles.some(
          (v) =>
            matchesSearchTerm(v.license_plate || '', filters.vehicleName) ||
            matchesSearchTerm(v.name || '', filters.vehicleName)
        );
      }

      if (!hasVehicle) {
        return false;
      }
    }

    // Lọc theo dịch vụ đã sử dụng
    if (filters.serviceType && filters.serviceType.trim()) {
      let hasService = false;

      // Kiểm tra last_service_type
      if (recipient.last_service_type === filters.serviceType) {
        hasService = true;
      }

      // Kiểm tra trong mảng services
      if (!hasService && Array.isArray(recipient.services)) {
        hasService = recipient.services.some((s) => s.name === filters.serviceType);
      }

      // Kiểm tra trong service orders (nếu có)
      if (!hasService && Array.isArray(recipient.service_orders)) {
        hasService = recipient.service_orders.some((so) => {
          const serviceName = so.service?.name || so.service_name;
          return serviceName === filters.serviceType;
        });
      }

      if (!hasService) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Extract unique vehicle types từ danh sách recipients
 */
export function extractVehicleTypes(recipients = []) {
  const types = new Set();

  recipients.forEach((recipient) => {
    if (recipient.vehicle_type) {
      types.add(recipient.vehicle_type);
    }

    if (Array.isArray(recipient.vehicles)) {
      recipient.vehicles.forEach((vehicle) => {
        if (vehicle.vehicle_type) {
          types.add(vehicle.vehicle_type);
        }
      });
    }
  });

  return Array.from(types).sort();
}

/**
 * Extract unique service types từ danh sách recipients
 */
export function extractServiceTypes(recipients = []) {
  const services = new Set();

  recipients.forEach((recipient) => {
    if (recipient.last_service_type) {
      services.add(recipient.last_service_type);
    }

    if (Array.isArray(recipient.services)) {
      recipient.services.forEach((service) => {
        if (service.name) {
          services.add(service.name);
        }
      });
    }

    if (Array.isArray(recipient.service_orders)) {
      recipient.service_orders.forEach((order) => {
        const serviceName = order.service?.name || order.service_name;
        if (serviceName) {
          services.add(serviceName);
        }
      });
    }
  });

  return Array.from(services).sort();
}

/**
 * Nhóm recipients theo loại (customer, employee, etc.)
 */
export function groupRecipientsByType(recipients = []) {
  return recipients.reduce((acc, recipient) => {
    const type = recipient.recipient_type || 'customer';
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(recipient);
    return acc;
  }, {});
}

/**
 * Convert recipients list thành format cho send API
 * @param {Array} recipients - Danh sách recipients (mỗi item có id, recipient_type)
 * @returns {Array} Format: [{recipient_id: number, recipient_type: string}, ...]
 */
export function formatRecipientsForAPI(recipients = []) {
  return recipients.map((recipient) => ({
    recipient_id: Number(recipient.id) || Number(recipient.recipient_id),
    recipient_type: recipient.recipient_type || 'customer',
  }));
}

/**
 * Build summary string của active filters
 */
export function buildFilterSummary(filters = {}) {
  const activeLters = Object.entries(filters)
    .filter(([_, value]) => value && value.trim && value.trim() !== '')
    .map(([key, value]) => {
      const labels = {
        search: `Tìm: "${value}"`,
        vehicleType: `Loại xe: ${value}`,
        vehicleName: `Tên xe: "${value}"`,
        serviceType: `Dịch vụ: ${value}`,
      };
      return labels[key] || value;
    });

  return activeFilters.join(' • ');
}

/**
 * Kiểm tra xem có bộ lọc nào hoạt động không
 */
export function hasActiveFilters(filters = {}) {
  return Object.values(filters).some(
    (value) => value && (!value.trim || value.trim() !== '')
  );
}
