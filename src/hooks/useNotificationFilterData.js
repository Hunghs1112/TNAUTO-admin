import { useEffect, useState, useCallback, useRef } from 'react';
import { getBatchFilterData } from '../services/notificationFilterAPI';

// Cache để lưu dữ liệu khách hàng (customerID -> {vehicles, service_types})
const FILTER_DATA_CACHE = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 giờ

/**
 * Lấy dữ liệu từ cache hoặc return null nếu hết hạn
 */
function getCachedCustomerData(customerId) {
  const cached = FILTER_DATA_CACHE.get(customerId);
  if (!cached) return null;
  
  if (Date.now() > cached.expiresAt) {
    FILTER_DATA_CACHE.delete(customerId);
    return null;
  }
  
  return cached.data;
}

/**
 * Lưu dữ liệu vào cache
 */
function setCachedCustomerData(customerId, data) {
  FILTER_DATA_CACHE.set(customerId, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

/**
 * Lấy customer IDs từ cache (tối ưu: chỉ fetch những cái chưa cache)
 */
function getCustomerIdsThatNeedFetch(customers) {
  return customers
    .map(c => c.id)
    .filter(id => !getCachedCustomerData(id));
}

/**
 * Hook để load dữ liệu chi tiết cho bộ lọc thông báo
 * Tối ưu: batch API, cache, lazy load on expand
 */
export function useNotificationFilterData(customers = [], shouldLoad = false) {
  const [enrichedCustomers, setEnrichedCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const loadTimeoutRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Lazy load: chỉ tải khi shouldLoad = true (khi user expand filter)
  useEffect(() => {
    if (!Array.isArray(customers) || customers.length === 0) {
      setEnrichedCustomers([]);
      return;
    }

    // Nếu không cần load, trả về customers không enriched
    if (!shouldLoad) {
      // Giữ lại dữ liệu cache nếu có
      setEnrichedCustomers((prev) => {
        if (prev.length === customers.length && prev.every(p => p.id)) {
          return prev; // Giữ lại dữ liệu cũ
        }
        return customers;
      });
      return;
    }

    const loadFilterData = async () => {
      setLoading(true);
      try {
        // Tạo abort controller để cancel request nếu component unmount
        abortControllerRef.current = new AbortController();

        // 1. Kiểm tra cache: lấy những cái chưa cache
        const customerIdsToFetch = getCustomerIdsThatNeedFetch(customers);

        // 2. Fetch batch data từ backend (1 call thay vì N*2)
        if (customerIdsToFetch.length > 0) {
          try {
            const batchData = await getBatchFilterData(customerIdsToFetch, 100);

            if (batchData.success && Array.isArray(batchData.data)) {
              // Lưu vào cache
              batchData.data.forEach(customer => {
                setCachedCustomerData(customer.id, {
                  vehicles: customer.vehicles || [],
                  service_types: customer.service_types || []
                });
              });
            }
          } catch (apiErr) {
            console.warn('Batch API failed, falling back to empty data:', apiErr);
            // Fallback: lưu empty data vào cache để không retry lagi
            customerIdsToFetch.forEach(id => {
              setCachedCustomerData(id, {
                vehicles: [],
                service_types: []
              });
            });
          }
        }

        // 3. Combine cached + fresh data
        const enriched = customers.map(customer => {
          const cached = getCachedCustomerData(customer.id);
          return {
            ...customer,
            vehicles: cached?.vehicles || [],
            service_types: cached?.service_types || []
          };
        });

        if (!abortControllerRef.current.signal.aborted) {
          setEnrichedCustomers(enriched);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error loading filter data:', err);
          // Fallback: return customers with empty vehicles/services
          setEnrichedCustomers(
            customers.map(c => ({
              ...c,
              vehicles: [],
              service_types: []
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    };

    // Debounce: chờ 300ms trước khi load
    clearTimeout(loadTimeoutRef.current);
    loadTimeoutRef.current = setTimeout(loadFilterData, 300);

    return () => {
      clearTimeout(loadTimeoutRef.current);
      abortControllerRef.current?.abort();
    };
  }, [customers, shouldLoad]);

  return { enrichedCustomers, loading };
}

/**
 * Extract unique keywords từ tên xe (không dựa trên vehicle_type)
 * Giúp nhóm xe có tên khác nhau nhưng cùng keyword
 */
export function extractVehicleKeywordsFromCustomers(customers = []) {
  const keywords = new Set();

  customers.forEach((customer) => {
    if (Array.isArray(customer.vehicles)) {
      customer.vehicles.forEach((vehicle) => {
        // Extract từ license_plate (ví dụ: 29A-1234 → 29A)
        if (vehicle.license_plate) {
          const platePrefix = vehicle.license_plate.split('-')[0]; // Lấy phần trước dấu -
          if (platePrefix) keywords.add(platePrefix);
        }

        // Extract từ tên xe (ví dụ: "Xe chủ" → "Xe", "Xe công ty" → "Xe")
        if (vehicle.name) {
          const name = vehicle.name.trim().toLowerCase();
          // Lấy từ đầu tiên hoặc từ khóa chung
          const words = name.split(/\s+/);
          if (words.length > 0) {
            // Thêm từ đầu tiên (ví dụ: "Xe")
            const firstWord = words[0].charAt(0).toUpperCase() + words[0].slice(1);
            if (firstWord.length > 1) keywords.add(firstWord);
          }

          // Thêm cả tên nếu nó ngắn hoặc có ý nghĩa
          if (name.length <= 20) keywords.add(vehicle.name);
        }

        // Thêm model/brand nếu có
        if (vehicle.model) {
          keywords.add(vehicle.model);
        }

        // Thêm brand nếu có
        if (vehicle.brand) {
          keywords.add(vehicle.brand);
        }
      });
    }
  });

  // Sort theo độ dài rồi alphabet (để keywords ngắn lên trước)
  return Array.from(keywords)
    .sort((a, b) => a.length - b.length || a.localeCompare(b));
}

/**
 * Extract unique service types từ danh sách customers
 */
export function extractServiceTypesFromCustomers(customers = []) {
  const services = new Set();

  customers.forEach((customer) => {
    // Từ service_types array
    if (Array.isArray(customer.service_types)) {
      customer.service_types.forEach((service) => {
        if (service) {
          services.add(service);
        }
      });
    }

    // Từ direct field
    if (customer.last_service_type) {
      services.add(customer.last_service_type);
    }
  });

  return Array.from(services).sort();
}
