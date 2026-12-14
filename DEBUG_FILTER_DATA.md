# Debug - Bộ lọc Thông báo Không Hiển Thị Dữ Liệu

## Vấn đề
- Dropdown "Keyword xe" trống
- Dropdown "Dịch vụ" trống
- Input "Tên hoặc biển số xe" không tìm thấy gì

## Nguyên nhân

Có 3 khả năng:

### 1. **API Batch Endpoint Chưa Chạy**

Backend endpoint `/api/push-notifications/filter-data/batch` có thể chưa được deploy hoặc bị lỗi.

**Kiểm tra:**
```bash
# Test trực tiếp (thay YOUR_TOKEN bằng token thực)
curl -X GET "http://localhost:5000/api/push-notifications/filter-data/batch?customer_ids=1,2,3" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

**Nếu 404 hoặc 401:** 
- Backend chưa có route
- Token không hợp lệ

**Nếu 500:**
- Lỗi database query - xem backend logs

---

### 2. **Frontend Không Gọi API (Fallback Mode)**

Nếu API fail, frontend tự động fallback - nhưng nó cần dữ liệu từ `recipients.vehicles` và `recipients.service_types`.

**Kiểm tra Chrome DevTools:**

```javascript
// Mở Console, dán code này:
console.log('Recipients dữ liệu:', window.debugRecipients); // Kiểm tra xem có vehicles không
```

**Nếu `recipients` không có `vehicles`:**
- Khách hàng không có vehicles trong database
- hoặc API tải khách hàng không populate vehicles

---

### 3. **Extraction Functions Không Hoạt Động**

Dù có dữ liệu vehicles, `extractVehicleKeywordsFromCustomers()` có thể không extract keywords đúng.

**Kiểm tra:** Mở DevTools → Console, dán:

```javascript
import { extractVehicleKeywordsFromCustomers } from './src/hooks/useNotificationFilterData.js';

const testData = [
  {
    id: 1,
    vehicles: [
      { name: "Xe chủ", license_plate: "29A-1234", model: "CR-V", brand: "Honda" }
    ]
  }
];

console.log('Keywords:', extractVehicleKeywordsFromCustomers(testData));
// Nên in: ['29A', 'Xe', 'Xe chủ', 'CR-V', 'Honda']
```

---

## Cách Debug Step-by-Step

### Step 1: Kiểm tra Backend Logs

Thêm logging vào backend controller (đã có):

```javascript
console.log('[getBatchFilterData] Request:', { customer_ids, limit, garageId });
console.log('[getBatchFilterData] Parsed IDs:', ids);
console.log('[getBatchFilterData] Vehicles fetched:', vehiclesData?.length || 0);
```

Chạy backend và xem console:
```bash
# Terminal backend
npm run dev
# Hoặc nếu dùng nodemon:
npm start
```

### Step 2: Kiểm tra Frontend Network

**DevTools → Network Tab:**

1. Click "Mở rộng" bộ lọc
2. Tìm request tới `/filter-data/batch`
3. Xem response:
   - **Success?** `success: true` và `data` có dữ liệu?
   - **Error?** Xem `error` message
   - **404?** Route chưa được register

### Step 3: Kiểm tra Cache

Frontend dùng in-memory cache. Nếu trang được refresh, cache bị xóa.

```javascript
// Console:
// Kiểm tra xem cache có dữ liệu không (1 giờ TTL)
console.log('Cache size:', FILTER_DATA_CACHE.size);
```

### Step 4: Test Với Dummy Data

Nếu API fail, frontend fallback sang `recipients` - nhưng `recipients` phải có vehicles.

Hãy thêm dummy vehicles vào test customers:

```javascript
const testCustomer = {
  id: 1,
  name: "Test Customer",
  vehicles: [
    { id: 1, name: "Xe chủ", license_plate: "29A-1234", model: "CR-V", brand: "Honda" }
  ],
  service_types: ["Bảo dưỡng", "Sửa chữa"]
};
```

---

## Giải pháp Nhanh

### Nếu API không hoạt động, dùng fallback:

Frontend sẽ tự extract keywords từ `recipients` data - nhưng cần vehicles:

```javascript
// Thêm vào NotificationAdvancedFilters.jsx
useEffect(() => {
  if (enrichedCustomers.length === 0 && recipients.length > 0) {
    console.warn('[Filter] enrichedCustomers trống, dùng recipients');
    // Frontend tự động fallback
  }
}, [enrichedCustomers, recipients]);
```

### Nếu vehicles trống:

Kiểm tra database:
```sql
-- Database
SELECT c.id, c.name, v.name, v.license_plate 
FROM customers c
LEFT JOIN vehicles v ON v.customer_id = c.id
WHERE c.id IN (1,2,3)
LIMIT 100;
```

Nếu không có row vehicles → khách hàng không có vehicles → dropdown trống (bình thường)

---

## Checklist Deployment

- [ ] Backend `src/controllers/notificationFilterDataController.js` deployed
- [ ] Backend `src/routes/pushNotification.js` updated (thêm 2 routes)
- [ ] Frontend `src/hooks/useNotificationFilterData.js` updated
- [ ] Frontend `src/services/notificationFilterAPI.js` deployed
- [ ] Frontend `src/components/features/NotificationAdvancedFilters.jsx` updated
- [ ] Backend logging xem có error gì không
- [ ] Browser DevTools Network tab xem API requests

---

## Logs Để Xem

**Backend:**
```
[getBatchFilterData] Request: { customer_ids, limit, garageId }
[getBatchFilterData] Parsed IDs: [...]
[getBatchFilterData] Starting parallel queries...
[getBatchFilterData] Customers fetched: X
[getBatchFilterData] Vehicles fetched: Y
[getBatchFilterData] Service orders fetched: Z
[getBatchFilterData] Response prepared: { count, withVehicles }
```

**Frontend Console:**
```
[NotificationAdvancedFilters] Functions imported: {...}
[NotificationAdvancedFilters] vehicleKeywords - dataToUse: {...}
[NotificationAdvancedFilters] serviceTypes - dataToUse: {...}
```

---

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| "Không xác định được gara từ token" | 401 error | Kiểm tra token trong header |
| "customer_ids là bắt buộc" | Query param thiếu | Frontend phải gửi ?customer_ids=1,2,3 |
| Dropdown trống nhưng có logs | Extraction logic fail | Check `extractVehicleKeywordsFromCustomers` |
| API 500 error | Database query fail | Xem backend error log |
| Lần 1 chậm, lần 2 chậy vẫn | Cache không hoạt động | Check useEffect dependencies |

---

## Contact

Nếu vẫn không hoạt động, cung cấp:
1. Backend error logs
2. Frontend console logs
3. Network tab response (API request/response)
4. Danh sách customer IDs test
5. Database query result
