# Refactor UI - Gộp Chế Độ Gửi Thông Báo

## 📊 Trước vs Sau

### Trước (4 Tabs)
```
┌─────────────────────────────────────────────────┐
│ Một người | Chọn nhiều | Gửi nhanh | Gửi toàn bộ │
├─────────────────────────────────────────────────┤
│ Tab 1: Single mode                              │
│ Tab 2: Multiple mode + checkbox list            │
│ Tab 3: Quick mode + filters                     │
│ Tab 4: Broadcast mode                           │
└─────────────────────────────────────────────────┘
```

### Sau (3 Tabs + Gộp Logic)
```
┌─────────────────────────────────────────────────┐
│ Một người | Chọn & Lọc | Gửi toàn bộ            │
├─────────────────────────────────────────────────┤
│ Tab 1: Single mode                              │
│ Tab 2: Advanced mode                            │
│        ├─ Filters (keyword xe, dịch vụ, search)│
│        ├─ Checkbox list (select/all/filtered)  │
│        └─ Preview                               │
│ Tab 3: Broadcast mode                           │
└─────────────────────────────────────────────────┘
```

## ✅ Thay Đổi

### UI/UX
- ❌ Xóa 4 tabs cũ (single, multiple, quick, broadcast)
- ✅ 3 tabs mới: single, advanced, broadcast
- ✅ Gộp "Chọn nhiều" + "Gửi nhanh" thành 1 tab "Chọn & Lọc"
- ✅ Left column: Nội dung thông báo (message, image, target screen)
- ✅ Right column: Chọn người nhận (mode selector + content)
- ✅ Responsive: 2-column trên desktop, 1-column trên mobile

### Logic
- ✅ Thống nhất API call: Tất cả modes dùng `getRecipientsForSending()`
- ✅ Giảm complexity: Không cần `NotificationQuickSendMode`, `NotificationSendModeTabs`
- ✅ Reuse `NotificationAdvancedSendMode`: Chứa filters + checkbox + preview
- ✅ Fallback strategy: Nếu API fail, dùng recipients data

### Backend Impact
- ✅ No breaking changes
- ✅ API endpoint `/filter-data/batch` vẫn hoạt động
- ✅ Existing notification endpoints không thay đổi

## 📁 Components

### Thay Đổi
- 📝 `NotificationSendModal.jsx` - Viết lại UI/logic
- 📝 `NotificationAdvancedSendMode.jsx` - Mới, gộp multiple + quick

### Xóa (Không còn cần)
- ❌ `NotificationSendModeTabs.jsx` - Tabs switcher (giờ inline)
- ❌ `NotificationQuickSendMode.jsx` - Merged vào Advanced
- ❌ `NotificationRecipientPreview.jsx` - Import vào Advanced

### Giữ Lại
- ✅ `NotificationAdvancedFilters.jsx` - Filter component
- ✅ `notificationFilterAPI.js` - API wrapper
- ✅ `useNotificationFilterData.js` - Hook load data

## 🎯 Flow Mới

### Single Mode
```
User select "Một người"
  ↓
Search input + list
  ↓
Click recipient
  ↓
Load vehicles + orders (personalization)
  ↓
Can use tokens: {{vehicle:1}}, {{plate:1}}, etc
```

### Advanced Mode (Gộp Multiple + Quick)
```
User select "Chọn & Lọc"
  ↓
NotificationAdvancedSendMode
  ├─ Filters (keyword, service type, search)
  ├─ Checkbox list (All / Filtered / Selected)
  └─ Preview
  ↓
Get selected recipients
  ↓
API call with recipients array
```

### Broadcast Mode
```
User select "Gửi toàn bộ"
  ↓
Select audience (customers / employees / both)
  ↓
Confirm dialog
  ↓
API call with audience param
```

## 🔧 Backend Optimization

### Batch API Still Works
```
GET /api/push-notifications/filter-data/batch?customer_ids=1,2,3
  ↓
Fetch vehicles + service types in parallel
  ↓
Return enriched data
  ↓
Frontend cache (1 hour)
```

### Notification Send API
```
POST /api/notifications/send

Payload:
{
  "recipients": [
    { "recipient_id": 1, "recipient_type": "customer" },
    { "recipient_id": 2, "recipient_type": "customer" }
  ],
  "message": "...",
  "image_url": "...",
  "target_screen": "..."
}
```

## 🚀 Performance Impact

### Before
- 4 separate mode components
- More complex state management
- More code to maintain

### After
- 1 unified modal + 3 simple mode renders
- Cleaner state management
- Less code, easier to maintain
- Same API performance (batch endpoint still there)

## 📋 Test Checklist

- [ ] Single mode: Search, select, load personalization
- [ ] Advanced mode: Filters work, checkbox toggle, select all, preview
- [ ] Broadcast mode: Select audience, send
- [ ] API: Batch fetch data for filters
- [ ] API: Send notification with recipients array
- [ ] Fallback: If batch API fails, use recipients data
- [ ] Mobile: UI responsive on small screens
- [ ] Validation: All required fields checked
- [ ] Loading states: Show spinners during send
- [ ] Error handling: Show error messages

## 📝 Migration Notes

### For Users
- UI looks more organized
- Same functionality, just grouped better
- Faster because "Chọn & Lọc" = "Chọn nhiều" + "Gửi nhanh" combined

### For Developers
- Simpler codebase
- Fewer components to maintain
- Clearer logic flow
- Same backend contracts

## 🎨 Design

- Left column (3/5): Nội dung (message + image + target)
- Right column (2/5): Người nhận (mode + recipients)
- Consistent colors: [#c37b1e] for highlights
- Responsive: stacks on mobile

## ✨ Future Improvements

- Add "Save as template" for messages
- Add "Schedule send" for future delivery
- Add "Tracking" to see delivery status
- Add "A/B testing" to compare messages
- Add "Smart suggestions" for recipients (based on history)
