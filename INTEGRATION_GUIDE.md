# Hướng Dẫn Tích Hợp Chức Năng Gửi Thông Báo Nâng Cao

## 📋 Tổng Quan

Đã tạo 4 component mới để nâng cấp giao diện gửi thông báo:

1. **NotificationAdvancedFilters** - Bộ lọc nâng cao (loại xe, dịch vụ, tên xe, tìm kiếm)
2. **NotificationRecipientPreview** - Xem trước danh sách khách sẽ nhận
3. **NotificationQuickSendMode** - Mode "Gửi nhanh" tích hợp bộ lọc
4. **NotificationSendModeTabs** - Tab switcher giữa các mode gửi

## 🎯 Components

### 1. NotificationAdvancedFilters
**File:** `src/components/features/NotificationAdvancedFilters.jsx`

**Props:**
- `recipients` (Array) - Danh sách khách hàng/nhân viên
- `onFilterChange` (Function) - Callback khi bộ lọc thay đổi
- `isLoading` (Boolean) - Loading state
- `recipientType` (String) - Loại người nhận (customer/employee)

**Cách dùng:**
```jsx
<NotificationAdvancedFilters
  recipients={customers}
  onFilterChange={(filters, filtered) => {
    setAppliedFilters(filters);
    setFilteredRecipients(filtered);
  }}
  isLoading={loading}
  recipientType="customer"
/>
```

**Features:**
- Lọc theo tìm kiếm (tên, phone, email)
- Lọc theo loại xe
- Lọc theo tên/biển số xe
- Lọc theo dịch vụ đã sử dụng
- Collapsible UI tiết kiệm không gian
- Hiển thị số bộ lọc đang hoạt động
- Warning khi không có khách nào phù hợp

### 2. NotificationRecipientPreview
**File:** `src/components/features/NotificationRecipientPreview.jsx`

**Props:**
- `recipients` (Array) - Danh sách khách sẽ hiển thị
- `isLoading` (Boolean) - Loading state
- `maxHeight` (String) - Chiều cao tối đa của list (default: 300px)

**Cách dùng:**
```jsx
<NotificationRecipientPreview
  recipients={filteredRecipients}
  isLoading={false}
  maxHeight="400px"
/>
```

**Features:**
- Hiển thị danh sách khách xem trước
- Nhóm theo loại (customer/employee)
- Hiển thị info: tên, phone, email, xe
- Scrollable với max-height
- Summary thống kê

### 3. NotificationQuickSendMode
**File:** `src/components/features/NotificationQuickSendMode.jsx`

**Props:**
- `recipients` (Array) - Danh sách khách hàng
- `isLoading` (Boolean) - Loading state
- `onRecipientsSelected` (Function) - Callback khi khách được chọn/lọc
- `recipientType` (String) - Loại người nhận

**Cách dùng:**
```jsx
<NotificationQuickSendMode
  recipients={customers}
  isLoading={loading}
  onRecipientsSelected={(filtered) => {
    setSelectedRecipients(filtered);
  }}
  recipientType="customer"
/>
```

**Features:**
- Tích hợp bộ lọc nâng cao
- Preview danh sách
- Reset bộ lọc
- Hiển thị số khách sẽ nhận

### 4. NotificationSendModeTabs
**File:** `src/components/features/NotificationSendModeTabs.jsx`

**Props:**
- `currentMode` (String) - Mode hiện tại
- `onModeChange` (Function) - Callback khi chuyển mode
- `disabledModes` (Array) - Array các mode bị disable

**Cách dùng:**
```jsx
<NotificationSendModeTabs
  currentMode={recipientMode}
  onModeChange={setRecipientMode}
  disabledModes={[]}
/>
```

**Available Modes:**
- `single` - Gửi cho một người
- `multiple` - Chọn nhiều người
- `quick` - Gửi nhanh theo bộ lọc (MỚI)
- `broadcast` - Gửi toàn bộ

## 🔧 Hướng Dẫn Tích Hợp Vào NotificationSendModal

### Step 1: Import components
```jsx
import NotificationAdvancedFilters from './NotificationAdvancedFilters';
import NotificationRecipientPreview from './NotificationRecipientPreview';
import NotificationQuickSendMode from './NotificationQuickSendMode';
import NotificationSendModeTabs from './NotificationSendModeTabs';
import { 
  filterRecipients, 
  formatRecipientsForAPI 
} from '../../utils/notificationFilters';
```

### Step 2: Thêm state cho mode "quick"
```jsx
const [quickFilters, setQuickFilters] = useState({});
const [quickFilteredRecipients, setQuickFilteredRecipients] = useState([]);
```

