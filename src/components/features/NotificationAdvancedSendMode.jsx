import { useState, useMemo, useCallback, useEffect } from 'react';
import { AlertCircle, Users, Filter, Loader2 } from 'lucide-react';
import NotificationAdvancedFilters from './NotificationAdvancedFilters';
import NotificationRecipientPreview from './NotificationRecipientPreview';
import { getBatchFilterData } from '../../services/notificationFilterAPI';

/**
 * Mode Gửi Nâng Cao - Gộp "Chọn nhiều" + "Gửi nhanh"
 * Tự load vehicles + service_types từ API batch
 */
export default function NotificationAdvancedSendMode({
  recipients = [],
  isLoading = false,
  onRecipientsSelected,
  recipientType = 'customer',
}) {
  const [filters, setFilters] = useState({
    vehicleKeyword: '',
    serviceType: '',
    vehicleName: '',
    search: '',
  });

  const [selectedIds, setSelectedIds] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState('all');
  const [showPreview, setShowPreview] = useState(false);
  
  // Enriched data with vehicles + service_types
  const [enrichedRecipients, setEnrichedRecipients] = useState([]);
  const [loadingEnriched, setLoadingEnriched] = useState(false);

  // Load enriched data on mount
  useEffect(() => {
    if (!recipients || recipients.length === 0) {
      setEnrichedRecipients([]);
      return;
    }

    const loadData = async () => {
      setLoadingEnriched(true);
      try {
        const customerIds = recipients.map(r => r.id);
        
        console.log('[AdvancedSendMode] Loading enriched data for', customerIds.length, 'customers');
        
        // Batch fetch vehicles + service types
        const result = await getBatchFilterData(customerIds, 100);
        
        if (result.success && Array.isArray(result.data)) {
          console.log('[AdvancedSendMode] Enriched data loaded:', {
            count: result.data.length,
            withVehicles: result.data.filter(r => r.vehicles?.length > 0).length,
            withServices: result.data.filter(r => r.service_types?.length > 0).length,
            sample: result.data[0]
          });
          setEnrichedRecipients(result.data);
        } else {
          console.warn('[AdvancedSendMode] API returned no success, fallback to recipients');
          setEnrichedRecipients(recipients);
        }
      } catch (err) {
        console.error('[AdvancedSendMode] Failed to load enriched data:', err);
        setEnrichedRecipients(recipients);
      } finally {
        setLoadingEnriched(false);
      }
    };

    // Debounce
    const timer = setTimeout(loadData, 500);
    return () => clearTimeout(timer);
  }, [recipients]);

  // Apply filters - use enrichedRecipients!
  const filteredByFilter = useMemo(() => {
    const dataToFilter = enrichedRecipients.length > 0 ? enrichedRecipients : recipients;
    
    if (!filters.search && !filters.vehicleKeyword && !filters.serviceType && !filters.vehicleName) {
      return dataToFilter;
    }

    return dataToFilter.filter(recipient => {
      // Search: tên, phone, email
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchName = (recipient.name || '').toLowerCase().includes(searchLower);
        const matchPhone = (recipient.phone || '').toLowerCase().includes(searchLower);
        const matchEmail = (recipient.email || '').toLowerCase().includes(searchLower);
        if (!matchName && !matchPhone && !matchEmail) return false;
      }

      // Vehicle keyword
      if (filters.vehicleKeyword) {
        const keyword = filters.vehicleKeyword.toLowerCase();
        const hasVehicle = (recipient.vehicles || []).some(v => {
          const name = (v.name || '').toLowerCase();
          const plate = (v.license_plate || '').toLowerCase();
          const model = (v.model || '').toLowerCase();
          const brand = (v.brand || '').toLowerCase();
          return name.includes(keyword) || plate.includes(keyword) || model.includes(keyword) || brand.includes(keyword);
        });
        if (!hasVehicle) return false;
      }

      // Service type
      if (filters.serviceType) {
        const hasService = (recipient.service_types || []).includes(filters.serviceType);
        if (!hasService) return false;
      }

      // Vehicle name
      if (filters.vehicleName) {
        const searchVehicle = filters.vehicleName.toLowerCase();
        const hasVehicle = (recipient.vehicles || []).some(v =>
          (v.license_plate || '').toLowerCase().includes(searchVehicle) ||
          (v.name || '').toLowerCase().includes(searchVehicle)
        );
        if (!hasVehicle) return false;
      }

      return true;
    });
  }, [enrichedRecipients, recipients, filters]);

  // Final recipients based on selection mode
  const finalRecipients = useMemo(() => {
    switch (selectionMode) {
      case 'selected':
        return filteredByFilter.filter(r => selectedIds.has(r.id));
      case 'filtered':
        return filteredByFilter;
      case 'all':
      default:
        return recipients;
    }
  }, [recipients, filteredByFilter, selectedIds, selectionMode]);

  // Notify parent
  useEffect(() => {
    onRecipientsSelected?.(finalRecipients);
  }, [finalRecipients, onRecipientsSelected]);

  const toggleRecipient = useCallback((id) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const selectAllFiltered = useCallback(() => {
    setSelectedIds(new Set(filteredByFilter.map(r => r.id)));
    setSelectionMode('selected');
  }, [filteredByFilter]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    setSelectionMode('all');
  }, []);

  if (!recipients || recipients.length === 0) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
        <div className="flex items-center gap-2 text-amber-100">
          <AlertCircle size={18} />
          <p className="text-sm">Chưa có khách hàng. Hãy tải danh sách khách hàng trước.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Loading indicator */}
      {loadingEnriched && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin text-[#eecd7e]" />
          Đang tải dữ liệu xe và dịch vụ...
        </div>
      )}

      {/* Filters - pass enrichedRecipients so it can extract keywords */}
      <NotificationAdvancedFilters
        recipients={enrichedRecipients.length > 0 ? enrichedRecipients : recipients}
        onFilterChange={(newFilters, filtered) => {
          setFilters(newFilters);
          setSelectionMode('all');
        }}
        isLoading={isLoading}
        recipientType={recipientType}
      />

      {/* Selection Controls */}
      <div className="rounded-lg border border-slate-700/80 bg-slate-900/60 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-slate-200">📋 Chọn Khách Hàng</h3>
          <div className="text-xs text-slate-400">
            {selectedIds.size > 0 && `${selectedIds.size} được chọn`}
          </div>
        </div>

        {/* Selection Mode Buttons */}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectionMode('all');
              setSelectedIds(new Set());
            }}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectionMode === 'all'
                ? 'bg-[#c37b1e] text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Users size={14} />
            Tất cả ({recipients.length})
          </button>

          <button
            type="button"
            onClick={() => setSelectionMode('filtered')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectionMode === 'filtered'
                ? 'bg-[#c37b1e] text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Filter size={14} />
            Đã lọc ({filteredByFilter.length})
          </button>

          <button
            type="button"
            onClick={selectAllFiltered}
            disabled={selectedIds.size === filteredByFilter.length}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-700 text-slate-200 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Chọn hết lọc
          </button>

          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-900/30 text-red-200 hover:bg-red-900/50 transition-all"
            >
              Bỏ chọn
            </button>
          )}
        </div>

        {/* Recipients List */}
        <div className="mb-4 max-h-64 overflow-y-auto rounded-lg bg-slate-950/50 p-3 space-y-2">
          {filteredByFilter.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">Không có khách hàng nào phù hợp</p>
          ) : (
            filteredByFilter.map(recipient => (
              <label
                key={recipient.id}
                className="flex items-center gap-2 p-2 rounded hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(recipient.id)}
                  onChange={() => toggleRecipient(recipient.id)}
                  className="w-4 h-4 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-100 truncate">{recipient.name}</p>
                  <p className="text-xs text-slate-400 truncate">{recipient.phone || recipient.email}</p>
                </div>
              </label>
            ))
          )}
        </div>

        {/* Summary */}
        <div className="flex items-center justify-between rounded-lg bg-slate-800/50 px-3 py-2 text-xs">
          <span className="text-slate-300">
            {selectionMode === 'all' ? (
              <>Gửi đến <strong className="text-[#f8ecd6]">{recipients.length}</strong> khách</>
            ) : selectionMode === 'filtered' ? (
              <>Gửi đến <strong className="text-[#f8ecd6]">{filteredByFilter.length}</strong> khách đã lọc</>
            ) : (
              <>Gửi đến <strong className="text-[#f8ecd6]">{selectedIds.size}</strong> khách được chọn</>
            )}
          </span>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            disabled={finalRecipients.length === 0}
            className="text-slate-400 hover:text-slate-200 disabled:text-slate-600 transition-colors text-xs"
          >
            {showPreview ? '▼ Ẩn' : '▶ Xem'} danh sách
          </button>
        </div>
      </div>

      {/* Preview */}
      {showPreview && (
        <NotificationRecipientPreview
          recipients={finalRecipients}
          title="Danh Sách Nhận Thông Báo"
        />
      )}
    </div>
  );
}
