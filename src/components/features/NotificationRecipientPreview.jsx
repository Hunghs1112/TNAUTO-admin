import { useMemo, useRef } from 'react';
import { Users, AlertCircle, CheckCircle2 } from 'lucide-react';

/**
 * Component hiển thị xem trước danh sách khách sẽ nhận thông báo
 * Giúp người dùng xác nhận trước khi gửi
 */
export default function NotificationRecipientPreview({
  recipients = [],
  isLoading = false,
  maxHeight = '300px',
}) {
  const scrollRef = useRef(null);

  // Nhóm khách theo loại (nếu có)
  const groupedRecipients = useMemo(() => {
    return recipients.reduce((acc, recipient) => {
      const key = recipient.recipient_type || 'customer';
      if (!acc[key]) acc[key] = [];
      acc[key].push(recipient);
      return acc;
    }, {});
  }, [recipients]);

  if (!recipients || recipients.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <AlertCircle size={18} />
          Không có khách hàng nào được chọn
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Users size={18} className="text-[#eecd7e]" />
        <h4 className="font-semibold text-slate-200">
          Xem trước danh sách nhận ({recipients.length})
        </h4>
      </div>

      {/* List */}
      <div
        ref={scrollRef}
        style={{ maxHeight, overflowY: 'auto' }}
        className="space-y-1 rounded-lg border border-slate-700/70 bg-slate-950/40 p-2"
      >
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-sm text-slate-400">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-[#eecd7e] border-t-transparent mr-2" />
            Đang tải danh sách...
          </div>
        ) : (
          <>
            {Object.entries(groupedRecipients).map(([type, items]) => (
              <div key={type}>
                {/* Group label */}
                {Object.keys(groupedRecipients).length > 1 && (
                  <div className="sticky top-0 bg-slate-950/60 px-2 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                    {type === 'customer' ? '👤 Khách hàng' : '👨‍💼 Nhân viên'} ({items.length})
                  </div>
                )}

                {/* List items */}
                <ul className="space-y-0.5">
                  {items.map((recipient, idx) => (
                    <li
                      key={`${type}-${recipient.id}-${idx}`}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-800/60 transition-colors group"
                    >
                      <div className="flex-shrink-0">
                        <CheckCircle2
                          size={16}
                          className="text-[#eecd7e] opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Tên khách */}
                        <p className="text-sm font-medium text-slate-100 truncate">
                          {recipient.name || `${type === 'customer' ? 'Khách' : 'Nhân viên'} #${recipient.id}`}
                        </p>

                        {/* Info phụ */}
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400 truncate">
                          {recipient.phone && (
                            <span className="truncate">{recipient.phone}</span>
                          )}
                          {recipient.phone && recipient.email && (
                            <span>·</span>
                          )}
                          {recipient.email && (
                            <span className="truncate">{recipient.email}</span>
                          )}
                        </div>

                        {/* Vehicle info nếu có */}
                        {recipient.vehicles && recipient.vehicles.length > 0 && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                            <span>🚗</span>
                            {recipient.vehicles.map((v, i) => (
                              <span key={v.id || i}>
                                {v.license_plate || v.name || `Xe #${v.id}`}
                                {i < recipient.vehicles.length - 1 && ','}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* ID Badge */}
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center justify-center h-6 px-1.5 rounded-md bg-slate-700/50 text-slate-400 text-xs font-semibold">
                          #{recipient.id}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Footer summary */}
      <div className="mt-2 flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Sẽ gửi thông báo tới <span className="font-semibold text-slate-200">{recipients.length}</span> người
        </span>
      </div>
    </div>
  );
}
