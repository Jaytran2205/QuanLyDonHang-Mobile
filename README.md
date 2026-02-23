# QuanLyDonHang Mobile

Ứng dụng React Native (Android) cho màn hình **Đơn hàng**.

## API đang dùng
- Base URL: `https://jaydev2205.click`
- Endpoint đơn hàng: `GET /api/orders`
- Hỗ trợ Bearer token (nhập trong app và lưu bằng AsyncStorage).

## Chạy app Android
1. Cài dependencies:
	- `npm install`
2. Mở emulator Android hoặc cắm thiết bị Android thật (đã bật USB Debugging).
3. Chạy app:
	- `npm run android`

## Tính năng đã có
- Nhập và lưu token đăng nhập.
- Tải danh sách đơn hàng từ API.
- Kéo xuống để refresh.
- Hiển thị lỗi khi API thất bại.

## Build APK không cần cài Android SDK trên máy
Bạn có thể build APK trực tiếp trên GitHub Actions.

1. Push project này lên GitHub.
2. Vào tab **Actions** của repo.
3. Chạy workflow **Build Android APK**.
4. Sau khi chạy xong, tải file artifact tên **QuanLyDonHang-debug-apk**.

APK sẽ nằm trong artifact với đường dẫn gốc:
- `android/app/build/outputs/apk/debug/app-debug.apk`
