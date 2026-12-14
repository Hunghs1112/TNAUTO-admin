# Fix - Dropdown Filter Hiển Thị Dữ Liệu

## Vấn đề
- Dropdown "Keyword xe" trống
- Dropdown "Dịch vụ đã sử dụng" trống
- Không thể chọn filter gì

## Nguyên Nhân

Component `NotificationAdvancedSendMode` nhận `recipients` nhưng **recipients không có `vehicles` và `service_types` fields**.

```javascript
// Before - recipients không có dữ liệu xe
{
  id: 1,
  name: "Khách 1",
  phone: "0912345678"
  // ❌ Không có vehicles
  // ❌ Không có service_types
}
```

Nên khi `NotificationAdvancedFilters` cố extract keywords, nó không tìm thấy gì → dropdown trống.

## Giải Pháp

### 1. Component Tự Load Dữ Liệu
```javascript
useEffect(() => {
  // 1. Lấy danh sách customer IDs từ recipients
  const customerIds = recipients.map(r => r.id);
  
  // 2. Call batch API để fetch vehicles + service_types
  const result = await getBatchFilterData(customerIds, 100);
  
  // 3. Lưu enriched data
  setEnrichedRecipients(result.data);
}, [recipients]);
```

### 2. Dùng Enriched Data Trong Filter

**Before:**
```javascript
const filteredByFilter = useMemo(() => {
  return recipients.filter(r => {
    // ❌ recipients không có vehicles
    if (r.vehicles.some(...)) // → error
  });
}, [recipients]);
```

**After:**
```javascript
const filteredByFilter = useMemo(() => {
  const dataToFilter = enrichedRecipients.length > 0 ? enrichedRecipients : recipients;
  return dataToFilter.filter(r => {
    // ✅ enrichedRecipients có vehicles
    if (r.vehicles.some(...)) // → OK
  });
}, [enrichedRecipients, recipients]);
```

### 3. Pass Enriched Data Vào Filter Component

```javascript
<NotificationAdvancedFilters
  recipients={enrichedRecipients.length > 0 ? enrichedRecipients : recipients}
  // ✅ Giờ NotificationAdvancedFilters nhận dữ liệu complete
  onFilterChange={(newFilters, filtered) => {
    setFilters(newFilters);
  }}
/>
```

## Flow Mới

```
User click "Chọn & Lọc"
  ↓
NotificationAdvancedSendMode mounts
  ↓
useEffect runs:
  - Extract customer IDs: [1, 2, 3, ...]
  - Call getBatchFilterData(ids)
  - API returns enriched data with vehicles + service_types
  - Save to state: setEnrichedRecipients(result.data)
  ↓
NotificationAdvancedFilters renders:
  - Receives enrichedRecipients (with vehicles + service_types)
  - extractVehicleKeywordsFromCustomers(enrichedRecipients)
  - extractServiceTypesFromCustomers(enrichedRecipients)
  - ✅ Dropdown now has keywords + service types
  ↓
User can select filter options!
```

## Dữ Liệu Trước vs Sau

### Before (Không Load)
```javascript
recipients = [
  {
    id: 1,
    name: "Khách 1",
    phone: "0912345678"
  }
]
// ❌ Dropdown trống
```

### After (Load via API)
```javascript
enrichedRecipients = [
  {
    id: 1,
    name: "Khách 1",
    phone: "0912345678",
    vehicles: [
      {
        id: 10,
        name: "Xe chủ",
        license_plate: "29A-1234",
        model: "CR-V",
        brand: "Honda"
      }
    ],
    service_types: ["Bảo dưỡng", "Sửa chữa"]
  }
]
// ✅ Dropdown có: 29A, Xe chủ, CR-V, Honda, Bảo dưỡng, Sửa chữa
```

## Logging

Frontend console sẽ show:
```
[AdvancedSendMode] Loading enriched data for 50 customers
[AdvancedSendMode] Enriched data loaded: {
  count: 50,
  withVehicles: 45,
  withServices: 48,
  sample: {...}
}
```

## Performance

- **Lần 1:** Load từ API batch → 2-3 giây
- **Lần 2:** Load từ cache → 50ms
- **UI:** Responsive, dropdowns have data

## Test

1. Click "Chọn & Lọc" mode
2. Wait cho "Đang tải dữ liệu xe và dịch vụ..." disappear
3. Dropdown "Keyword xe" should have options
4. Dropdown "Dịch vụ đã sử dụng" should have options
5. Select filter → danh sách filter được

## Files Changed

- 📝 `NotificationAdvancedSendMode.jsx` - Add useEffect to load enriched data, use enriched data in filter

## Why This Works

1. **API có dữ liệu** - Backend batch endpoint trả về vehicles + service_types
2. **Component tự load** - Không phụ thuộc parent component load dữ liệu
3. **Cache hoạt động** - Lần 2 nhanh hơn vì cache 1 hour
4. **Fallback** - Nếu API fail, dùng recipients data (trống nhưng không crash)
5. **Responsive** - Loading spinner hiển thị khi đang fetch

## Cải Tiến Tiếp Theo

- [ ] Add retry logic nếu API fail
- [ ] Show error message nếu không thể load dữ liệu
- [ ] Optimize: Chỉ load những customers không có cache
- [ ] Show số lượng vehicles/services loaded
