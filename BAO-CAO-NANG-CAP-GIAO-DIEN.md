# Báo cáo nâng cấp giao diện và đồ họa

Ngày 07 đến 09/12/2026. Nhánh `feature/tuan-dev`. Người làm: Claude.

## Tóm tắt

- Cả 8 thí nghiệm và trang chủ đã được nâng đồ họa. Logic kéo thả, các bước, âm thanh và kịch bản học tập không đổi.
- Kiểm thử: `node --test "tests/*.test.js"` đạt 135/135 sau mỗi bước.
- Đã chụp màn hình tự động (Edge, mở từ ổ đĩa) 8 cảnh chính và 15 cảnh sâu (kính lúp, nhìn xuyên cơ quan, các giai đoạn). Tất cả hiển thị đúng.
- Đã lưu thành 4 commit:

| Commit | Nội dung |
|---|---|
| `9c129f4` | Đồ họa chung, phông nền ảnh vườn, bàn gỗ thật, rễ cây, hình trang chủ |
| `e67a30c` | Nền vườn cho trang chủ, bảng kính mờ, lông mềm, chậu đất nung mịn |
| `c7f572a` | Lá cây cho ánh sáng xuyên qua |
| (commit cuối) | Báo cáo này và nhật ký bàn giao |

## Những gì đã nâng cấp

### Chung cho cả 8 thí nghiệm

- **Phông nền:** ảnh khu vườn thật (bãi cỏ, hàng rào trắng, cây), rõ nét và đúng màu như ảnh gốc, tự co giãn vừa màn hình mà không méo. Mặt đất 3D trong suốt, chỉ hiện bóng, nên vật như đứng trên bãi cỏ trong ảnh.
- **Bàn thí nghiệm:** vẫn là bàn 3D, nhưng phủ vân gỗ thật cắt từ ảnh bàn của bạn (mặt bàn, cạnh, viền, chân). Vùng thả dụng cụ và góc camera giữ nguyên.
- **Ánh sáng:** nắng có hướng rõ, bóng đổ mềm, thêm đèn viền phía sau để mỗi vật có viền sáng, tách khỏi nền. Đồ vật bóng (thủy tinh, nhựa, mắt) phản chiếu bầu trời ngoài vườn.
- **Bề mặt:** gỗ, đất, lá, lông có vân sần nhẹ khi gặp ánh sáng. Chậu đất nung vẽ lại mịn, có vòng như chậu làm trên bàn xoay gốm, hết đốm đen to khi nhìn gần.
- **Lá cây:** ánh sáng xuyên qua lá, mặt dưới không còn đen. Lá vàng, lá héo vẫn đúng màu theo logic.
- **Con vật:** gà con, chuột bạch, heo dùng chất liệu lông mịn, có ánh mềm ở rìa.
- **Khay dụng cụ, bảng bên, thanh bước, thanh tiêu đề:** kiểu kính mờ, bóng nhiều tầng. Hình trong thẻ dụng cụ nổi lên và nhún nhẹ khi rê chuột.

### Trang chủ

- 8 hình minh họa SVG nhiều lớp (vẽ bằng mã, nét ở mọi độ phóng), có chuyển động: cây đung đưa, giọt sương, gà nhún và chớp mắt, chuột rung râu, nước gợn, hoa cà chua lắc, bướm vỗ cánh, heo vẫy tai và ngoáy đuôi.
- Rê chuột vào thẻ: thẻ nổi lên, bóng đậm, hình to ra và cử động nhanh hơn.
- Nền là cùng ảnh vườn với các thí nghiệm, làm mờ, phủ lớp màu kem để chữ dễ đọc.
- Máy bật chế độ "giảm chuyển động" thì hình đứng yên.

### Từng thí nghiệm

| TN | Nâng cấp riêng (ngoài phần chung) |
|---|---|
| 1. Đậu xanh | Rễ vẽ lại: rễ cọc cong mềm, 14 rễ nhánh cấp 1 và rễ cấp 2, màu chuyển từ nâu nhạt ở cổ rễ sang trắng kem, rễ tơ, hạt đất che. Chậu đủ nước rễ xum xuê, chậu thiếu nước rễ ít, mảnh, héo. Lá xuyên sáng. |
| 2. Cây trong chậu | Chậu đất nung mịn, rễ mới (dùng chung chậu với TN 1), lá xuyên sáng. |
| 3. Gà con | Lông gà mịn hơn. |
| 4. Chuột bạch | Lông mịn có ánh mềm, phần nhìn xuyên cơ quan vẫn chạy đúng. |
| 5. Hoa cà chua | Lá cà chua xuyên sáng. |
| 6. Cây con | Lá cây con xuyên sáng, chậu đất nung mịn. |
| 7. Bướm | Lá cây chủ xuyên sáng, chậu đất nung mịn (trước đây lốm đốm đen khi nhìn gần). |
| 8. Heo | Da heo có ánh lông tơ mềm. |

## Danh sách tệp đã sửa

