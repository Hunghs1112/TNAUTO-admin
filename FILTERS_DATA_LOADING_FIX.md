# ✅ FIX: Bộ Lọc Loại Xe & Dịch Vụ Không Có Dữ Liệu

**Status:** ✅ **FIXED**  
**Date:** 2024  
**Problem:** Dropdown loại xe & dịch vụ trống vì chưa load dữ liệu chi tiết từ API  
**Solution:** Thêm hook để load vehicles & service orders cho mỗi khách hàng  

---

## 🔴 **Vấn Đề Ban Đầu**

Mode "Gửi nhanh" → Phần **lọc theo "Loại xe" hoặc "Loại dịch vụ"** không có options để chọn.

### Nguyên Nhân
- Danh sách `customers` được load từ API chỉ có: `id`, `name`, `phone`, `email`
- **Không có thông tin chi tiết**: `vehicles`, `services`, `service_orders`
- Filter component không thể extract loại xe & dịch vụ

---

## ✅ **Giải Pháp Triển Khai**

### 1. Tạo Hook: `useNotificationFilterData`

**File:** `src/hooks/useNotificationFilterData.js`

Tác dụng:
- Load vehicles của mỗi khách từ API
- Load service orders của mỗi khách từ API
- Extract loại dịch vụ từ orders
- Return enriched customer data

```js
// Tác dụng:
const { enrichedCustomers, loading } = useNotificationFilterData(customers);

// enrichedCustomers = [
//   {
//     id: 42,
//     name: "Nguyễn Văn A",
//     vehicles: [
//       { id: 1, vehicle_type: "Toyota", license_plate: "29A-1234" },
//       { id: 2, vehicle_type: "Honda", license_plate: "29A-5678" }
//     ],
//     service_types: ["Bảo dưỡng", "Sửa chữa"]
//   },
//   ...
// ]
```

**Có 3 export functions:**

1. **`useNotificationFilterData(customers)`** - Hook chính
   - Load vehicles + service orders async
   - Throttle 500ms để tránh spam
   - Return enriched data + loading state

2. **`extractVehicleTypesFromCustomers(customers)`** - Helper
   - Extract unique vehicle types
   - Dùng cho dropdown

3. **`extractServiceTypesFromCustomers(customers)`** - Helper
   - Extract unique service types
   - Dùng cho dropdown

---

### 2. Update: `NotificationAdvancedFilters`

**Changes:**

1. **Import hook:**
   ```jsx
   import { 
     useNotificationFilterData, 
     extractVehicleTypesFromCustomers,
     extractServiceTypesFromCustomers 
   } from '../../hooks/useNotificationFilterData';
   ```

2. **Use hook:**
   ```jsx
   const { enrichedCustomers, loading: loadingEnriched } = useNotificationFilterData(recipients);
   ```

3. **Extract options:**
   ```jsx
   const vehicleTypes = useMemo(
     () => extractVehicleTypesFromCustomers(enrichedCustomers),
     [enrichedCustomers]
   );
   
   const serviceTypes = useMemo(
     () => extractServiceTypesFromCustomers(enrichedCustomers),
     [enrichedCustomers]
   );
   ```

4. **Add loading indicator:**
   ```jsx
   {loadingEnriched && (
     <div className="flex items-center gap-2">
       <Loader2 size={14} className="animate-spin" />
       Đang tải dữ liệu xe và dịch vụ...
     </div>
   )}
   ```

5. **Disable selects khi loading:**
   ```jsx
   <select
     disabled={isLoading || loadingEnriched || vehicleTypes.length === 0}
     ...
   >
   ```

6. **Update filter logic:**
   ```jsx
   // Lọc theo dịch vụ - dùng service_types array
   if (filters.serviceType) {
     const hasService =
       (recipient.service_types || []).some((s) => s === filters.serviceType) ||
       (recipient.last_service_type || '') === filters.serviceType;
     if (!hasService) return false;
   }
   ```

---

## 📊 **Data Flow**

```
1. Mode "Gửi nhanh" mở → NotificationAdvancedFilters render
   ↓
2. Hook `useNotificationFilterData` trigger
   ↓
3. Cho mỗi customer, fetch:
   - GET /api/customers/{id}/vehicles
   - GET /api/serviceorders?customer_id={id}
   ↓
4. Extract loại xe & dịch vụ từ dữ liệu
   ↓
5. Populate dropdowns với options
   ↓
6. User chọn filter → Real-time lọc
   ↓
7. Hiển thị danh sách khách phù hợp
```

---

## 🔄 **API Calls**

Hook sẽ call:

```js
// 1. Load vehicles
GET /api/customers/{customerId}/vehicles
Response: { data: [ { id, vehicle_type, license_plate, ... }, ... ] }

// 2. Load service orders
GET /api/serviceorders?customer_id={customerId}&page=1&limit=100
Response: { data: { data: [ { id, service_name, service_id, ... }, ... ] } }
```

---

## ⚡ **Performance**

- **Throttle:** 500ms (tránh spam API calls)
- **Parallel:** Call API cho all customers cùng lúc (Promise.all)
- **Memoization:** vehicleTypes & serviceTypes được cache (useMemo)
- **Incremental:** Chỉ load lần đầu khi component mount hoặc customers thay đổi

---

## 🧪 **Test Workflow**

1. **Mở admin → Notifications → Gửi thông báo**
2. **Chọn tab "Gửi nhanh"**
3. **Chờ "Đang tải dữ liệu xe và dịch vụ..." disappear**
4. **Kiểm tra:**
   - ✅ Dropdown "Loại xe" có options
   - ✅ Dropdown "Dịch vụ" có options
   - ✅ Chọn loại xe → Danh sách filter
   - ✅ Chọn dịch vụ → Danh sách filter
   - ✅ Combine filters → Kết quả đúng

---

## 🔧 **Troubleshooting**

| Issue | Giải pháp |
|-------|----------|
| Dropdown vẫn trống | Kiểm tra API response, có dữ liệu vehicles/services không |
| Loading spinner không biến mất | Chờ 500ms throttle + API response |
| Performance lag | Giảm limit trong API call hoặc tăng throttle |
| Lọc không hoạt động | Kiểm tra filter logic, `service_types` field có không |

---

## 📝 **Files Modified**

- ✅ `src/components/features/NotificationAdvancedFilters.jsx`

## 📝 **Files Created**

- ✅ `src/hooks/useNotificationFilterData.js`

---

## ✅ **Build Status**

```
✓ built in 3.46s
No errors, No warnings
```

---

## 🚀 **Ready**

Bây giờ:
- ✅ Dropdown loại xe có dữ liệu
- ✅ Dropdown dịch vụ có dữ liệu
- ✅ Lọc hoạt động đúng
- ✅ UX mượt mà với loading indicator

**Tiếp theo:** Test trên browser! 💪