### Step 3: Thêm tab switcher vào UI
Thay thế phần lựa chọn mode cũ bằng:
```jsx
<NotificationSendModeTabs
  currentMode={recipientMode}
  onModeChange={setRecipientMode}
  disabledModes={[]}
/>
```

### Step 4: Hiển thị component phù hợp theo mode
```jsx
{recipientMode === 'quick' && (
  <NotificationQuickSendMode
    recipients={customers}
    isLoading={customerLoading}
    onRecipientsSelected={(filtered) => {
      setQuickFilteredRecipients(filtered);
    }}
    recipientType="customer"
  />
)}

{recipientMode === 'single' && (
  /* Phần UI gửi cho một người - giữ nguyên */
)}

{recipientMode === 'multiple' && (
  /* Phần UI chọn nhiều người - giữ nguyên */
)}

{recipientMode === 'broadcast' && (
  /* Phần UI gửi toàn bộ - giữ nguyên */
)}
```

### Step 5: Update logic gửi thông báo
Khi mode là "quick", lấy recipients từ bộ lọc:
```jsx
const getRecipientsForSending = () => {
  if (recipientMode === 'quick') {
    return formatRecipientsForAPI(quickFilteredRecipients);
  }
  // ... logic mode khác
};
```

### Step 6: Gọi API gửi thông báo
```jsx
// Khi người dùng bấm "Gửi"
const recipients = getRecipientsForSending();

const response = await notificationsAPI.send({
  recipients: recipients.length > 1 ? recipients : undefined,
  recipient_id: recipients.length === 1 ? recipients[0].recipient_id : undefined,
  recipient_type: recipients.length === 1 ? recipients[0].recipient_type : 'customer',
  message: sendForm.message,
  title: sendForm.title,
  image_url: sendForm.image_url,
  // ... other fields
});
```

## 🎨 Styling Notes

Tất cả components sử dụng:
- **Color scheme:** Tailwind + Custom colors (slate-900, slate-800, etc.)
- **Accent color:** `#c37b1e` (orange/bronze) - dùng cho active state
- **Text color:** `#eecd7e` (vàng) - dùng cho icons/highlights
- **Responsive:** Mobile-first với breakpoints sm, md, lg

## 📊 Data Flow

```
Recipients Data
    ↓
NotificationAdvancedFilters (lọc)
    ↓
Filtered Recipients
    ↓
NotificationRecipientPreview (xem trước)
    ↓
User clicks "Send"
    ↓
formatRecipientsForAPI
    ↓
API Call
```

## ⚠️ Important Notes

1. **Không tạo endpoint mới** - Tất cả dữ liệu từ API cũ:
   - `customersAPI.getAll()` - Danh sách khách
   - `notificationsAPI.send()` - Gửi thông báo
   - `serviceOrdersAPI.getAll()` - Lịch sử dịch vụ

2. **Data structure** - Recipients phải có các field:
   - `id` - ID khách
   - `name` - Tên khách
   - `phone` - Số điện thoại
   - `email` - Email
   - `vehicles` - Danh sách xe (optional)
   - `services` - Danh sách dịch vụ (optional)
   - `service_orders` - Danh sách đơn hàng (optional)

3. **Filter performance** - Logic filter xử lý client-side:
   - Nhanh với 100-500 recipients
   - Có thể lag với 1000+ recipients (cần optimize sau)

4. **API params** - Khi gửi thông báo cho nhiều người:
   ```json
   {
     "recipients": [
       { "recipient_id": 42, "recipient_type": "customer" },
       { "recipient_id": 43, "recipient_type": "customer" }
     ],
     "message": "Nội dung"
   }
   ```

## 🧪 Testing Checklist

- [ ] Filter hoạt động đúng (loại xe, dịch vụ, tên xe)
- [ ] Search không dấu hoạt động
- [ ] Preview hiển thị danh sách đúng
- [ ] Reset bộ lọc xóa toàn bộ filter
- [ ] Mode switch hoạt động mượt
- [ ] Gửi thông báo với recipient được lọc
- [ ] Error handling khi API fail
- [ ] Loading state hiển thị đúng
- [ ] Responsive design trên mobile

## 🚀 Tiếp Theo (Out of Scope)

- [ ] Batch send optimization (gửi từng lô 100 người)
- [ ] Progress bar khi gửi
- [ ] Lưu template filter
- [ ] Export danh sách khách
- [ ] Schedule gửi theo lịch
- [ ] Audit log gửi thông báo

---

**Version:** 1.0
**Last Updated:** 2024
**Status:** Ready for integration
