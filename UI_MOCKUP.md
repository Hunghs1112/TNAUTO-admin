# 🎨 UI/UX Mockup - Chức Năng Gửi Thông Báo Nâng Cao

## Màn Hình Chính: Gửi Thông Báo

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                           📧 Gửi Thông Báo                          [✕]     ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  ┌────────────────────────────────────────────────────────────────────────┐ ║
║  │ 📋 Chọn cách gửi                                                       │ ║
║  │                                                                        │ ║
║  │  [👤 Một người] [👥 Chọn nhiều] [⚡ Gửi nhanh] [📢 Gửi toàn bộ]      │ ║
║  │                                                                        │ ║
║  └────────────────────────────────────────────────────────────────────────┘ ║
║                                                                              ║
║  ┌─────────────────────────────────────────────────────────────────────────┐ ║
║  │ ⚡ Bộ Lọc Nâng Cao  [1]                              [Mở rộng ▼]       │ ║
║  │                                                                        │ ║
║  │ ┌──────────────────────────────────────────────────────────────────┐  │ ║
║  │ │ 🔍 Tìm kiếm khách hàng                                          │  │ ║
║  │ │ [Nhập tên, số điện thoại hoặc email...                          ] │  │ ║
║  │ │                                                                  │  │ ║
║  │ │ ┌──────────────────────┐  ┌──────────────────────┐             │  │ ║
║  │ │ │ Loại xe              │  │ Dịch vụ đã sử dụng   │             │  │ ║
║  │ │ │ [Chọn loại xe ▼]     │  │ [Chọn dịch vụ ▼]     │             │  │ ║
║  │ │ │ - Tất cả loại xe     │  │ - Tất cả dịch vụ     │             │  │ ║
║  │ │ │ - Toyota             │  │ - Bảo dưỡng          │             │  │ ║
║  │ │ │ - Honda              │  │ - Sửa chữa           │             │  │ ║
║  │ │ │ - BMW                │  │ - Thay dầu           │             │  │ ║
║  │ │ └──────────────────────┘  └──────────────────────┘             │  │ ║
║  │ │                                                                  │  │ ║
║  │ │ Tên hoặc biển số xe                                            │  │ ║
║  │ │ [Ví dụ: 29A-1234 hoặc Xe chủ...                              ] │  │ ║
║  │ │                                                                  │  │ ║
║  │ │ [🗑️ Xóa bộ lọc]                                                │  │ ║
║  │ └──────────────────────────────────────────────────────────────────┘  │ ║
║  │                                                                        │ ║
║  │ ┌──────────────────────────────────────────────────────────────────┐  │ ║
║  │ │ 👥 KHÁCH SẼ NHẬN THÔNG BÁO: 42  │  1 bộ lọc đang hoạt động    │  │ ║
║  │ │ (120 khách tổng cộng)            │  78 khách bị lọc ra        │  │ ║
║  │ └──────────────────────────────────────────────────────────────────┘  │ ║
║  │                                                                        │ ║
║  └─────────────────────────────────────────────────────────────────────────┘ ║
║                                                                              ║
║  ┌──────────────────────────── XEM TRƯỚC DANH SÁCH ─────────────────────┐  ║
║  │ 👤 Danh sách nhận (42)                                      [Ẩn danh sách]│  ║
║  │                                                                     │  ║
║  │ ┌───────────────────────────────────────────────────────────────┐  │  ║
║  │ │ 👤 Khách hàng (42)                                           │  │  ║
║  │ │                                                              │  │  ║
║  │ │ ✓ Nguyễn Văn A                              #42             │  │  ║
║  │ │   0912345678 · a@example.com                                │  │  ║
║  │ │   🚗 29A-1234 · Toyota Camry, 29A-5678 · Honda Accord       │  │  ║
║  │ │                                                              │  │  ║
║  │ │ ✓ Trần Thị B                              #43              │  │  ║
║  │ │   0987654321 · b@example.com                                │  │  ║
║  │ │   🚗 29B-1234 · BMW 3-Series                               │  │  ║
║  │ │                                                              │  │  ║
║  │ │ ✓ Lê Văn C                                #44              │  │  ║
║  │ │   0898765432 · c@example.com                                │  │  ║
║  │ │   🚗 Xe #101, Xe #102                                       │  │  ║
║  │ │                                                              │  │  ║
║  │ │ [scrollable - hiển thị tối đa 20 items, scroll để xem thêm] │  │  ║
║  │ │                                                              │  │  ║
║  │ └───────────────────────────────────────────────────────────────┘  │  ║
║  │ Sẽ gửi đến 42 người                                                │  ║
║  │                                                                     │  ║
║  └──────────────────────────────────────────────────────────────────────┘  ║
║                                                                              ║
║  ┌──────────────────────────── NỘI DUNG THÔNG BÁO ──────────────────────┐  ║
║  │ 📨 Nội Dung Thông Báo                                               │  ║
║  │                                                                     │  ║
║  │ Tiêu đề thông báo: [Thông báo mới                                 ] │  ║
║  │                                                                     │  ║
║  │ Nội dung *:                                                        │  ║
║  │ ┌──────────────────────────────────────────────────────────────┐  │  ║
║  │ │ Xin chào {{name}}, dịch vụ bảo dưỡng cho xe {{vehicle:1}}  │  │  ║
║  │ │ {{plate:1}} của bạn sắp hết hạn. Vui lòng liên hệ chúng tôi│  │  ║
║  │ │ để đặt lịch bảo dưỡng sớm nhất.                              │  │  ║
║  │ └──────────────────────────────────────────────────────────────┘  │  ║
║  │ 125/500                                                             │  ║
║  │                                                                     │  ║
║  │ 🖼️ Hình ảnh (tùy chọn):                                             │  ║
║  │ [Chọn file hoặc dán URL] [Xóa]                                     │  ║
║  │                                                                     │  ║
║  └──────────────────────────────────────────────────────────────────────┘  ║
║                                                                              ║
║  ┌────────────────────────────────────────────────────────────────────────┐ ║
║  │                                                                        │ ║
║  │                                 [Hủy]  [📧 Gửi (42)]                 │ ║
║  │                                                                        │ ║
║  └────────────────────────────────────────────────────────────────────────┘ ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

