# Hướng dẫn đóng gói & Publish SDK lên npmjs.com

DevPulse tuân thủ kiến trúc **duy nhất 1 `package.json` ở root**, nên script `scripts/prepare-sdk-publish.mjs` sẽ biên dịch và tạo gói publish sạch hoàn toàn trong `dist/publish/` (không chứa `.env` hay mã nguồn backend).

## 1. Tạo gói publish sạch

Mặc định dùng scope `@devpulse` (hoặc thay bằng username npm của bạn nếu `@devpulse` đã có người đăng ký):

```bash
# Ví dụ dùng username npm cá nhân
pnpm sdk:prepare-publish -- --scope=@your-npm-username --version=0.1.0
```

Script sẽ sinh ra 2 thư mục sạch:

- `dist/publish/node-sdk` (0 runtime dependency)
- `dist/publish/nestjs-sdk` (tự động trỏ dependency sang `@your-npm-username/node-sdk`)

## 2. Kiểm tra danh sách file trước khi publish

```bash
cd dist/publish/node-sdk && npm pack --dry-run
cd ../nestjs-sdk && npm pack --dry-run
```

## 3. Publish công khai (miễn phí 100%)

Đăng nhập npm (`npm login`) rồi publish theo thứ tự (`node-sdk` trước, `nestjs-sdk` sau):

```bash
cd dist/publish/node-sdk && npm publish --access public
cd ../nestjs-sdk && npm publish --access public
```

## 4. Cài đặt vào dự án khác (ví dụ NestJS)

```bash
pnpm add @your-npm-username/nestjs-sdk
```
