import { useState, useMemo, useCallback, useEffect } from 'react';
import { Zap, ChevronRight, AlertCircle } from 'lucide-react';
import { buttonStyles } from '../../styles/colors';
import { filterRecipients, extractVehicleTypes, extractServiceTypes } from '../../utils/notificationFilters';
import NotificationAdvancedFilters from './NotificationAdvancedFilters';
import NotificationRecipientPreview from './NotificationRecipientPreview';

/**
 * Mode "Gửi nhanh theo bộ lọc" trong NotificationSendModal
 * Cho phép lọc khách hàng theo tiêu chí nâng cao và xem trước danh sách
 */
export default function NotificationQuickSendMode({
  recipients = [],
  isLoading = false,
  onRecipientsSelected,
  recipientType = 'customer',
}) {
  const [filters, setFilters] = useState({
    vehicleType: '',
    serviceType: '',
    vehicleName: '',
    search: '',
  });

  const [filteredRecipients, setFilteredRecipients] = useState([]);
  const [showPreview, setShowPreview] = useState(false);

  // Áp dụng bộ lọc
  const handleFilterChange = useCallback((newFilters, filtered) => {
    setFilters(newFilters);
    setFilteredRecipients(filtered);
    // Thông báo cho parent component về recipients đã lọc
    onRecipientsSelected?.(filtered);
  }, [onRecipientsSelected]);

  // Reset khi recipients thay đổi
  useEffect(() => {
    setFilteredRecipients(recipients);
  }, [recipients]);

  if (!recipients || recipients.length === 0) {
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
        <div className="flex items-center gap-2 text-amber-100">
          <AlertCircle size={18} />
          <p className="text-sm">Chưa có khách hàng nào. Hãy tải danh sách khách hàng trước.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Bộ lọc nâng cao */}
      <NotificationAdvancedFilters
        recipients={recipients}
        onFilterChange={handleFilterChange}
        isLoading={isLoading}
        recipientType={recipientType}
      />

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          disabled={filteredRecipients.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {showPreview ? '👁️ Ẩn danh sách' : '👁️ Xem danh sách'}
        </button>

        <button
          type="button"
          onClick={() => {
            setFilters({
              vehicleType: '',
              serviceType: '',
              vehicleName: '',
              search: '',
            });
            setFilteredRecipients(recipients);
            onRecipientsSelected?.(recipients);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800 transition-all"
        >
          🔄 Reset
        </button>

        <div className="flex-1" />

        <div className="text-right">
          <p className="text-sm font-semibold text-slate-100">
            {filteredRecipients.length} khách sẽ nhận
          </p>
          <p className="text-xs text-slate-400">
            ({recipients.length - filteredRecipients.length} bị lọc ra)
          </p>
        </div>
      </div>

      {/* Danh sách xem trước */}
      {showPreview && (
        <NotificationRecipientPreview
          recipients={filteredRecipients}
          isLoading={isLoading}
          maxHeight="400px"
        />
      )}

      {/* Warning nếu không có recipient nào */}
      {filteredRecipients.length === 0 && Object.values(filters).some(f => f) && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          ⚠️ Không có khách hàng nào phù hợp với bộ lọc. Vui lòng điều chỉnh lại.
        </div>
      )}

      {/* Info box */}
      <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-blue-200">
        <p>💡 <strong>Mẹo:</strong> Chọn tất cả khách phù hợp theo loại xe, dịch vụ hoặc tên xe. Bạn có thể xem trước danh sách trước khi gửi thông báo.</p>
      </div>
    </div>
  );
}
