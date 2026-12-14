# Hướng Dẫn Sử Dụng - Gửi Thông Báo

## 🎯 Giao Diện Mới

Modal được chia thành 2 cột:
- **Left (3/5):** Nội dung thông báo
- **Right (2/5):** Chọn người nhận

## 📝 Phần Left - Nội Dung Thông Báo

### 1. Nội Dung Thông Báo
```
Nhập nội dung vào ô text
- Hỗ trợ markdown cơ bản
- Có thể dùng tokens: {{vehicle:1}}, {{plate:1}} (chỉ single mode)
```

### 2. Thêm Ảnh (Tùy Chọn)
```
Click "Thêm ảnh"
  ↓
Upload ảnh từ máy
  ↓
Hiển thị kèm theo thông báo
```

### 3. Màn Hình Đích (Tùy Chọn)
```
Chọn từ dropdown
  ↓
Nếu cần chọn đối tượng (xe, dịch vụ, etc)
  ↓
Click picker, chọn đối tượng
```

## 👥 Phần Right - Chọn Người Nhận

### 3 Chế Độ

#### Mode 1: Một Người
```
1. Click "Một người"
   ↓
2. Nhập tên/SĐT/email vào search
   ↓
3. Click người cần gửi từ danh sách
   ↓
4. Danh sách xe + dịch vụ tự load
   ↓
5. Có thể dùng tokens: {{vehicle:1}}
```

**Ưu điểm:**
- Có thể cá nhân hóa (personalization)
- Tối ưu cho gửi 1 người

**Nhược điểm:**
- Chỉ gửi 1 người

**Ví dụ:**
```
Nội dung: "Xe {{plate:1}} của bạn sắp hết bảo hiểm"
Khi gửi → "Xe 29A-1234 của bạn sắp hết bảo hiểm"
```

---

#### Mode 2: Chọn & Lọc (Advanced)
```
1. Click "Chọn & Lọc"
   ↓
2. Dùng Bộ Lọc:
   • Tìm kiếm: Nhập tên/SĐT/email
   • Keyword xe: Chọn từ dropdown (xe, biển số, hãng)
   • Dịch vụ: Chọn từ dropdown (bảo dưỡng, sửa chữa)
   • Tên xe: Tìm kiếm theo tên/biển số
   ↓
3. Chọn Khách:
   • "Tất cả" - Gửi tới tất cả 50 khách
   • "Đã lọc" - Gửi tới những khách thỏa filter
   • "Chọn hết lọc" - Tick checkbox tất cả
   • "Bỏ chọn" - Uncheck tất cả
   ↓
4. Xem Danh Sách:
   • Có thể tick/untick từng khách
   • Hoặc dùng nút "Chọn hết lọc"
   ↓
5. Click "Xem danh sách" để preview
```

**Ưu điểm:**
- Chọn nhiều người cùng lúc
- Lọc theo tiêu chí (xe, dịch vụ)
- Linh hoạt - có thể deselect người cụ thể
- Tối ưu nhất

**Nhược điểm:**
- Không có personalization tokens

**Ví dụ Workflow:**
```
1. Filter: Keyword = "Honda"
   → Hiện 15 khách có xe Honda
   
2. Filter: Dịch vụ = "Bảo dưỡng"
   → Hiện 8 khách có Honda + đã sử dụng bảo dưỡng
   
3. Click "Chọn hết lọc"
   → Select 8 khách
   
4. Deselect "Khách 3" (vì không muốn gửi)
   → Lúc này 7 khách được chọn
   
5. Click Gửi
   → Gửi tới 7 khách
```

---

#### Mode 3: Gửi Toàn Bộ (Broadcast)
```
1. Click "Gửi toàn bộ"
   ↓
2. Chọn đối tượng:
   • Tất cả khách hàng
   • Tất cả nhân viên
   • Khách hàng & Nhân viên
   ↓
3. Confirm dialog
   ↓
4. Gửi
```

