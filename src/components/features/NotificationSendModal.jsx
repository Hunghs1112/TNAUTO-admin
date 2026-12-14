import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search, Send, Users, Share2, User } from 'lucide-react';
import { customersAPI, notificationsAPI, serviceOrdersAPI } from '../../services/api';
import {
  getNotificationTargetConfig,
  getNotificationTargetOptions,
} from '../../constants/notificationTargetScreens';
import { useToast } from '../../contexts/ToastContext';
import { buttonStyles } from '../../styles/colors';
import ImageUploader from '../image/ImageUploader';
import Modal from '../ui/Modal';
import SearchInput from '../table/SearchInput';
import TargetEntityPicker from './TargetEntityPicker';
import NotificationAdvancedSendMode from './NotificationAdvancedSendMode';

const RECIPIENT_PAGE_SIZE = 50;
const PERSONALIZATION_PAGE_SIZE = 100;

function extractResponseList(response) {
  const data = response?.data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
}

const PICKER_TARGET_KEYS = new Set([
  'OrderDetail', 'EmployeeOrderDetail', 'ServiceDetail', 'OfferDetail',
  'ProductDetail', 'CustomerDetail', 'VehicleDetail',
]);

export default function NotificationSendModal({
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
  // Form state
  const [sendForm, setSendForm] = useState({
    recipient_id: '',
    recipient_type: 'customer',
    message: '',
    image_url: '',
    target_screen: '',
    target_entity: null,
  });
  
  // Mode: single, advanced (gộp multiple + quick), broadcast
  const [recipientMode, setRecipientMode] = useState('single');
  const [audience, setAudience] = useState('customer');
  const [submitting, setSubmitting] = useState(false);
  
  // For advanced mode
  const [advancedRecipients, setAdvancedRecipients] = useState([]);
  
  // For single mode personalization
  const [personalizationItems, setPersonalizationItems] = useState({ vehicles: [], orders: [] });
  const [personalizationLoading, setPersonalizationLoading] = useState(false);

  const { success, error } = useToast();

  const recipientLabel = sendForm.recipient_type === 'customer' ? 'Khách hàng' : 'Nhân viên';
  const searchPlaceholder = sendForm.recipient_type === 'customer' 
    ? 'Tìm theo tên, SĐT, email...' 
    : 'Tìm theo tên hoặc số điện thoại...';

  // Get current list based on recipient type
  const recipientList = sendForm.recipient_type === 'customer' ? customers : employees;
  const recipientTotal = sendForm.recipient_type === 'customer' ? customerTotal : employeeTotal;
  const recipientSearch = sendForm.recipient_type === 'customer' ? customerSearch : employeeSearch;
  const setRecipientSearch = sendForm.recipient_type === 'customer' ? setCustomerSearch : setEmployeeSearch;
  const recipientLoading = sendForm.recipient_type === 'customer' ? customerLoading : employeeLoading;
  const recipientHasMore = sendForm.recipient_type === 'customer' ? customerHasMore : employeeHasMore;
  const loadMoreRecipients = sendForm.recipient_type === 'customer' ? loadMoreCustomers : loadMoreEmployees;

  const targetOptions = useMemo(
    () => getNotificationTargetOptions(sendForm.recipient_type),
    [sendForm.recipient_type]
  );
  const targetConfig = useMemo(
    () => getNotificationTargetConfig(sendForm.recipient_type, sendForm.target_screen),
    [sendForm.recipient_type, sendForm.target_screen]
  );
  const showEntityPicker = PICKER_TARGET_KEYS.has(sendForm.target_screen);

  const listScrollRef = useRef(null);

  // Load personalization items cho single mode
  useEffect(() => {
    if (!isOpen || recipientMode !== 'single' || !sendForm.recipient_id) {
      setPersonalizationItems({ vehicles: [], orders: [] });
      return undefined;
    }

    let active = true;
    const loadItems = async () => {
      setPersonalizationLoading(true);
      try {
        const [vehiclesResponse, ordersResponse] = await Promise.all([
          customersAPI.getVehiclesForGarage(sendForm.recipient_id),
          serviceOrdersAPI.getAll({ customer_id: sendForm.recipient_id, page: 1, limit: 100 }),
        ]);

        if (active) {
          setPersonalizationItems({
            vehicles: extractResponseList(vehiclesResponse),
            orders: extractResponseList(ordersResponse),
          });
        }
      } catch (err) {
        console.error('Error loading personalization:', err);
        if (active) setPersonalizationItems({ vehicles: [], orders: [] });
      } finally {
        if (active) setPersonalizationLoading(false);
      }
    };

    loadItems();
    return () => { active = false; };
  }, [isOpen, recipientMode, sendForm.recipient_id]);

  // Helper to get recipients for API call
  const getRecipientsForSending = useCallback(() => {
    switch (recipientMode) {
      case 'single':
        if (!sendForm.recipient_id) return [];
        return [{ recipient_id: Number(sendForm.recipient_id), recipient_type: sendForm.recipient_type }];
      case 'advanced':
        return advancedRecipients.map(r => ({
          recipient_id: r.id,
          recipient_type: 'customer',
        }));
      case 'broadcast':
        return [];
      default:
        return [];
    }
  }, [recipientMode, sendForm.recipient_id, sendForm.recipient_type, advancedRecipients]);

  const buildTargetParams = useCallback((entity, config) => {
    if (!config || !entity) return {};
    const params = {};

    if (config.paramKeys && Array.isArray(config.paramKeys)) {
      config.paramKeys.forEach((key) => {
        if (key === 'vehicleId') params[key] = entity.id;
        else if (key === 'licensePlate') params[key] = entity.license_plate || entity.name || '';
      });
      return params;
    }

    if (config.paramKey === 'id') {
      params.id = entity.id;
      return params;
    }

    if (config.paramKey) {
      params[config.paramKey] = config.paramType === 'number' ? Number(entity.id) : entity.id;
    }

    return params;
  }, []);

  const handleSendNotification = async () => {
    const selectedList = getRecipientsForSending();
    const isBroadcast = recipientMode === 'broadcast';

    // Validation
    if (!isBroadcast && selectedList.length === 0) {
      error('Vui lòng chọn người nhận.');
      return;
    }

    if (!sendForm.message.trim()) {
      error('Vui lòng nhập nội dung thông báo.');
      return;
    }

    if (recipientMode !== 'single' && /\{\{(?:vehicle|plate|service|order):\d+\}\}/.test(sendForm.message)) {
      error('Dữ liệu xe chỉ dùng được khi gửi cho một khách hàng.');
      return;
    }

    // Replace personalization tokens
    let messageToSend = sendForm.message.trim();
    if (recipientMode === 'single') {
      messageToSend = messageToSend.replace(/\{\{(vehicle|plate|service|order):(\d+)\}\}/g, (token, key, id) => {
        if (key === 'vehicle' || key === 'plate') {
          const vehicle = personalizationItems.vehicles.find((v) => String(v.id) === id);
          return vehicle
            ? (key === 'plate' ? vehicle.license_plate : [vehicle.license_plate, vehicle.model].filter(Boolean).join(' · '))
            : token;
        }
        const order = personalizationItems.orders.find((o) => String(o.id) === id);
        return order ? (key === 'service' ? order.service_name : `Đơn #${id}`) : token;
      });
    }

    if (/\{\{(?:vehicle|plate|service|order):\d+\}\}/.test(messageToSend)) {
      error('Không tìm thấy dữ liệu để thay vào nội dung.');
      return;
    }

    if (isBroadcast && !window.confirm(`Xác nhận gửi thông báo đến ${audience === 'all' ? 'toàn bộ' : audience}?`)) return;

    if (sendForm.target_screen && showEntityPicker && !sendForm.target_entity) {
      error(`Vui lòng chọn ${targetConfig?.paramLabel || 'đối tượng'}.`);
      return;
    }

    const targetParams = buildTargetParams(sendForm.target_entity, targetConfig);

    setSubmitting(true);
    try {
      const response = await notificationsAPI.send({
        ...(recipientMode === 'single' ? { recipient_id: Number(sendForm.recipient_id), recipient_type: sendForm.recipient_type } : {}),
        ...(recipientMode === 'advanced' ? { recipients: selectedList } : {}),
        ...(isBroadcast ? { audience } : {}),
        title: 'Thông báo mới',
        message: messageToSend,
        image_url: sendForm.image_url || undefined,
        target_screen: sendForm.target_screen || undefined,
        target_params: sendForm.target_screen && Object.keys(targetParams).length ? targetParams : undefined,
      });

      const outcome = response.data;
      success(
        outcome?.attempted !== undefined
          ? `Đã gửi ${outcome.sent}/${outcome.attempted}`
          : 'Đã gửi thành công.'
      );
      if (outcome?.failed > 0) error(`${outcome.failed} người nhận gửi thất bại.`);

      setSendForm({
        recipient_id: '',
        recipient_type: 'customer',
        message: '',
        image_url: '',
        target_screen: '',
        target_entity: null,
      });
      setAdvancedRecipients([]);
      onSuccess?.();
    } catch (sendError) {
      error(sendError?.response?.data?.error || 'Không thể gửi thông báo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleListScroll = (event) => {
    const target = event.currentTarget;
    if (!target) return;
    const nearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 80;
    if (nearBottom && recipientHasMore && !recipientLoading) {
      loadMoreRecipients?.();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => onClose?.()} title="Gửi thông báo" size="2xl">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Left: Nội dung thông báo */}
        <div className="space-y-4 lg:col-span-3">
          {/* Nội dung */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-slate-200 mb-3">📝 Nội Dung Thông Báo</h3>

            <textarea
              value={sendForm.message}
              onChange={(e) => setSendForm(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Nhập nội dung thông báo..."
              className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800 text-slate-100 h-32 resize-none focus:ring-2 focus:ring-[#1e406b] disabled:opacity-50"
              disabled={submitting}
            />

            {/* Upload ảnh */}
            <div className="mt-3">
              <ImageUploader
                onUploadSuccess={(url) => setSendForm(prev => ({ ...prev, image_url: url }))}
                label="Thêm ảnh (tùy chọn)"
              />
              {sendForm.image_url && (
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  ✓ Đã upload ảnh
                </div>
              )}
            </div>
          </div>

          {/* Target screen */}
          {targetOptions && targetOptions.length > 0 && (
            <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
              <h3 className="font-semibold text-slate-200 mb-3">🎯 Màn Hình Đích (tùy chọn)</h3>
              <select
                value={sendForm.target_screen}
                onChange={(e) => setSendForm(prev => ({ ...prev, target_screen: e.target.value, target_entity: null }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800 text-slate-100"
              >
                <option value="">-- Không chỉ định --</option>
                {targetOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {showEntityPicker && (
                <div className="mt-3">
                  <TargetEntityPicker
                    targetScreen={sendForm.target_screen}
                    onSelect={(entity) => setSendForm(prev => ({ ...prev, target_entity: entity }))}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Lựa chọn người nhận */}
        <div className="space-y-4 lg:col-span-2">
          {/* Mode selector */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-slate-200 mb-3">👥 Chọn Người Nhận</h3>

            <div className="space-y-2">
              {[
                { id: 'single', label: 'Một người', icon: User },
                { id: 'advanced', label: 'Chọn & Lọc', icon: Users },
                { id: 'broadcast', label: 'Gửi toàn bộ', icon: Share2 },
              ].map(mode => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setRecipientMode(mode.id)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-left ${
                      recipientMode === mode.id
                        ? 'border-[#c37b1e] bg-[#c37b1e]/15 text-[#f8ecd6]'
                        : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <Icon size={16} />
                    <span className="text-sm font-medium">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode content */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4">
            {recipientMode === 'single' && (
              <>
                <h3 className="font-semibold text-slate-200 mb-3">🔎 Tìm {recipientLabel}</h3>
                <SearchInput
                  value={recipientSearch}
                  onSearch={setRecipientSearch}
                  placeholder={searchPlaceholder}
                />
                <div
                  ref={listScrollRef}
                  onScroll={handleListScroll}
                  className="mt-3 max-h-64 overflow-y-auto space-y-1 rounded-lg bg-slate-950/50 p-2"
                >
                  {recipientLoading && recipientList.length === 0 ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-400">
                      <Loader2 size={14} className="animate-spin" />
                      Đang tải...
                    </div>
                  ) : recipientList.length === 0 ? (
                    <div className="text-xs text-slate-400 text-center py-6">Không có {recipientLabel}</div>
                  ) : (
                    recipientList.map(recipient => (
                      <button
                        key={recipient.id}
                        onClick={() => setSendForm(prev => ({ ...prev, recipient_id: String(recipient.id) }))}
                        className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
                          String(sendForm.recipient_id) === String(recipient.id)
                            ? 'bg-[#c37b1e]/30 text-[#f8ecd6]'
                            : 'hover:bg-slate-800'
                        }`}
                      >
                        <p className="font-medium">{recipient.name}</p>
                        <p className="text-slate-400 text-[11px]">{recipient.phone}</p>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}

            {recipientMode === 'advanced' && (
              <NotificationAdvancedSendMode
                recipients={customers}
                isLoading={customerLoading}
                onRecipientsSelected={setAdvancedRecipients}
                recipientType="customer"
              />
            )}

            {recipientMode === 'broadcast' && (
              <>
                <h3 className="font-semibold text-slate-200 mb-3">🌐 Chọn Đối Tượng</h3>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800 text-slate-100 text-sm"
                >
                  <option value="customer">Tất cả khách hàng</option>
                  <option value="employee">Tất cả nhân viên</option>
                  <option value="all">Khách hàng & Nhân viên</option>
                </select>
              </>
            )}
          </div>

          {/* Summary */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4 text-sm">
            <p className="text-slate-400 mb-2">Sẽ gửi đến:</p>
            <p className="text-lg font-bold text-[#f8ecd6]">
              {recipientMode === 'single' && sendForm.recipient_id ? '1 người' : ''}
              {recipientMode === 'advanced' ? `${advancedRecipients.length} người` : ''}
              {recipientMode === 'broadcast' ? `Toàn bộ ${audience}` : ''}
              {(!sendForm.recipient_id && recipientMode === 'single') || (recipientMode === 'advanced' && advancedRecipients.length === 0) ? '(Chưa chọn)' : ''}
            </p>
          </div>

          {/* Send button */}
          <button
            onClick={handleSendNotification}
            disabled={submitting || (recipientMode !== 'broadcast' && getRecipientsForSending().length === 0) || !sendForm.message.trim()}
            className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              submitting || (recipientMode !== 'broadcast' && getRecipientsForSending().length === 0) || !sendForm.message.trim()
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-[#c37b1e] text-white hover:bg-[#d4871f]'
            }`}
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            <Send size={16} />
            {submitting ? 'Đang gửi...' : 'Gửi Thông Báo'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