- `index.html`: nạp thêm `js/three/bg-garden.js`, `js/three/bg-table.js`, `js/core/home-art.js`.
- `css/app.css`: trang chủ, thẻ, kính mờ, chuyển động.
- `js/core/app.js`: dùng hình SVG cho thẻ trang chủ, đặt ảnh nền trang chủ.
- `js/core/home-art.js` (mới): 8 hình SVG.
- `js/three/stage.js`: bản đồ phản chiếu ngoài trời, cắt ảnh nền kiểu "cover", độ nét tối đa 2x.
- `js/three/env.js`: phông ảnh, mặt đất chỉ hiện bóng, bàn vân gỗ thật, ánh sáng, đèn viền.
- `js/three/mat.js`: vân gỗ, đất, chậu, lá, lông; `M.fur` (lông mịn), `M.leafy` (lá xuyên sáng).
- `js/three/bg-garden.js`, `js/three/bg-table.js` (mới, tự sinh): ảnh nhúng dạng chữ để mở bằng nhấp đúp.
- `js/models/plants.js`: rễ cây mới, lá xuyên sáng.
- `js/models/chick.js`, `js/models/rat.js`, `js/models/pig.js`: chất liệu lông.
- `js/models/hostplant.js`, `js/models/tomato-plant.js`, `js/models/sprouts.js`: lá xuyên sáng.
- `assets/` (mới): `nen-vuon.jpg`, `ban-thi-nghiem.png` và 4 phần cắt `ban-*.jpg`.
- `tools/make-bg-js.mjs`, `tools/cat-anh-ban.ps1` (mới): công cụ đổi ảnh nền và ảnh bàn.
- `HUONG-DAN.txt`, `HANDOFF.md`: cập nhật.

## Những điều tôi không làm, và lý do

- **Không đổi dụng cụ và con vật trong thí nghiệm sang SVG.** Trong thí nghiệm, mọi vật là vật 3D: học sinh kéo vào, xoay, xem bên trong. SVG phẳng sẽ không khớp với bàn 3D và camera. Hình trong khay dụng cụ được chụp từ chính vật 3D đó, nên khớp với vật xuất hiện trên bàn. Tôi chỉ nâng chất liệu, ánh sáng và chuyển động khi rê chuột.
- **Không dựng lại hình dáng con vật.** Bạn đang tìm mô hình `.glb` (giấy phép CC BY hoặc CC0) cho chuột, gà, bướm, heo. Khi có, tôi sẽ gắn vào.
- **Không đọc được mức dùng (usage):** phiên này không có công cụ đó (quy tắc 5 trong AGENTS.md). Tôi chia việc thành các commit nhỏ để không mất gì nếu bị dừng.

## Cần bạn kiểm tra bằng mắt sáng mai

1. Mở `index.html` (nhấp đúp), bấm **Ctrl + F5**. Xem trang chủ: 8 hình có chuyển động, rê chuột vào thẻ thấy thẻ nổi lên.
2. Mỗi thí nghiệm: phông vườn và bàn gỗ hiện ngay. Lúc mới mở có thể thoáng thấy màu xanh trơn hoặc gỗ trơn chưa đến một giây, trước khi ảnh hiện, đó là bình thường.
3. Kéo thả thử vài dụng cụ ở mỗi thí nghiệm, để chắc vật nằm đúng trên mặt bàn.
4. Thí nghiệm 1: bỏ nước ở chậu B rồi chạy, so rễ hai chậu.
5. Thí nghiệm 4: bật phần nhìn xuyên cơ quan của chuột.
6. **Máy yếu:** tôi chưa đo tốc độ. Nếu thấy giật, trang sẽ tự chuyển sang chế độ nhẹ. Nếu vẫn giật, báo tôi để giảm hiệu ứng.
7. **Điện thoại, máy tính bảng:** chưa xem thử.
8. Nút **LÀM LẠI THÍ NGHIỆM**: chưa chạy kiểm tra rò rỉ bộ nhớ trong trình duyệt sau các thay đổi (`Lab.app.snapshot()`). Các vân và ảnh mới được dùng chung, không tạo thêm mỗi lần làm lại, nhưng nên bấm làm lại vài lần xem có chậm dần không.

## Ghi chú kỹ thuật

- Trong `js/three/mat.js` còn vài vân vẽ bằng mã không dùng nữa (bầu trời, cỏ, tán lá, vỏ cây, gỗ cũ) từ lần nâng cấp trước khi có ảnh nền. Chúng chỉ được vẽ khi gọi tới, nên không tốn gì. Có thể xóa sau.
- Hai tệp `js/all_code.txt` và `js/rat_graphics.txt` (bản chép mã, lỗi phông chữ) không thuộc trang web, chưa commit. Bạn có thể xóa.
- Đổi ảnh nền: thay `assets/nen-vuon.jpg` rồi chạy `node tools/make-bg-js.mjs`. Đổi ảnh bàn: thay `assets/ban-thi-nghiem.png`, chạy `tools/cat-anh-ban.ps1` (có thể phải chỉnh vùng cắt), rồi chạy `node tools/make-bg-js.mjs`.
