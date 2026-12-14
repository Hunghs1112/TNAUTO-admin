# Tính Năng Gửi Thông Báo Tới Nhiều Người - Thiết Kế Chi Tiết

## 1. Tổng Quan Yêu Cầu

Mở rộng chức năng gửi thông báo trên trang admin TNAUTO để:
- **Gửi tới nhiều người** một lúc (không chỉ một người)
- **Lọc nâng cao** theo tiêu chí:
  - Loại xe (ví dụ: Toyota, Honda, BMW)
  - Loại dịch vụ đã sử dụng (ví dụ: Bảo dưỡng, Sửa chữa)
  - Tìm kiếm theo **tên xe** (vì một khách có thể có nhiều xe với tên khác nhau)
- **Xây dựng chi tiết cẩn thận** trước triển khai

## 2. Trạng Thái Hiện Tại

### Frontend (TNAUTO-admin)
- File: `NotificationSendModal.jsx`
- Hiện tại hỗ trợ:
  - Gửi cho **một người** (single mode)
  - Gửi tới **nhiều người được chọn** (multiple mode)
  - Gửi **toàn bộ khách/nhân viên** (broadcast mode)
- **Thiếu**: Các bộ lọc chi tiết

### Backend (TNAUTO-backend)
- Endpoint: `POST /api/app/admin/notifications`
- Hiện tại hỗ trợ:
  - Gửi cho một người (`recipient_id` + `recipient_type`)
  - Gửi toàn bộ (`audience`: customer | employee | all)
- **Thiếu**: Endpoint lọc khách hàng theo tiêu chí

## 3. Thiết Kế Giải Pháp

### 3.1 Backend - Các Endpoint Mới

#### 3.1.1 Lọc Khách Hàng Với Tiêu Chí
```
GET /api/app/admin/customers/filter
Query params:
  - vehicle_type: string (optional) - Loại xe (vd: Toyota)
  - service_type: string (optional) - Loại dịch vụ đã dùng
  - vehicle_name: string (optional) - Tên/biển số xe
  - page: number (default 1)
  - limit: number (default 50)
  - search: string (optional) - Tìm kiếm tên khách hoặc phone

Response:
{
  success: true,
  data: [
    {
      id: 42,
      name: "Nguyễn Văn A",
      phone: "0912345678",
      email: "a@example.com",
      garage_id: 1,
      vehicle_count: 3,
      latest_service_date: "2024-12-01"
    }
  ],
  pagination: {
    total: 150,
    page: 1,
    limit: 50,
    has_more: true
  }
}
```

#### 3.1.2 Lấy Danh Sách Các Loại Xe Và Dịch Vụ
```
GET /api/app/admin/settings/vehicle-types
Response:
{
  success: true,
  data: ["Toyota", "Honda", "BMW", "Audi", ...]
}

GET /api/app/admin/settings/service-types
Response:
{
  success: true,
  data: [
    { id: 1, name: "Bảo dưỡng" },
    { id: 2, name: "Sửa chữa" },
    { id: 3, name: "Thay dầu" },
    ...
  ]
}
```

#### 3.1.3 Mở Rộng Endpoint Gửi Thông Báo
```
POST /api/app/admin/notifications
Body:
{
  recipient_id: 42,              // (cũ) Cho một người
  recipient_type: "customer",    // (cũ)
  recipients: [                  // (MỚI) Cho nhiều người
    { recipient_id: 42, recipient_type: "customer" },
    { recipient_id: 43, recipient_type: "customer" }
  ],
  audience: "customer",          // (cũ) Toàn bộ
  message: "Nội dung",
  title: "Tiêu đề",
  image_url: "...",
  target_screen: "OrderDetail",  // (cũ)
  target_params: {...},
  
  // Dữ liệu gửi nhanh (nếu chọn từ bộ lọc)
  broadcast_filters: {           // (MỚI)
    vehicle_type: "Toyota",
    service_type: "Bảo dưỡng",
    vehicle_name: "Biển số ABC"
  }
}
```

### 3.2 Frontend - Giao Diện UI

#### 3.2.1 Thêm Tab/Section "Gửi Nhanh Theo Bộ Lọc"
Trong `NotificationSendModal.jsx`, thêm mode mới:
- **Mode 1**: "Một người" (hiện tại)
- **Mode 2**: "Chọn nhiều người" (hiện tại)
- **Mode 3**: "Gửi nhanh theo bộ lọc" (MỚI)
- **Mode 4**: "Gửi toàn bộ" (hiện tại)

