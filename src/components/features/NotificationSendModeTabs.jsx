import { Users, User, Zap, Share2 } from 'lucide-react';

/**
 * Tab switcher cho các mode gửi thông báo
 * Modes:
 * - single: Gửi cho một người
 * - multiple: Chọn nhiều người
 * - quick: Gửi nhanh theo bộ lọc
 * - broadcast: Gửi toàn bộ
 */
export default function NotificationSendModeTabs({
  currentMode = 'single',
  onModeChange,
  disabledModes = [],
}) {
  const modes = [
    {
      id: 'single',
      label: 'Một người',
      icon: User,
      description: 'Gửi cho một khách hàng cụ thể',
    },
    {
      id: 'multiple',
      label: 'Chọn nhiều',
      icon: Users,
      description: 'Chọn từ danh sách khách',
    },
    {
      id: 'quick',
      label: 'Gửi nhanh',
      icon: Zap,
      description: 'Lọc theo tiêu chí nâng cao',
    },
    {
      id: 'broadcast',
      label: 'Gửi toàn bộ',
      icon: Share2,
      description: 'Gửi cho tất cả khách hoặc nhân viên',
    },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isActive = currentMode === mode.id;
        const isDisabled = disabledModes.includes(mode.id);

        return (
          <button
            key={mode.id}
            onClick={() => !isDisabled && onModeChange(mode.id)}
            disabled={isDisabled}
            title={isDisabled ? `${mode.label} không khả dụng` : mode.description}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all whitespace-nowrap font-medium text-sm flex-shrink-0 ${
              isActive
                ? 'border-[#c37b1e] bg-[#c37b1e]/15 text-[#f8ecd6] shadow-sm shadow-[#c37b1e]/20'
                : isDisabled
                  ? 'border-slate-700/50 bg-slate-900/30 text-slate-500 cursor-not-allowed opacity-50'
                  : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
            }`}
          >
            <Icon size={16} />
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
