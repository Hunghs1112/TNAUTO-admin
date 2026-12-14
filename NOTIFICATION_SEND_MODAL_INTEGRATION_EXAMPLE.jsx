/**
 * EXAMPLE: Cách tích hợp các component mới vào NotificationSendModal
 * 
 * File này là ví dụ minh họa cách sử dụng:
 * - NotificationSendModeTabs
 * - NotificationAdvancedFilters
 * - NotificationRecipientPreview
 * - NotificationQuickSendMode
 * 
 * ⚠️ LƯỚI LI: Đây KHÔNG phải file sản xuất, chỉ là hướng dẫn.
 * Copy logic này vào NotificationSendModal.jsx của bạn.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Search, Send, UserCircle2, Users } from 'lucide-react';
import { customersAPI, notificationsAPI, serviceOrdersAPI } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { buttonStyles } from '../../styles/colors';
import ImageUploader from '../image/ImageUploader';
import Modal from '../ui/Modal';
import SearchInput from '../table/SearchInput';
import TargetEntityPicker from './TargetEntityPicker';

// ===== COMPONENTS MỚI =====
import NotificationSendModeTabs from './NotificationSendModeTabs';
import NotificationAdvancedFilters from './NotificationAdvancedFilters';
import NotificationRecipientPreview from './NotificationRecipientPreview';
import NotificationQuickSendMode from './NotificationQuickSendMode';

// ===== UTILS =====
import { 
  filterRecipients, 
  formatRecipientsForAPI,
  hasActiveFilters 
} from '../../utils/notificationFilters';

export default function NotificationSendModalEnhanced({
  isOpen,
  customers = [],
  employees = [],
  customerSearch = '',
  setCustomerSearch,
  employeeSearch = '',
  setEmployeeSearch,
  customerTotal = 0,
  employeeTotal = 0,
  customerLoading = false,
  employeeLoading = false,
  customerHasMore = false,
  employeeHasMore = false,
  loadMoreCustomers,
  loadMoreEmployees,
  onClose,
  onSuccess,
}) {
  // ===== EXISTING STATE =====
  const [sendForm, setSendForm] = useState({
    recipient_id: '',
    recipient_type: 'customer',
    message: '',
    image_url: '',
    target_screen: '',
    target_entity: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [recipientMode, setRecipientMode] = useState('single');
  const [audience, setAudience] = useState('customer');
  const [selectedRecipients, setSelectedRecipients] = useState({});
  const [personalizationItems, setPersonalizationItems] = useState({ vehicles: [], orders: [] });
  const [personalizationLoading, setPersonalizationLoading] = useState(false);

  // ===== NEW STATE FOR QUICK MODE =====
  const [quickFilters, setQuickFilters] = useState({});
  const [quickFilteredRecipients, setQuickFilteredRecipients] = useState([]);
  const [showQuickPreview, setShowQuickPreview] = useState(false);

  const { success, error } = useToast();

  // ===== HELPER: Lấy danh sách recipients dựa trên mode =====
  const getRecipientsForSending = useCallback(() => {
    switch (recipientMode) {
      case 'single':
        // Mode: Gửi cho một người
        if (!sendForm.recipient_id) return [];
        return [
          {
            recipient_id: Number(sendForm.recipient_id),
            recipient_type: sendForm.recipient_type,
          },
        ];

      case 'multiple':
        // Mode: Chọn nhiều người
        return Object.values(selectedRecipients);

      case 'quick':
        // Mode: Gửi nhanh theo bộ lọc (MỚI)
        return formatRecipientsForAPI(quickFilteredRecipients);

      case 'broadcast':
        // Mode: Gửi toàn bộ
        return [];

      default:
        return [];
    }
  }, [recipientMode, sendForm.recipient_id, sendForm.recipient_type, selectedRecipients, quickFilteredRecipients]);

  // ===== HELPER: Validation trước gửi =====
  const validateBeforeSending = useCallback(() => {
    const selectedList = getRecipientsForSending();
    const isBroadcast = recipientMode === 'broadcast';

    // Kiểm tra người nhận
    if (!isBroadcast && selectedList.length === 0) {
      error('Vui lòng chọn người nhận.');
      return false;
    }

    // Kiểm tra nội dung
    if (!sendForm.message.trim()) {
      error('Vui lòng nhập nội dung thông báo.');
      return false;
    }

    return true;
  }, [getRecipientsForSending, recipientMode, sendForm.message, error]);

  // ===== HANDLER: Gửi thông báo =====
  const handleSendNotification = async () => {
    if (!validateBeforeSending()) return;

    const selectedList = getRecipientsForSending();
    const isBroadcast = recipientMode === 'broadcast';

    if (isBroadcast && !window.confirm(
      `Xác nhận gửi thông báo đến ${audience === 'all' ? 'toàn bộ khách hàng và nhân viên' : `tất cả ${audience === 'customer' ? 'khách hàng' : 'nhân viên'}`}?`
    )) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        // Recipient logic
        ...(recipientMode === 'single'
          ? {
              recipient_id: Number(sendForm.recipient_id),
              recipient_type: sendForm.recipient_type,
            }
          : {}),
        ...(recipientMode === 'multiple' ? { recipients: selectedList } : {}),
        ...(recipientMode === 'quick' ? { recipients: selectedList } : {}),
        ...(isBroadcast ? { audience } : {}),

        // Message
        title: 'Thông báo mới',
        message: sendForm.message.trim(),
        image_url: sendForm.image_url || undefined,
        target_screen: sendForm.target_screen || undefined,
        // ... other fields
      };

      const response = await notificationsAPI.send(payload);

      success(
        response.data?.attempted !== undefined
          ? `Đã gửi ${response.data.sent}/${response.data.attempted}; thất bại ${response.data.failed}.`
          : 'Đã gửi thông báo thành công.'
      );

      // Reset form
      setSendForm({
        recipient_id: '',
        recipient_type: 'customer',
        message: '',
        image_url: '',
        target_screen: '',
        target_entity: null,
      });
      setSelectedRecipients({});
      setQuickFilteredRecipients([]);
      setRecipientMode('single');

      onSuccess?.();
    } catch (err) {
      error(err?.response?.data?.error || err?.message || 'Không thể gửi thông báo.');
    } finally {
      setSubmitting(false);
    }
  };

  // ===== UI: MODES SECTION =====
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Gửi thông báo" size="xl">
      <div className="space-y-4">
        {/* TAB SWITCHER - MỚI */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Chọn cách gửi
            </p>
            <NotificationSendModeTabs
              currentMode={recipientMode}
              onModeChange={setRecipientMode}
              disabledModes={[]}
            />
          </div>
        </div>

        {/* MODE 1: SINGLE (Giữ nguyên logic cũ) */}
        {recipientMode === 'single' && (
          <div className="space-y-4">
            {/* ... existing single mode UI ... */}
          </div>
        )}

        {/* MODE 2: MULTIPLE (Giữ nguyên logic cũ) */}
        {recipientMode === 'multiple' && (
          <div className="space-y-4">
            {/* ... existing multiple mode UI ... */}
          </div>
        )}

        {/* MODE 3: QUICK - MỚI! */}
        {recipientMode === 'quick' && (
          <div className="space-y-4">
            {/* Bộ lọc nâng cao - MỚI */}
            <NotificationAdvancedFilters
              recipients={customers}
              onFilterChange={(newFilters, filtered) => {
                setQuickFilters(newFilters);
                setQuickFilteredRecipients(filtered);
              }}
              isLoading={customerLoading}
              recipientType="customer"
            />

            {/* Preview danh sách - MỚI */}
            {showQuickPreview && (
              <NotificationRecipientPreview
                recipients={quickFilteredRecipients}
                isLoading={customerLoading}
                maxHeight="400px"
              />
            )}

            {/* Nút toggle preview */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowQuickPreview(!showQuickPreview)}
                disabled={quickFilteredRecipients.length === 0}
                className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                {showQuickPreview ? '👁️ Ẩn' : '👁️ Xem'} danh sách ({quickFilteredRecipients.length})
              </button>
            </div>
          </div>
        )}

        {/* MODE 4: BROADCAST (Giữ nguyên logic cũ) */}
        {recipientMode === 'broadcast' && (
          <div className="space-y-4">
            {/* ... existing broadcast mode UI ... */}
          </div>
        )}

        {/* MESSAGE CONTENT SECTION - Chung cho tất cả modes */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
          <h4 className="font-semibold text-slate-200 mb-3">Nội dung thông báo</h4>

          {/* Message textarea */}
          <textarea
            value={sendForm.message}
            onChange={(e) => setSendForm((prev) => ({ ...prev, message: e.target.value }))}
            placeholder="Nhập nội dung thông báo..."
            maxLength={500}
            rows={4}
            className="app-textarea"
          />

          <div className="mt-2 text-right text-xs text-slate-500">
            {sendForm.message.length}/500
          </div>

          {/* Image uploader */}
          <div className="mt-3">
            <label className="text-xs font-semibold text-slate-300 block mb-2">
              Hình ảnh (tùy chọn)
            </label>
            <ImageUploader
              onUploadSuccess={(url) =>
                setSendForm((prev) => ({ ...prev, image_url: Array.isArray(url) ? url[0] : url }))
              }
              multiple={false}
              maxFiles={1}
            />
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex gap-2 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={buttonStyles.secondary}
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSendNotification}
            disabled={submitting || (recipientMode !== 'broadcast' && getRecipientsForSending().length === 0)}
            className={`${buttonStyles.primary} flex items-center gap-2`}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Send size={16} />
                Gửi ({getRecipientsForSending().length})
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/**
 * INTEGRATION CHECKLIST:
 * 
 * ✅ 1. Copy code này vào NotificationSendModal.jsx
 * ✅ 2. Import 4 components mới
 * ✅ 3. Import utils từ notificationFilters.js
 * ✅ 4. Thêm new state variables cho "quick" mode
 * ✅ 5. Implement getRecipientsForSending() helper
 * ✅ 6. Thêm NotificationSendModeTabs
 * ✅ 7. Thêm recipientMode === 'quick' section
 * ✅ 8. Update handleSendNotification() để xử lý quick mode
 * ✅ 9. Test tất cả modes hoạt động đúng
 * ✅ 10. Test API call với recipients array
 */