#### 3.2.2 UI Bộ Lọc "Gửi Nhanh"
```
┌─────────────────────────────────────────┐
│ Cách gửi: [Một người ▼]                  │
│                                          │
│ ┌─ BỘ LỌC NÂNG CAO ─────────────────────┐│
│ │ Loại xe:        [Chọn loại xe]        ││
│ │ Dịch vụ đã dùng: [Chọn dịch vụ]       ││
│ │ Tên/Biển số xe: [Nhập tên]            ││
│ │                                       ││
│ │ [Áp dụng lọc]  [Xóa bộ lọc]          ││
│ │                                       ││
│ │ Số người sẽ nhận: 42 khách            ││
│ │                                       ││
│ │ ┌─ Danh sách khách ─────────────────┐ ││
│ │ │ ☐ Nguyễn Văn A - Toyota (2 xe)    │ ││
│ │ │ ☐ Trần Thị B - Honda (1 xe)       │ ││
│ │ │ ... (paginated, có thể cuộn)      │ ││
│ │ └───────────────────────────────────┘ ││
│ └────────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

#### 3.2.3 Thêm Trường "Tên Xe" vào Bộ Lọc
Trong `NotificationFilters.jsx` hoặc component mới:
```jsx
<input 
  type="text"
  placeholder="Nhập biển số hoặc tên xe"
  value={filters.vehicle_name}
  onChange={(e) => onFiltersChange({...filters, vehicle_name: e.target.value})}
/>
```

### 3.3 Database (Backend)

Các bảng cần thiết (đã có):
- `customers` - Thông tin khách hàng
- `vehicles` - Danh sách xe của khách
- `serviceorders` - Lịch sử dịch vụ
- `services` - Các dịch vụ
- `notifications` - Lịch sử thông báo gửi

**Query để lọc khách**:
```sql
SELECT DISTINCT c.id, c.name, c.phone, c.email, c.garage_id,
  COUNT(DISTINCT v.id) as vehicle_count,
  MAX(so.created_at) as latest_service_date
FROM customers c
LEFT JOIN vehicles v ON c.id = v.customer_id
LEFT JOIN serviceorders so ON c.id = so.customer_id
LEFT JOIN services s ON so.service_id = s.id
WHERE c.garage_id = ?
  AND (? IS NULL OR v.vehicle_type = ?)
  AND (? IS NULL OR s.id = ? OR s.name = ?)
  AND (? IS NULL OR v.license_plate LIKE ? OR v.name LIKE ?)
GROUP BY c.id
LIMIT ? OFFSET ?
```

## 4. Quy Trình Triển Khai

### Phase 1: Backend
1. **Thêm endpoint lọc khách** (`GET /api/app/admin/customers/filter`)
2. **Thêm endpoint danh sách loại xe/dịch vụ** (settings)
3. **Mở rộng endpoint gửi thông báo** để hỗ trợ `recipients` array + `broadcast_filters`
4. **Validation & Error handling**

### Phase 2: Frontend
1. **Thêm UI bộ lọc** vào `NotificationSendModal`
2. **Thêm mode "Gửi nhanh theo bộ lọc"**
3. **Tích hợp API lọc từ backend**
4. **Hiển thị danh sách khách trước khi gửi** (review)

### Phase 3: Testing
1. **Backend**: API test với curl/Postman
2. **Frontend**: Manual test UI
3. **End-to-end**: Gửi thực tế và kiểm tra database

## 5. Lợi Ích

✅ Tiết kiệm thời gian: Không cần chọn từng khách một
✅ Chính xác: Lọc theo tiêu chí cụ thể (loại xe, dịch vụ)
✅ Linh hoạt: Có thể tìm kiếm theo tên xe (vì xe cùng loại nhưng tên khác)
✅ An toàn: Review danh sách trước khi gửi
✅ Backward compatible: Các mode cũ vẫn hoạt động

## 6. Rủi Ro & Giảm Thiểu

| Rủi Ro | Giảm Thiểu |
|--------|-----------|
| Gửi nhầm đối tượng | Hiển thị danh sách xem trước, có nút "Xóa bộ lọc" |
| Gửi trùng lặp | Kiểm tra `recipient_id` trùng trong API |
| Performance (1000+ người) | Pagination, batch insert |
| Dữ liệu không nhất quán (tên xe chưa được fill) | Cho phép để trống, lọc sẽ bỏ qua |

## 7. Prioritize by Value/Effort

**High Value, Low Effort:**
1. Thêm bộ lọc "Loại xe" (vì dữ liệu đã có)
2. Thêm bộ lọc "Tên xe" (tìm kiếm text)

**High Value, Medium Effort:**
3. Lọc theo "Dịch vụ đã dùng"
4. Hiển thị danh sách xem trước

**Medium Value, Medium Effort:**
5. Batch send optimization
6. Audit log

---

**Tới bước tiếp theo**: Bạn muốn tôi bắt đầu từ backend hay frontend? Hay bạn muốn chỉnh sửa thiết kế này trước?
