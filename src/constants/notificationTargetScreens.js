export const NOTIFICATION_TARGET_SCREENS = Object.freeze({
  customer: [
    { value: 'OrderDetail', label: 'Chi tiết đơn hàng', paramKey: 'id', paramLabel: 'Mã đơn hàng', paramType: 'text' },
    { value: 'ServiceDetail', label: 'Chi tiết dịch vụ', paramKey: 'serviceId', paramLabel: 'Mã dịch vụ', paramType: 'number' },
    { value: 'Warranty', label: 'Danh sách bảo hành' },
    { value: 'Booking', label: 'Đặt lịch' },
    { value: 'MyService', label: 'Dịch vụ của tôi' },
    { value: 'OfferDetail', label: 'Chi tiết ưu đãi', paramKey: 'offerId', paramLabel: 'Mã ưu đãi', paramType: 'number' },
    { value: 'ProductDetail', label: 'Chi tiết sản phẩm', paramKey: 'productId', paramLabel: 'Mã sản phẩm', paramType: 'number' },
    { value: 'Notification', label: 'Danh sách thông báo' },
  ],
  employee: [
    { value: 'EmployeeOrderDetail', label: 'Chi tiết đơn hàng nhân viên', paramKey: 'id', paramLabel: 'Mã đơn hàng', paramType: 'text' },
    { value: 'GarageManagement', label: 'Quản lý gara' },
    { value: 'GarageOrders', label: 'Danh sách đơn của gara' },
    { value: 'CustomerDetail', label: 'Chi tiết khách hàng', paramKey: 'customerId', paramLabel: 'Mã khách hàng', paramType: 'number' },
    { value: 'VehicleDetail', label: 'Chi tiết xe', paramKeys: ['vehicleId', 'licensePlate'], paramLabel: 'vehicleId | licensePlate', paramType: 'text' },
    { value: 'Notification', label: 'Danh sách thông báo' },
  ],
});

export function getNotificationTargetOptions(recipientType) {
  return NOTIFICATION_TARGET_SCREENS[recipientType] || [];
}

export function getNotificationTargetConfig(recipientType, targetScreen) {
  return getNotificationTargetOptions(recipientType).find((item) => item.value === targetScreen) || null;
}
