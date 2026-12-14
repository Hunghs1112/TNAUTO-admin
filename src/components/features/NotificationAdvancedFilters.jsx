import { useState, useMemo, useEffect } from 'react';
import { Filter, Search, X, ChevronDown, Loader2 } from 'lucide-react';
import { buttonStyles } from '../../styles/colors';
import { 
  useNotificationFilterData, 
  extractVehicleKeywordsFromCustomers,
  extractServiceTypesFromCustomers 
} from '../../hooks/useNotificationFilterData';

console.log('[NotificationAdvancedFilters] Functions imported:', {
  useNotificationFilterData: typeof useNotificationFilterData,
  extractVehicleKeywordsFromCustomers: typeof extractVehicleKeywordsFromCustomers,
  extractServiceTypesFromCustomers: typeof extractServiceTypesFromCustomers
});

/**
 * Bộ lọc nâng cao cho gửi thông báo tới nhiều người
 * Hỗ trợ lọc theo: Loại xe, Dịch vụ, Tên xe, Tìm kiếm
 */
export default function NotificationAdvancedFilters({
  recipients = [],
  onFilterChange,
  isLoading = false,
  recipientType = 'customer',
}) {
  const [filters, setFilters] = useState({
    vehicleKeyword: '',
    serviceType: '',
    vehicleName: '',
    search: '',
  });

  const [expandedFilters, setExpandedFilters] = useState(false);

  // ===== NEW: Load enriched data với vehicles & services CHỈ KHI expand =====
  const { enrichedCustomers, loading: loadingEnriched } = useNotificationFilterData(
    recipients,
    expandedFilters // Lazy load: chỉ tải khi expand
  );

  // Extract filter options từ enriched data (hoặc fallback recipients nếu chưa load)
  const vehicleKeywords = useMemo(() => {
    // Debug: log data
    const dataToUse = enrichedCustomers.length > 0 ? enrichedCustomers : recipients;
    console.log('[NotificationAdvancedFilters] vehicleKeywords calculation:', {
      enrichedLength: enrichedCustomers.length,
      recipientsLength: recipients.length,
      dataToUse: dataToUse.length,
      firstCustomer: dataToUse[0],
      hasVehicles: dataToUse.some(c => Array.isArray(c.vehicles) && c.vehicles.length > 0)
    });
    
    const keywords = extractVehicleKeywordsFromCustomers(dataToUse);
    console.log('[NotificationAdvancedFilters] Extracted keywords:', keywords);
    return keywords;
  }, [enrichedCustomers, recipients]);

  const serviceTypes = useMemo(() => {
    const dataToUse = enrichedCustomers.length > 0 ? enrichedCustomers : recipients;
    console.log('[NotificationAdvancedFilters] serviceTypes calculation:', {
      enrichedLength: enrichedCustomers.length,
      recipientsLength: recipients.length,
      dataToUse: dataToUse.length,
      hasServiceTypes: dataToUse.some(c => Array.isArray(c.service_types) && c.service_types.length > 0)
    });
    
    const types = extractServiceTypesFromCustomers(dataToUse);
    console.log('[NotificationAdvancedFilters] Extracted service types:', types);
    return types;
  }, [enrichedCustomers, recipients]);

  // Áp dụng bộ lọc vào danh sách recipients
  const filteredRecipients = useMemo(() => {
    return enrichedCustomers.filter((recipient) => {
      // Lọc theo tìm kiếm (tên, phone, email)
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchName = (recipient.name || '').toLowerCase().includes(searchLower);
        const matchPhone = (recipient.phone || '').toLowerCase().includes(searchLower);
        const matchEmail = (recipient.email || '').toLowerCase().includes(searchLower);
        if (!matchName && !matchPhone && !matchEmail) return false;
      }

      // Lọc theo keyword xe (tìm trong tên, biển số, model, brand)
      if (filters.vehicleKeyword) {
        const keyword = filters.vehicleKeyword.toLowerCase();
        let hasMatchingVehicle = false;

        if (Array.isArray(recipient.vehicles)) {
          hasMatchingVehicle = recipient.vehicles.some((v) => {
            const name = (v.name || '').toLowerCase();
            const plate = (v.license_plate || '').toLowerCase();
            const model = (v.model || '').toLowerCase();
            const brand = (v.brand || '').toLowerCase();

            return (
              name.includes(keyword) ||
              plate.includes(keyword) ||
              model.includes(keyword) ||
              brand.includes(keyword)
            );
          });
        }

        if (!hasMatchingVehicle) return false;
      }

      // Lọc theo tên/biển số xe (tìm kiếm text chính xác)
      if (filters.vehicleName) {
        const searchVehicle = filters.vehicleName.toLowerCase();
        const hasVehicle =
          (recipient.vehicle_name || '').toLowerCase().includes(searchVehicle) ||
          (recipient.license_plate || '').toLowerCase().includes(searchVehicle) ||
          (recipient.vehicles || []).some(
            (v) =>
              (v.license_plate || '').toLowerCase().includes(searchVehicle) ||
              (v.name || '').toLowerCase().includes(searchVehicle)
          );
        if (!hasVehicle) return false;
      }

      // Lọc theo dịch vụ đã sử dụng
      if (filters.serviceType) {
        const hasService =
          (recipient.service_types || []).some((s) => s === filters.serviceType) ||
          (recipient.last_service_type || '') === filters.serviceType;
        if (!hasService) return false;
      }

      return true;
    });
  }, [enrichedCustomers, filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters, filteredRecipients);
  };

  const handleClearFilters = () => {
    const emptyFilters = {
      vehicleKeyword: '',
      serviceType: '',
      vehicleName: '',
      search: '',
    };
    setFilters(emptyFilters);
    onFilterChange?.(emptyFilters, enrichedCustomers);
  };

  const isAnyFilterActive = Object.values(filters).some((v) => v !== '');
  const filterCount = Object.values(filters).filter((v) => v !== '').length;

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-[#eecd7e]" />
          <h3 className="font-semibold text-slate-200">
            Bộ lọc nâng cao
            {filterCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center h-6 w-6 rounded-full bg-[#c37b1e] text-white text-xs font-bold">
                {filterCount}
              </span>
            )}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setExpandedFilters(!expandedFilters)}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#eecd7e] hover:text-[#f8ecd6] transition-colors"
        >
          {expandedFilters ? 'Ẩn' : 'Mở rộng'}
          <ChevronDown
            size={16}
            className={`transition-transform ${expandedFilters ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Filters (Collapsible) */}
      {expandedFilters && (
        <div className="space-y-3 mb-4 pb-4 border-b border-slate-700/50">
          {/* Loading indicator */}
          {loadingEnriched && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin text-[#eecd7e]" />
              Đang tải dữ liệu xe và dịch vụ...
            </div>
          )}

          {/* Tìm kiếm theo tên/phone/email */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              <Search size={14} className="inline mr-1" />
              Tìm kiếm khách hàng
            </label>
            <input
              type="text"
              placeholder="Nhập tên, số điện thoại hoặc email..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-[#1e406b] focus:border-transparent disabled:opacity-50 transition-colors"
            />
          </div>

          {/* Grid 2 columns cho bộ lọc */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Keyword xe */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Keyword xe (tên, biển số, hãng)
              </label>
              <select
                value={filters.vehicleKeyword}
                onChange={(e) => handleFilterChange('vehicleKeyword', e.target.value)}
                disabled={isLoading || loadingEnriched || vehicleKeywords.length === 0}
                className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-800 text-slate-100 focus:ring-2 focus:ring-[#1e406b] focus:border-transparent disabled:opacity-50 transition-colors"
              >
                <option value="">Tất cả xe {loadingEnriched ? '(đang tải...)' : ''}</option>
                {vehicleKeywords.map((keyword) => (
                  <option key={keyword} value={keyword}>
                    {keyword}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">
                💡 Nhóm theo từ khóa: tên xe, biển số, hãng sản xuất
              </p>
            </div>

            {/* Dịch vụ đã sử dụng */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Dịch vụ đã sử dụng
              </label>
              <select
                value={filters.serviceType}
                onChange={(e) => handleFilterChange('serviceType', e.target.value)}
                disabled={isLoading || loadingEnriched || serviceTypes.length === 0}
                className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-800 text-slate-100 focus:ring-2 focus:ring-[#1e406b] focus:border-transparent disabled:opacity-50 transition-colors"
              >
                <option value="">Tất cả dịch vụ {loadingEnriched ? '(đang tải...)' : ''}</option>
                {serviceTypes.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tên/Biển số xe */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Tên hoặc biển số xe
            </label>
            <input
              type="text"
              placeholder="Ví dụ: 29A-1234 hoặc Xe chủ"
              value={filters.vehicleName}
              onChange={(e) => handleFilterChange('vehicleName', e.target.value)}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-slate-600 rounded-lg bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-[#1e406b] focus:border-transparent disabled:opacity-50 transition-colors"
            />
          </div>

          {/* Nút hành động */}
          <div className="flex gap-2 pt-2">
            {isAnyFilterActive && (
              <button
                type="button"
                onClick={handleClearFilters}
                disabled={isLoading}
                className={`inline-flex items-center gap-1 ${buttonStyles.secondary}`}
              >
                <X size={14} />
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="flex items-center justify-between rounded-lg border border-slate-700/70 bg-slate-950/40 px-3 py-2">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">
              Khách sẽ nhận thông báo
            </p>
            <p className="text-lg font-bold text-slate-100">
              {filteredRecipients.length}
              <span className="ml-1 text-sm text-slate-400 font-normal">
                / {recipients.length} khách
              </span>
            </p>
          </div>
        </div>
        {isAnyFilterActive && (
          <div className="text-right">
            <p className="text-xs text-[#eecd7e] font-semibold">
              {filterCount} bộ lọc đang hoạt động
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {recipients.length - filteredRecipients.length} khách bị lọc ra
            </p>
          </div>
        )}
      </div>

      {/* Warning nếu không có khách nào */}
      {filteredRecipients.length === 0 && recipients.length > 0 && (
        <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
          ⚠️ Không có khách hàng nào phù hợp với bộ lọc. Vui lòng điều chỉnh lại.
        </div>
      )}
    </div>
  );
}
