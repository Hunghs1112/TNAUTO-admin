import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Search, X } from 'lucide-react';
import {
  serviceOrdersAPI,
  servicesAPI,
  productsAPI,
  offersAPI,
  customersAPI,
  vehiclesAPI,
} from '../../services/api';
import SearchInput from '../table/SearchInput';

const PAGE_SIZE = 20;

function extractList(response) {
  const raw = response?.data;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data?.data)) return raw.data.data;
  return [];
}

function extractTotal(response) {
  const raw = response?.data;
  if (!raw) return 0;
  return Number(raw.meta?.total ?? raw.pagination?.total ?? raw.total ?? raw.count ?? 0) || 0;
}

function highlightMatch(text, keyword) {
  const value = String(text || '');
  if (!keyword) return value;
  const lowerValue = value.toLowerCase();
  const lowerKeyword = keyword.toLowerCase();
  const index = lowerValue.indexOf(lowerKeyword);
  if (index === -1) return value;
  return (
    <>
      {value.slice(0, index)}
      <mark className="rounded bg-[#c37b1e]/30 px-0.5 text-[#f8ecd6]">
        {value.slice(index, index + keyword.length)}
      </mark>
      {value.slice(index + keyword.length)}
    </>
  );
}

function getInitials(text) {
  return String(text || '')
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const ENTITY_CONFIG = {
  OrderDetail: {
    api: serviceOrdersAPI,
    label: 'đơn hàng',
    searchPlaceholder: 'Tìm theo mã đơn, tên khách, biển số...',
    formatItem: (item, keyword) => ({
      id: item.id,
      primary: item.id,
      secondary: [
        item.customer_name,
        item.license_plate,
        item.service_name,
        item.status,
      ]
        .filter(Boolean)
        .join(' · '),
      badge: item.status,
    }),
  },
  EmployeeOrderDetail: {
    api: serviceOrdersAPI,
    label: 'đơn hàng (nhân viên)',
    searchPlaceholder: 'Tìm theo mã đơn, tên khách, biển số...',
    formatItem: (item) => ({
      id: item.id,
      primary: item.id,
      secondary: [item.customer_name, item.license_plate, item.service_name].filter(Boolean).join(' · '),
    }),
  },
  ServiceDetail: {
    api: servicesAPI,
    label: 'dịch vụ',
    searchPlaceholder: 'Tìm theo tên dịch vụ, nhà cung cấp...',
    formatItem: (item, keyword) => ({
      id: item.id,
      primary: item.name,
      secondary: [item.category_name, item.supplier_name, item.price].filter(Boolean).join(' · '),
    }),
  },
  OfferDetail: {
    api: offersAPI,
    label: 'ưu đãi',
    searchPlaceholder: 'Tìm theo tên ưu đãi...',
    formatItem: (item) => ({
      id: item.id,
      primary: item.title || item.name,
      secondary: [item.description, item.discount].filter(Boolean).join(' · '),
    }),
  },
  ProductDetail: {
    api: productsAPI,
    label: 'sản phẩm',
    searchPlaceholder: 'Tìm theo tên sản phẩm, danh mục...',
    formatItem: (item) => ({
      id: item.id,
      primary: item.name,
      secondary: [item.category_name, item.price].filter(Boolean).join(' · '),
    }),
  },
  CustomerDetail: {
    api: customersAPI,
    label: 'khách hàng',
    searchPlaceholder: 'Tìm theo tên, SĐT, email...',
    formatItem: (item) => ({
      id: item.id,
      primary: item.name,
      secondary: [item.phone, item.email].filter(Boolean).join(' · '),
    }),
  },
  VehicleDetail: {
    api: vehiclesAPI,
    label: 'xe',
    searchPlaceholder: 'Tìm theo biển số, tên khách, model...',
    formatItem: (item) => ({
      id: item.id,
      primary: item.license_plate,
      secondary: [item.customer_name, item.model, item.production_year].filter(Boolean).join(' · '),
      meta: { license_plate: item.license_plate },
    }),
  },
};

export default function TargetEntityPicker({
  targetKey,
  selected,
  onSelect,
  label = 'Đối tượng',
  emptyHint,
}) {
  const config = ENTITY_CONFIG[targetKey];

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);
  const scrollRef = useRef(null);
  const initialFetchRef = useRef(false);

  const fetchPage = useCallback(
    async ({ nextPage, nextSearch, append }) => {
      if (!config) return;
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const response = await config.api.getAll({
          page: nextPage,
          limit: PAGE_SIZE,
          search: nextSearch || undefined,
        });
        if (requestId !== requestIdRef.current) return;
        const list = extractList(response);
        const nextTotal = extractTotal(response);
        setItems((prev) => (append ? [...prev, ...list] : list));
        setTotal(nextTotal || list.length);
        const fetched = list.length;
        setHasMore(fetched > 0 && fetched === PAGE_SIZE && (nextTotal === 0 ? true : nextPage * PAGE_SIZE < nextTotal));
      } catch (fetchError) {
        if (requestId !== requestIdRef.current) return;
        setError(fetchError?.message || 'Không thể tải danh sách.');
        if (!append) {
          setItems([]);
          setTotal(0);
        }
        setHasMore(false);
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [config]
  );

  // Reset về trang 1 khi search đổi
  useEffect(() => {
    if (!config) return;
    setPage(1);
    setItems([]);
    fetchPage({ nextPage: 1, nextSearch: search, append: false });
  }, [search, config, fetchPage]);

  // Lần đầu mount
  useEffect(() => {
    if (!config) return;
    if (initialFetchRef.current) return;
    initialFetchRef.current = true;
    fetchPage({ nextPage: 1, nextSearch: '', append: false });
  }, [config, fetchPage]);

  const handleScroll = useCallback(
    (event) => {
      const target = event.currentTarget;
      if (!target) return;
      const nearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 80;
      if (nearBottom && hasMore && !loading) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchPage({ nextPage, nextSearch: search, append: true });
      }
    },
    [hasMore, loading, page, search, fetchPage]
  );

  const handleClearSelection = () => {
    onSelect?.(null);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
  };

  const selectedItem = useMemo(() => {
    if (!selected) return null;
    const matchId = selected.id ?? selected.customerId ?? selected.vehicleId;
    if (matchId === undefined) return null;
    return items.find((item) => String(item.id) === String(matchId)) || null;
  }, [selected, items]);

  if (!config) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-950/40 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-300">
          {label} <span className="text-[#e0a02e]">*</span>
        </label>
        <span className="text-[11px] text-slate-500">
          Tổng: <span className="font-semibold text-slate-300">{total}</span>
        </span>
      </div>

      {selectedItem ? (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#8f5f23]/40 bg-[#8f5f23]/15 px-3 py-2 text-xs text-[#eecd7e]">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#c37b1e]">Đã chọn</p>
            <p className="truncate text-sm font-semibold text-[#f8ecd6]">
              {config.formatItem(selectedItem, '').primary}
            </p>
            {config.formatItem(selectedItem, '').secondary ? (
              <p className="truncate text-[11px] text-slate-300">
                {config.formatItem(selectedItem, '').secondary}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleClearSelection}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#f8ecd6] hover:bg-[#c37b1e]/20"
          >
            <X size={12} />
            Bỏ chọn
          </button>
        </div>
      ) : null}

      <SearchInput
        value={searchInput}
        onSearch={(value) => {
          setSearchInput(value);
          setSearch(value);
        }}
        placeholder={config.searchPlaceholder}
      />

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-700/70 bg-slate-950/50"
      >
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-slate-400">
            <Loader2 size={16} className="animate-spin text-[#eecd7e]" />
            Đang tải {config.label}...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-1 px-4 py-8 text-center text-sm text-[#b48242]">
            {error}
            <button
              type="button"
              onClick={() => fetchPage({ nextPage: 1, nextSearch: search, append: false })}
              className="text-xs font-semibold text-[#eecd7e] underline-offset-2 hover:underline"
            >
              Thử lại
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-8 text-center text-sm text-slate-400">
            <Search size={24} className="mb-2 text-slate-600" />
            {search ? (
              <>
                Không tìm thấy {config.label} phù hợp với
                <span className="mt-1 font-semibold text-slate-200">“{search}”</span>
              </>
            ) : (
              <>{emptyHint || `Chưa có ${config.label} nào để chọn.`}</>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-800/80">
            {items.map((item) => {
              const formatted = config.formatItem(item, search);
              const isSelected = selectedItem && String(selectedItem.id) === String(item.id);
              const initials = getInitials(formatted.primary) || `#${formatted.id}`;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect?.(item)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#c37b1e]/15 text-[#f8ecd6]'
                        : 'text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        isSelected ? 'bg-[#c37b1e]/30 text-[#f8ecd6]' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">
                          {highlightMatch(formatted.primary, search)}
                        </span>
                        <span className="rounded-md bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                          #{item.id}
                        </span>
                      </div>
                      {formatted.secondary ? (
                        <p className="mt-0.5 truncate text-xs text-slate-400">{formatted.secondary}</p>
                      ) : null}
                    </div>
                    {isSelected ? (
                      <CheckCircle2 size={16} className="shrink-0 text-[#eecd7e]" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {loading && items.length > 0 ? (
          <div className="flex items-center justify-center gap-2 border-t border-slate-800/80 px-3 py-2 text-xs text-slate-400">
            <Loader2 size={14} className="animate-spin text-[#eecd7e]" />
            Đang tải thêm...
          </div>
        ) : null}

        {!hasMore && items.length > 0 ? (
          <div className="border-t border-slate-800/80 px-3 py-2 text-center text-[11px] uppercase tracking-wider text-slate-500">
            Đã hiển thị toàn bộ {items.length}/{total}
          </div>
        ) : null}
      </div>

      {!searchInput && search ? null : null}
      {searchInput ? (
        <button
          type="button"
          onClick={handleClearSearch}
          className="mt-2 text-[11px] font-semibold text-[#b48242] hover:text-[#eecd7e]"
        >
          Xóa tìm kiếm
        </button>
      ) : null}
    </div>
  );
}