---

## Bộ Lọc Nâng Cao - Chi Tiết

### State 1: Collapsed
```
┌─────────────────────────────────────────────────┐
│ 🔍 Bộ Lọc Nâng Cao  [1]  [Mở rộng ▼]            │
└─────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────┐
│ 👥 Khách sẽ nhận: 42 / 120 khách               │
└─────────────────────────────────────────────────┘
```

### State 2: Expanded (Với Filter Active)
```
┌────────────────────────────────────────────────────────┐
│ 🔍 Bộ Lọc Nâng Cao  [1]  [Ẩn ▲]                       │
├────────────────────────────────────────────────────────┤
│ 🔍 Tìm kiếm khách hàng                               │
│ [Nhập tên, số điện thoại hoặc email...             ] │
│                                                      │
│ ┌──────────────────────┐  ┌──────────────────────┐  │
│ │ Loại xe              │  │ Dịch vụ đã sử dụng   │  │
│ │ [Toyota          ▼]  │  │ [Bảo dưỡng       ▼]  │  │
│ └──────────────────────┘  └──────────────────────┘  │
│                                                      │
│ Tên hoặc biển số xe                                 │
│ [Nhập tên xe...                                   ] │
│                                                      │
│ [🗑️ Xóa bộ lọc]                                    │
├────────────────────────────────────────────────────────┤
│ ⚠️ Không có khách nào phù hợp với bộ lọc            │
│    Vui lòng điều chỉnh lại.                        │
└────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────┐
│ 👥 Khách sẽ nhận: 0 / 120 khách  │ 1 bộ lọc hoạt động │
│                                   │ 120 khách bị lọc   │
└────────────────────────────────────────────────────────┘
```

---

## Mode Tabs - Switcher

```
Chọn cách gửi:

[👤 Một người] [👥 Chọn nhiều] [⚡ Gửi nhanh] [📢 Gửi toàn bộ]
  (giữ nguyên)   (giữ nguyên)      (MỚI) ✨   (giữ nguyên)
  
Khi click "Gửi nhanh":
├─ Hiển thị NotificationAdvancedFilters
├─ Hiển thị NotificationRecipientPreview
├─ Cho phép người dùng lọc nâng cao
└─ Update "số khách sẽ nhận" real-time
```

---

## Recipient Preview - Chi Tiết