**Ưu điểm:**
- 1 click gửi hết
- Nhanh

**Nhược điểm:**
- Gửi tất cả, không lọc được
- Không có personalization

---

## 🔄 Luồng Gửi Thông Báo

### Step 1: Viết Nội Dung
```
📝 Nội Dung Thông Báo
├─ Textarea (nội dung)
├─ Upload ảnh (nếu muốn)
└─ Chọn target screen (nếu muốn)
```

### Step 2: Chọn Người Nhận
```
👥 Chọn Người Nhận
├─ Tab 1: Một người (single)
├─ Tab 2: Chọn & Lọc (advanced)
└─ Tab 3: Gửi toàn bộ (broadcast)
```

### Step 3: Review
```
Sẽ gửi đến:
├─ 1 người (single)
├─ 25 người (advanced)
└─ Toàn bộ khách (broadcast)
```

### Step 4: Gửi
```
Click nút "Gửi Thông Báo"
  ↓
API call
  ↓
Show result: "Đã gửi X/Y"
```

---

## ⚡ Mẹo & Trik

### Tìm Kiếm Nhanh
```
Search: "29A"
  → Hiện tất cả khách có biển số chứa "29A"
  
Search: "Phạm"
  → Hiện tất cả khách tên chứa "Phạm"
```

### Lọc Nâng Cao
```
Scenario 1: Gửi tới khách có Honda
  → Filter: Keyword xe = "Honda"
  → Nút: "Chọn hết lọc"
  → Send

Scenario 2: Gửi tới khách đã sử dụng bảo dưỡng
  → Filter: Dịch vụ = "Bảo dưỡng"
  → Nút: "Chọn hết lọc"
  → Send

Scenario 3: Gửi tới khách TP.HCM có Toyota + chưa thanh toán
  → Filter: Search = "TP.HCM"
  → Filter: Keyword = "Toyota"
  → Manual select những khách chưa thanh toán
  → Send
```

### Personalization (Chỉ Single Mode)
```
Để sử dụng tokens:
1. Click "Một người"
2. Chọn khách
3. Viết nội dung với tokens:
   {{vehicle:1}} → "Xe chủ"
   {{plate:1}} → "29A-1234"
   {{service:1}} → "Bảo dưỡng"
   {{order:1}} → "Đơn #123"
```

---

## ⚠️ Validation & Error

### Lỗi Thường Gặp

| Lỗi | Nguyên Nhân | Cách Sửa |
|-----|-----------|---------|
| "Vui lòng chọn người nhận" | Không chọn ai | Chọn người từ list |
| "Vui lòng nhập nội dung" | Nội dung trống | Viết nội dung |
| "Dữ liệu xe chỉ dùng được khi gửi cho một khách" | Dùng {{vehicle:1}} ở advanced mode | Chỉ dùng tokens ở single mode |
| "Vui lòng chọn đối tượng" | Target screen yêu cầu picker | Click picker, chọn đối tượng |

---

## 📊 Performance

| Mode | Tốc độ | Số Người |
|------|--------|---------|
| Single | ⚡⚡⚡ Siêu nhanh | 1 |
| Advanced | ⚡⚡ Nhanh | 1-100+ |
| Broadcast | ⚡ Chậm hơn | Tất cả |

---

## 🔐 Quyền Hạn

- Chỉ **Admin gara** mới có quyền gửi thông báo
- Mỗi gara chỉ có thể gửi tới khách/nhân viên của gara đó
- Backend validate quyền trước khi gửi

---

## 📱 Mobile

- Giao diện auto stack thành 1 cột
- Tất cả functionality vẫn hoạt động
- Danh sách scroll được

---

## 🆘 Hỗ Trợ

Nếu có issue:
1. Kiểm tra xem API có trả về dữ liệu không (DevTools)
2. Xem console logs: `[NotificationAdvancedFilters]`
3. Kiểm tra filter data có được load không
4. Reload trang rồi thử lại