```
┌──────────────────────────────────────────────────────────┐
│ 👥 Xem trước danh sách nhận (42)                        │
├──────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────────────────────┐  │
│ │ 👤 Khách hàng (42)                                 │  │
│ │                                                    │  │
│ │ ✓ Nguyễn Văn A                        #42          │  │
│ │   0912345678 · a@example.com                       │  │
│ │   🚗 29A-1234 · Toyota Camry, 29A-5678 · Honda    │  │
│ │                                                    │  │
│ │ ✓ Trần Thị B                         #43           │  │
│ │   0987654321 · b@example.com                       │  │
│ │   🚗 29B-1234 · BMW 3 Series                       │  │
│ │                                                    │  │
│ │ ✓ Lê Văn C                           #44           │  │
│ │   0898765432                                       │  │
│ │   🚗 Xe chủ, Xe công ty                            │  │
│ │                                                    │  │
│ │ [scrollable - hover on item → show checkmark]     │  │
│ │                                                    │  │
│ └────────────────────────────────────────────────────┘  │
│ Sẽ gửi thông báo tới 42 người                         │
└──────────────────────────────────────────────────────────┘
```

---

## Color Scheme

```
Màu sắc sử dụng:

🟦 Background:    slate-900 (#0f172a)
🟩 Card:          slate-800 (#1e293b)
🟪 Border:        slate-700 (#334155)
🟨 Accent:        #c37b1e (Orange/Bronze)
🟡 Text-Accent:   #eecd7e (Gold)
⚪ Text-Primary:  #f1f5f9 (Slate-100)
🔘 Text-Secondary: #cbd5e1 (Slate-300)
🔴 Error:         #ef4444
🟢 Success:       #22c55e
```

---

## Responsive Behavior

```
📱 Mobile (< 768px):
├─ Tab switcher: Horizontal scroll
├─ Filter grid: 1 column
├─ Preview: 250px max-height
└─ Full-width buttons

💻 Tablet (768px - 1024px):
├─ Tab switcher: Normal
├─ Filter grid: 2 columns
├─ Preview: 350px max-height
└─ Flexible layout

🖥️ Desktop (> 1024px):
├─ Tab switcher: Normal
├─ Filter grid: 2 columns
├─ Preview: 400px max-height
└─ Optimal layout
```

---

## Interaction Flow - Scenario "Gửi Nhanh"

```
Step 1: Select Mode
   User clicks [⚡ Gửi nhanh]
   ↓
Step 2: See Filters
   NotificationAdvancedFilters appears
   Show vehicle types: Toyota, Honda, BMW, ...
   Show service types: Bảo dưỡng, Sửa chữa, ...
   ↓
Step 3: Apply Filters
   User selects: vehicleType = "Toyota"
   Real-time filter: 42 khách → 28 khách
   ↓
Step 4: Preview List
   User clicks [👁️ Xem danh sách]
   NotificationRecipientPreview appears
   Shows: 28 Toyota owners with details
   ↓
Step 5: Compose Message
   User enters message
   ↓
Step 6: Send
   User clicks [📧 Gửi (28)]
   API call: notificationsAPI.send({
     recipients: [
       {recipient_id: 42, recipient_type: "customer"},
       {recipient_id: 43, recipient_type: "customer"},
       ...
     ],
     message: "...",
     ...
   })
   ↓
Step 7: Success
   Toast: "Đã gửi 28/28; không có thất bại"
   Form resets
```

---

## Error States

### Error 1: No Recipients Match Filter
```
┌──────────────────────────────────────────────────┐
│ ⚠️ Không có khách nào phù hợp với bộ lọc        │
│    Vui lòng điều chỉnh lại.                    │
└──────────────────────────────────────────────────┘
```

### Error 2: No Message Entered
```
┌──────────────────────────────────────────────────┐
│ ⚠️ Vui lòng nhập nội dung thông báo            │
└──────────────────────────────────────────────────┘
```

### Error 3: API Error
```
┌──────────────────────────────────────────────────┐
│ ❌ Không thể gửi thông báo                      │
│    Lỗi: Lỗi mạng. Vui lòng thử lại.           │
└──────────────────────────────────────────────────┘
```

---

## Success State

```
┌──────────────────────────────────────────────────┐
│ ✅ Đã gửi 28/28; không có thất bại              │
│                                                 │
│ Thông báo đã gửi thành công tới khách hàng     │
└──────────────────────────────────────────────────┘

[Form resets, modal có thể đóng hoặc refresh]
```

---

## Tips & Help Text

```
Collapsible help sections:

💡 Mẹo:
   - Chọn "Gửi nhanh" để lọc khách theo tiêu chí
   - Có thể kết hợp nhiều bộ lọc
   - Xem danh sách trước khi gửi
   - Mỗi bộ lọc giảm danh sách tương ứng

ℹ️ Thông tin:
   - Khác biệt giữa 4 mode
   - Cách sử dụng bộ lọc
   - Tips gửi thành công
```

---

Đây là mockup UI/UX chi tiết. Hãy sử dụng nó làm reference khi tích hợp components!
