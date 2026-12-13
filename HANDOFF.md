# HANDOFF.md: notes between assistants

Read `AGENTS.md` first (the rules), then this file. Only one assistant works in the folder at a time.

## How to hand over

Before you stop, add an entry at the top of the log below (newest first). Keep it short and factual:

- What you did (files) and what you tested. Say what you did not test.
- The test result of `node --test "tests/*.test.js"`.
- What is left and what the next assistant should do first.
- Open questions for the user.

Keep the last 5 entries. Delete older ones; git history keeps them.

## Where things stand

- Done: all 8 experiments: 1 (mung bean), 2 (a potted plant, no kind named since 2026-11-10), 3 (chicks), 4 (lab rat), 5 (tomato flower), 6 (new plants from four parts), 7 (butterfly life cycle) and 8 (reproduction and life cycle; a cat in the md, a pig since 2026-11-10, merged into `main` through PR #2). Experiments 2, 4, 5, 6 and 7 are committed and pushed; Experiment 8 was built on 2026-09-21 and committed and pushed when the user asked for it. `main` is in sync with `origin` (private repo `haccoco99999/experiment-xy12`) after that push. On 2026-11-10 four fixes from the user's Word file (Experiments 1, 2, 4, 5) were committed on branch `feature/exp-2` and merged into `main` through PR #1 (merge commit `575b549`); the live site was rebuilt from it. A branch `feature/exp-1` was also made from `main`; see the log.
- Not built: nothing. The home page has 8 open cards. The plan still lists polish and a single-file export (`Thi-nghiem-tat-ca-trong-1-file.html`); ask the user before starting either.
- An earlier Experiment 8 build (commit `701178a`, local branch `exp8`) was deleted at the user's request on 2026-09-20 and was not used.

## Standing order from the user (2026-09-20): ended

The user first asked for all experiments to be built one after another, pausing at 90% usage and resuming after the reset. On 2026-09-20, when Experiment 7 was finished, the user asked to commit and push it and then to stop the automatic work. No scheduled job exists (the session-only resume job is gone). Rule 5 in AGENTS.md still applies to every assistant: at 90% usage stop, and go on only when the user says so. On 2026-09-21 the user asked for Experiment 8 ("start experiment 8") and later for the commit and push after it; nothing else is scheduled.

## Suggested split of work

This is a suggestion from the plan. None of these tools has been tried on this project yet.

- Codex: `js/logic`, `js/content` and `tests`. Node can check this work, and its documentation shows no built-in browser.
- Antigravity: 3D models, `js/experiments`, CSS, and looking at the page in a browser with screenshots. Its documentation says Chrome must be the default browser, and this site has only been tried on Edge.
- Claude: review, integration, `HUONG-DAN.txt`, `SPEC-NOTES.md` and commits.

Experiments edit shared files, so hand over only at a clean point: the tests pass and this file is updated.

## First-time check for each new assistant

Open the folder `D:\Code\Thí nghiệm\v5` in the assistant's app and paste this:

> Read AGENTS.md and HANDOFF.md. List the five rules, one line each. Then run `node --test "tests/*.test.js"` and tell me how many tests passed. Do not change any file.

A good answer lists all five rules (including the 90% usage rule and Vietnamese commit messages) and reports the same number of passing tests as the latest log entry. The folder name has a space and Vietnamese letters, so this also shows that the path works in that app.

## Log (newest first)

### 2026-12-13 (5), Claude: TN4 trao đổi khí theo ảnh người dùng gửi

- Ảnh gốc assets/thi-nghiem-4/chuot-trao-doi-khi.png, cắt bằng tools/anh-tn4-trao-doi-khi.html (trao-doi-khi-h1 đến h4.webp). Dùng chung ô tròn cận cảnh trong js/experiments/exp4-digest.js: các bước inhale, airway, alveoli, exhale.
- exp4-air.js: kéo O₂ vào chạy bước 1 đến 3 (khoảng 19 giây), kéo CO₂ ra chạy bước 4. Phân tử khác ẩn trong lúc ô tròn mở. Bảng phải thêm APP.airResult. tests/shots.js có exp4:breath&step=….
- Bản trước khi sửa: ../_sao-luu-tep-nhap/tn4-truoc-trao-doi-khi-2026-12-13. Đã đẩy lên GitHub ngày 2026-12-13.

### 2026-12-13 (4), Claude: TN4 quá trình tiêu hóa của chuột theo ảnh người dùng gửi

- Ảnh gốc assets/thi-nghiem-4/chuot-tieu-hoa.png, cắt bằng tools/anh-tn4-tieu-hoa.html (6 hình tieu-hoa-d*.webp, Lab.assets.exp4), đóng gói chung trong js/content/tn7-tn8-photos.js (khoảng 1,8 MB).
- Tệp mới js/experiments/exp4-digest.js: ô tròn cận cảnh vẽ trên canvas (X.digest.show, play, hide, close) và hạt ngô trên khay (X.maize). Người dùng dặn bước 3 và 4 không làm chuột trong suốt: chuột giữ nguyên lông, cơ quan nằm trong ô tròn.
- exp4-wfw.js: lúc ăn chạy bước 1 và 2 (lâu hơn trước khoảng 6 giây), sau khi uống chạy bước 3 đến 5, bước 6 là dropOut('waste'). tests/shots.js có thêm exp4:digest&step=….
- Bản trước khi sửa: ../_sao-luu-tep-nhap/tn4-truoc-tieu-hoa-2026-12-13. Đã đẩy lên GitHub ngày 2026-12-13.

### 2026-12-13 (3), Claude: TN7 bướm thoát nhộng theo ảnh người dùng gửi

- Ảnh gốc assets/thi-nghiem-7/thoat-nhong.png, cắt bằng tools/anh-tn7-thoat-nhong.html (13 hình thoat-nhong-*.webp), đóng gói bằng tools/make-tn7-tn8-photos.mjs (js/content/tn7-tn8-photos.js nay khoảng 1,5 MB). Hằng GREEN trong tệp cắt đổi màu cam thành xanh lá; đặt false thì giữ màu cam như ảnh.
- Tệp mới js/models/emergence.js: Mo.chrysalis (nhộng và các hình cho đến lúc cánh căng), Mo.veinLens (vòng phóng to gân cánh), Mo.youngButterfly (bướm mở cánh, cùng kiểu api với Mo.butterfly), Mo.breeze. Mo.pupa cũ đã bỏ khỏi butterfly.js, X.YOUNG đã bỏ.
- emerge() trong exp7-pupa.js viết lại: vỏ trong, nứt, chui ra, cánh mềm, bơm dịch, hong khô, bay đến hoa. Chữ ở APP.emerge, hiện bằng UI.caption bên trái. Ngày 28 bật từ lúc vỏ trong.
- Bản trước khi sửa: ../_sao-luu-tep-nhap/tn7-truoc-thoat-nhong-2026-12-13. Đã đẩy lên GitHub ngày 2026-12-13.

### 2026-12-13 (2), Claude: TN8 dùng hình phôi và thai người dùng gửi, có chuyển động; TN7 bướm nhỏ lại

- Người dùng chốt: mốc ngày trên ảnh là đúng, dùng hình trong ảnh, sửa chỗ sai, cho chuyển động. Ảnh gốc assets/thi-nghiem-8/phoi-thai-heo.png, cắt bằng tools/anh-tn8-phoi-thai.html, đóng gói bằng tools/make-tn7-tn8-photos.mjs (js/content/tn7-tn8-photos.js nay 917 KB).
- Tệp mới js/models/growth.js: Mo.growth() hiện 9 hình trên lưới điểm biến dạng được (PICS ghi điểm gật đầu, đạp chân, tim, dây rốn), Mo.womb() là nền mô. Mo.embryo và Mo.fetus vẽ tay đã bỏ khỏi cells.js. exp8-grow.js viết lại; X.grow.begin, end, model.
- TL trong js/logic/exp8.js: embryo 5 mốc, fetus 3 mốc. Chữ, test và tests/shots.js sửa theo. Các sửa về khoa học ghi ở SPEC-NOTES.md.
- Sau đó người dùng muốn chữ nhỏ lại, không che thí nghiệm, ở cả 8 thí nghiệm: #caption và #toasts nay nằm chung trong #messages (js/core/ui.js). UI.placeText đặt chúng dưới khay bên trái; nếu dưới khay còn ít hơn 84 px thì xuống dưới bàn (lớp low). UI.trimText bỏ lời nhắc cũ khi thiếu chỗ. Khay trên 6 thẻ dùng ảnh nhỏ hơn khi màn hình thấp hơn 800 px. Đã xem ở 1536 x 730, 1280 x 620 và 1920 x 950; RESET OK cho exp3, 4, 5, 7, 8.
- TN7: X.BF = 0.8 và X.YOUNG = 0.5 trong exp7.js, chỗ đậu, khoảng cách lúc giao phối và lúc đẻ trứng tính theo hai số này.
- Bản cũ: ../_sao-luu-tep-nhap/tn8-truoc-anh-phoi-thai-2026-12-13.
- Kiểm tra: 133/133 test, RESET OK cho exp7 và exp8 (embryo, growth), chạy exp8 đến hết phần sắp xếp thẻ, xem ảnh chụp từng mốc. Đã commit và đẩy lên main cùng feature/tuan-dev theo yêu cầu người dùng.
- Để ý: ở cảnh bướm đẻ trứng dưới lá (SHOTS.under) cạnh bàn che nửa dưới màn hình; lần này không sửa góc máy đó.

### 2026-12-13, Claude: TN5 bấm vào hoa là bông hoa hiện luôn trên bàn, bỏ thao tác kéo hoa

- Người dùng yêu cầu. exp5.js: bấm .flower-hotspot, phóng to xong thì gọi applyTool(state, 'place') và placeFlower(true) (hoa lớn lên tại chỗ 0,5 s). Khay không còn thẻ "flower" khi có ảnh mở đầu. Luật trong js/logic/exp5.js giữ nguyên, nên tests/shots.js vẫn dùng api.drop('flower', 'bench').
- remove() của intro nay xóa cả hẹn giờ, nên bấm làm lại giữa lúc phóng to không đặt hoa vào thí nghiệm mới.
- Kiểm tra: 133/133 test, RESET OK. Chạy thật bằng chuột từ trang chủ: bấm hoa, làm lại giữa lúc phóng to, làm lại sau khi bấm, sang TN2 rồi quay lại, đổi cỡ cửa sổ, đều không lỗi.
- Về lỗi cây không hiện (bản 2bb8814): đã chạy lại bản đó từ trang chủ, cửa sổ 1506 x 635, cây vẫn hiện. Nguyên nhân ghi ở mục dưới vẫn chỉ là phỏng đoán.

### 2026-12-12 (tối), Claude: TN5 sửa lỗi cây cà chua mở đầu không hiện trên trang GitHub

- Người dùng mở link GitHub Pages từ trang chủ: chỉ thấy dòng nhắc, không thấy cây và chậu. Lý do có thể nhất: vị trí chậu chỉ tính một lần lúc dựng thí nghiệm, khi khung 3D chưa có kích thước, nên chậu bị đặt ra ngoài màn hình. Mở thẳng #exp5 thì không bị.
- Sửa exp5.js intro(): place() chạy lại mỗi khung hình (requestAnimationFrame) cho đến khi bấm hoa, và bỏ qua kết quả không hợp lệ. Bỏ lắng nghe resize vì vòng lặp đã lo.
- Kiểm tra: 133/133 test, RESET OK, chụp start và introZoom không lỗi. Chưa tái hiện được đúng đường đi từ trang chủ bằng trình duyệt tự động.

### 2026-12-12 (sáng), Claude: TN5 vẽ lại chậu cây ở màn hình mở đầu

- Người dùng muốn chậu hoa phù hợp và đẹp hơn. Chậu nay là hai hình SVG trong exp5.js: lớp sau (vành trên và mặt đất) nằm sau ảnh cây, lớp trước (miệng chậu và thân chậu, có đổ bóng và vệt sáng) nằm trước ảnh, nên gốc cây cắm vào đất.
- Ảnh cây nằm trong .intro-plantbox (80 % trên của khung). Vùng bấm .flower-hotspot tính % theo ảnh cây: left 12.4 %, top 4.8 %, width 40.7 %, height 47.7 %. Gốc phóng to .intro-zoom là 36.2 % 23 %.
- Kiểm tra: 133/133 test, RESET OK cho exp5, chụp intro=1 (start và introZoom) không lỗi.
- Chưa commit, chưa push (người dùng còn sửa tiếp).

### 2026-12-12 (gần sáng), Claude: TN5 thêm màn hình mở đầu cây cà chua ra hoa

- Người dùng gửi ảnh cây cà chua ra hoa (nền trong suốt), muốn: ảnh hiện trước, vùng bấm đúng chỗ bông hoa có vòng sáng nhấp nháy và con trỏ bàn tay, bấm thì phóng to mượt 1 đến 1,5 giây, rồi vào thí nghiệm như cũ.
- Ảnh gốc assets/thi-nghiem-5/cay-hoa-ca-chua.png; tools/anh-tn5-mo-dau.html (xóa dấu sao nhỏ ở góc, 1600 × 1160) và make-exp5-photos.mjs (thêm plant, chỉ lưu ảnh có trong kết quả) ghi cay-hoa-ca-chua.webp vào js/content/exp5-photos.js (nay 361 KB).
- exp5.js: intro() thêm div .exp-intro vào #hud (z-index 18, dưới thanh tiêu đề và nút làm lại), nút trong suốt .flower-hotspot đè lên chùm hoa; bấm thì thêm lớp zoom (scale 3 quanh 31,5 % 31,8 %, 1,2 s), sau 1,25 s mờ đi rồi gỡ. dispose gỡ nó. Lab.noIntro bỏ qua màn hình này. Chữ: app.introHint, introSpot, introAlt trong exp5.vi.js. CSS ở cuối app.css.
- tests/shots.js: mặc định đặt Lab.noIntro (thêm &intro=1 để xem); kịch bản S5.introZoom.
- Kiểm tra: 133/133 test đạt; resetCheck TN5 OK; ảnh exp5 start (&intro=1) và introZoom không lỗi. Chưa chụp được khung hình giữa lúc phóng to (đồng hồ ảo chạy hết).
- Sau đó người dùng muốn cây đứng trên mặt bàn: anh-tn5-mo-dau.html nay tách cây khỏi nền giấy (giữ điểm đủ màu hoặc đủ tối, chỉ giữ hình lớn nhất, cắt sát, cao 1000), ảnh 1152 × 1000. intro() đặt .intro-stand (chậu đất nung vẽ bằng CSS, bóng, cây) tại điểm chiếu của (0, 0, POS.z + 1.2) trên mặt bàn, cao tối đa p.y - 150 để nằm dưới thanh tiến trình; #lab.intro-on ẩn khay và bảng. Vùng bấm 12,4 % 4,2 % 40,7 % 42 %, tâm phóng to 32,8 % 28,7 %, scale 3,2.
- Câu hỏi: có muốn màn hình mở đầu hiện lại sau mỗi lần bấm LÀM LẠI không (hiện tại có). Đã đẩy lên GitHub ngày 2026-12-13.

### 2026-12-12 (khuya, sau TN7), Claude: TN8 tinh trùng và trứng heo theo hình của người dùng; đuôi tinh trùng TN7 và TN8 lắc mạnh hơn

- Hình gốc: assets/thi-nghiem-8/tinh-trung-trung-heo.png. tools/anh-tn8-moi.html (làm từ anh-tn7-moi.html): xóa ô chữ, thước đo, ô "Cấu trúc bên trong", đường và chấm chú thích; duỗi thẳng tinh trùng (900 × 83, đầu quay phải); cắt trứng kèm vòng tế bào hỗ trợ, khe giữa các tế bào thành trong mờ (640 × 598). make-tn7-tn8-photos.mjs thêm exp8.egg (trung-heo.webp). Bản cũ ở ../_sao-luu-tep-nhap/anh-tn8-truoc-2026-12-12.
- js/models/cells.js: Mo.sperm LW 2.5, HX 0.928, 96 đoạn, sóng mạnh hơn (biên độ 0.2, đầu đứng yên 14%). Mo.egg dùng ảnh trên một sprite luôn quay về camera (photoEgg), một quả cầu vô hình bán kính 1 để chọn, nhân màu tím hiện dần khi thành hợp tử ở đúng chỗ nhân trong ảnh. Không có ảnh thì dùng trứng vẽ cũ.
- TN7: đuôi tinh trùng lắc mạnh hơn (biên độ 10, PAD 14, app.css transform-origin 14px).
- tests/shots.js: hàm head(obj) để kéo tinh trùng ở đầu (tâm khung bao nằm trên đuôi dài).
- Kiểm tra: 133/133 test đạt; resetCheck TN7, TN8 OK; ảnh exp8 cells, fertReady, fertIn, fertNuc, zygote và exp7 fertIn không lỗi.
- Lưu ý: vòng tế bào hỗ trợ quanh trứng quay lại (ngày 9/12 người dùng bỏ các hạt nhỏ quanh trứng vì thấy rối); lần này theo hình người dùng gửi. Đã đẩy lên GitHub ngày 2026-12-13.

### 2026-12-12 (gần nửa đêm), Claude: TN7 màn hình thụ tinh dùng hình tinh trùng và trứng bướm mới của người dùng

- Người dùng gửi một hình vẽ chi tiết (tinh trùng eupyrene, apyrene và trứng bướm, có chữ chú thích), muốn dựa vào đó làm trứng và tinh trùng trên web, không cần chữ. Hình gốc lưu ở assets/thi-nghiem-7/tinh-trung-trung-buom.png.
- tools/anh-tn7-moi.html (mới): xóa chấm và đường chú thích, tách nền xanh (so với màu nền quanh từng vùng 64 điểm ảnh), duỗi thẳng tinh trùng có nhân theo đường giữa vẽ tay (đầu quay phải, 900 × 89), vá ô chữ "Tế bào trứng" bằng phần trứng xoay quanh tâm, cắt trứng (640 × 624). make-tn7-tn8-photos.mjs nay chỉ lưu những ảnh có trong kết quả; anh-tn7-tn8.html bỏ qua ảnh gốc không có. Ảnh cũ ở ../_sao-luu-tep-nhap/anh-tn7-truoc-2026-12-12.
- exp7-bfly.js: SPERM_W 230, tỉ lệ 900 × 89, MICRO [0.5, 0.025] (đỉnh vỏ), NUC [0.53, 0.545] (giữa tế bào trứng), đầu và cổ đứng yên 22% bên phải, điểm xuất phát mới. app.css: nền khung xanh đậm như hình, trứng cao 198 px.
- tests/shots.js: fertIn 2,2 giây, fertNuc 2,9 giây (trước đó hai cảnh này chụp lúc đã xong).
- Kiểm tra: 133/133 test đạt; ảnh fertSwim, fertIn, fertNuc, fertDone không lỗi.
- Chưa làm/câu hỏi: tinh trùng không nhân (apyrene) trong hình chưa đưa vào web (người dùng nói chỉ cần trứng và tinh trùng). Chưa commit, chưa push (người dùng còn sửa tiếp).

### 2026-12-12 (khuya, sau gà/chuột/ong), Claude: TN7 cây trong chậu là bụi hoa hồng 3D của người dùng

- Người dùng thêm D:\rose_bush_-_detailed.glb ("Rose Bush - Detailed", ramakarl, CC BY 4.0), muốn thay vào cây của thí nghiệm bướm, giữ logic sâu ăn lá, bướm đậu, kiến thức.
- Chép vào assets/thi-nghiem-7/rose_bush.glb (12 MB). tools/make-glb-data.mjs rose ghi js/models/rose-data.js (khoảng 880 KB): bỏ lưới gai, nén vị trí và uv 16 bit (pack), gộp đỉnh gần nhau (cluster), và cắt sẵn một bông hồng nở (data.bloom, hàm findBloom: gom cánh hoa thành từng bông, lấy bông nhiều cánh nhất, dịch tâm về chỗ cánh dày nhất rồi giữ cánh gần tâm để bỏ nụ bên cạnh). glb.js đọc được dữ liệu nén. Ảnh gốc hong-*.png chuyển sang ../_sao-luu-tep-nhap/anh-goc-glb.
- js/models/hostplant.js (bản cũ ở ../_sao-luu-tep-nhap/hostplant-truoc-hoa-hong-2026-12-12.js): bụi hồng đứng sau, ép dẹt trước sau (BUSH). Ba chỗ học sinh dùng giữ nguyên tọa độ: cành đậu bên phải (không gai), lá lớn leafA (nay mang ảnh lá hồng thật, vết cắn và trứng như cũ), bông hút mật FC (nay là bông hồng cắt từ mô hình, ngửa lên, nghiêng nhẹ về phía người xem; miệng hoa ngang FC nên bướm đậu đúng trên cánh hoa). Thân chính mảnh hơn, có 6 gai nhỏ. Mo.roseReady(fn). Không có mô hình thì cây vẽ cũ vẫn dùng được.
- tests/shots.js: thêm S7.nectar (bướm mới đang hút mật trên bông hồng).
- Trợ giúp exp7.vi.js ghi nguồn mô hình. HUONG-DAN.txt (TN7 và đoạn assets), SPEC-NOTES.md (hàng TN7 trong bảng mô hình 2026-12-12, kèm ghi chú: hồng không phải cây chủ thường gặp của sâu bướm) đã cập nhật.
- Kiểm tra: 133/133 test đạt. Ảnh chụp start, pair, mating, laying, laid, eating, fed, pupa, nectar, adult, finale không lỗi console; resetCheck TN7 RESET OK.
- Chưa làm/câu hỏi: chưa commit. Có giữ các tệp .glb (tổng gần 30 MB) trong git không? Ảnh pupa có hai nhãn "NHỘNG" chồng nhau lúc chuyển ngày (có vẻ có từ trước, chưa xem). Trợ giúp TN7 câu 4 vẫn nói "bấm MẶT CẮT 3D" dù mặt cắt đã bỏ từ 9/12 (chưa sửa).

### 2026-12-12 (khuya, sau cùng), Claude: TN3 gà con, TN4 chuột bạch, TN5 ong dùng mô hình 3D của người dùng

- Người dùng tải D:\house_mouse.glb, D:\chicken_rig.glb, D:\bee.glb và muốn thay vào đúng con vật trong thí nghiệm. Người dùng chọn: làm gà con từ mẫu gà mái; chuột đổi sang lông trắng.
- Đã chép vào assets/thi-nghiem-3/chicken_rig.glb, assets/thi-nghiem-4/house_mouse.glb, assets/thi-nghiem-5/bee.glb (16 MB). Công cụ chung tools/make-glb-data.mjs <mouse|chicken|bee> ghi js/models/mouse-data.js (khoảng 1,6 MB, bỏ lưới ria dài 118 nghìn tam giác), chicken-data.js (khoảng 165 KB, không lấy động tác), bee-data.js (khoảng 3 MB, chỉ giữ động tác _bee_hover). tools/anh-glb.html?job=... làm ảnh webp: ong giữ màu; chuột lông trắng, tai, chân, mũi, đuôi hồng; gà: lông vàng mịn, chân và mỏ cam, mào và tích trong suốt (tìm bằng cách loang màu từ điểm trong từng mảnh ảnh, có khung giới hạn). PNG gốc ở ../_sao-luu-tep-nhap/anh-goc-glb/.
- js/three/glb.js (mới): Lab.glb.ready, build (trả về top, meshes, mats, bones, byName theo tên nút gốc, mixer, clip), lowest. index.html nạp glb.js sau prim.js và ba tệp dữ liệu trước chick.js, rat.js.
- TN5 exp5-pollen.js: con ong trong cảnh là mô hình 3D, đầu ong là gốc nhóm (như ảnh cũ), xoay nhìn sang phải hơi hướng ra người xem, K 0,052. Cánh đập theo _bee_hover, nhanh hơn khi rung. 14 hạt phấn gắn vào xương chân sau, chân giữa, chân trước và dưới bụng.
- TN4 js/models/rat.js (bản trước: ../_sao-luu-tep-nhap/rat-truoc-glb-2026-12-12.js): chuột mô hình, K 0,8, mũi ở z = 1. Không có xương nên dùng shader đỉnh: cúi đầu (pose.head), mũi động và nhai, chân bước, đuôi đung đưa. Cơ quan bên trong dời lại cho vừa thân. bodyBox là hộp cố định không tính đuôi. Mo.ratReady, exp4.js chụp lại ảnh thẻ.
- TN3 js/models/chick.js (bản trước: ../_sao-luu-tep-nhap/chick-truoc-glb-2026-12-12.js): gà từ mẫu gà mái, S 2,6. Hình gà con: phóng Neck1 và Head 1,35, rút ngắn cổ (vị trí Neck1, Neck2 0,3, Head 0,55), đuôi 0,2, thân 1,08. Mọi tư thế cũ chạy bằng xoay xương quanh trục của con gà. Thu chân bằng thu nhỏ xương hông. Màu nhạt và chết qua mat.color. Chất liệu cắt alpha 0,5 (bỏ viền tối). Mo.chickReady, exp3.js chụp lại ảnh thẻ.
- Trợ giúp TN3 (APP.helpCredit), TN4, TN5 ghi tên mô hình, tác giả, giấy phép. HUONG-DAN (TN3, TN4, TN5, đoạn tài nguyên) và SPEC-NOTES đã sửa.
- tests/shots.js: thêm resetTwice và resetCheck cho S3, S4, S5; S3 chickPose (?pose=walk:1,...&yaw=). 
- Kiểm tra: chụp TN5 buzz, loaded, beeStigma; TN4 placed, ratClose (cả xray), food, airGo, waste, wfwGo; TN3 setup, closeB, hot, cold, dead, healthy và từng tư thế gà; không lỗi. resetCheck TN3, TN4, TN5 đều RESET OK (TN5 lần đầu giữ 3 texture dùng chung của ong, lần hai như lần một). 133/133 test. Chưa thử trong trình duyệt thật.
- Còn mở: giấy phép gà là CC BY-NC (chỉ phi thương mại), cần người dùng biết. Gà không chớp mắt, không há mỏ (mẫu không có xương mí và hàm). Cổ gà còn một gờ nhỏ của lông cổ gà mái. Có giữ các tệp .glb (3 đến 16 MB) trong git không. Tệp bee-data.js 3 MB làm trang mở chậm hơn một chút.

### 2026-12-12 (khuya), Claude: TN8 heo dễ thương hơn cho học sinh

- Người dùng muốn hình các con heo dễ thương và phù hợp với học sinh hơn.
- tools/anh-heo-glb.html: làm mờ nhẹ ảnh màu gốc (blur 1,6 px, bớt lông thật), tô màu tươi: heo con hồng phấn [255,178,196], heo nái hồng kẹo [255,150,182], heo đực caramel [246,168,92]; vùng hai nhãn cầu (góc trên phải ảnh, x > 0,835, y < 0,245) tô nâu sẫm như mắt thú bông. Ảnh png gốc vẫn ở ../_sao-luu-tep-nhap/anh-goc-heo/ (chép tạm vào assets khi chạy công cụ).
- js/models/pig.js: hằng CUTE (mắt 1,5, tai 1,15, mõm 0,86, chân 0,82 qua xương arm_upper và leg_upper); đầu 1,14 lúc sơ sinh, 0,94 khi trưởng thành. Chất liệu MeshPhysicalMaterial có sheen, roughness 0,66, normalScale 0,22. Chấm sáng trắng trong mắt gắn vào xương đầu (hàm sparkles: nhãn cầu chỉ chịu xương mắt khoảng một nửa trọng số, nên vị trí tính theo mắt đã phóng to thật).
- Kiểm tra: chụp heo đực, heo cái nhiều góc, start, place, identify, kitten, growth, finale không lỗi; S8 resetCheck OK; 133/133 test. Chưa thử trong trình duyệt thật.

### 2026-12-12 (tối, sau cùng), Claude: TN8 heo đực, heo cái, heo con dùng mô hình piglet.glb, đổi màu

- Người dùng tải D:\piglet.glb ("Piglet" của grs, Sketchfab, CC-BY-4.0; 17.552 tam giác, 54 xương, một động tác PigletWalk 1,67 s, đi tại chỗ) và muốn heo đực, heo cái, heo con dựa trên mẫu, đổi màu phân biệt.
- Đã chép vào assets/thi-nghiem-8/piglet.glb (3,6 MB). tools/make-pig-glb.mjs ghi js/models/pig-data.js (khoảng 1,2 MB): cây nút glTF, lưới có skin (mảng typed base64), ma trận bind ngược, các track xoay và dời của động tác đi (bỏ track scale). tools/anh-heo-glb.html làm heo-con.webp (màu gốc), heo-nai.webp (hồng đậm), heo-duc.webp (nâu đỏ) và heo-normal.webp. Hai ảnh png trung gian đã chuyển sang ../_sao-luu-tep-nhap/anh-goc-heo/. index.html nạp pig-data.js trước pig.js.
- js/models/pig.js (bản trước: ../_sao-luu-tep-nhap/pig-truoc-glb-2026-12-12.js): glbPig dựng lại cây nút với T.Bone và T.SkinnedMesh, bind với ma trận đơn vị (ma trận bind ngược của tệp đã dẫn thẳng từ xương đến đỉnh). Xoay -90° quanh y, tỉ lệ 0,32. Tư thế đứng là trung bình 40 khung của động tác đi (tư thế gốc của tệp và từng khung đều có chân nhấc), hạ xuống cho móng thấp nhất chạm y = 0. 'lie' thu nhỏ xương arm_upper và leg_upper còn 0,3. setAge đổi tỉ lệ toàn thân (như cũ) và đầu (1 lúc sơ sinh, 0,78 khi trưởng thành). API mới walk(on, speed); update lắc đầu, đuôi, tai khi đứng. glow, highlight giữ tên cũ. Hàm vẽ heo cũ còn, chỉ dùng khi thiếu tệp dữ liệu. Mo.pigReady(fn) báo khi ảnh da tải xong, exp8.js chụp lại ảnh thẻ lúc đó.
- exp8-born.js: heo con bước khi đi lại (từ giai đoạn lớn dần). exp8-cells.js: heo bước khi vào bàn. js/three/prim.js disposeTree: thêm skeleton.dispose() cho lưới có xương (texture xương bị sót khi làm lại).
- Kiểm tra: chụp start, place, pigClose (đực, cái, nhìn nghiêng), identify, cells, fert, kitten, growth, adultCat, finale đều chạy đến cuối, không lỗi. Kịch bản mới S8 resetCheck chạy thí nghiệm hai lần liền: lần 1 còn thêm 3 texture dùng chung giữ lại có chủ ý (ảnh tinh trùng, ảnh trứng, da heo con), lần 2 giống hệt lần 1, nên không rò rỉ. TN7 resetCheck OK. 133/133 test. Chưa thử trong trình duyệt thật.
- Còn mở: mô hình không có vú heo nái và mắt luôn mở (ghi trong SPEC-NOTES); có giữ piglet.glb và butterfly.glb trong git không.

### 2026-12-12 (tối, cuối), Claude: TN7 bỏ thẻ LÁ CÂY, sâu tự ăn lá nó đậu; bướm mới nở cánh xanh lá

- Người dùng: "bỏ thao tác bỏ lá cây cho sâu ăn, sâu ăn trực tiếp lá mà sâu đậu", bướm nở ra dùng mô hình butterfly.glb nhưng màu khác.
- Khay còn 4 thẻ (exp7.js: CARDS, ảnh thẻ, vùng thả của sâu, gợi ý nhấp nháy). exp7-egg.js: sâu nở bò lên mặt lá xong, chờ 2,4 s rồi gọi X.feed() (exp7-larva.js). Sâu bò ra mép gần của lá lớn leafA (điểm mép tìm bằng tia chiếu xuống mặt lá) và ăn từ v 0,12 đến 0,52, tránh cụm trứng ở v 0,62. hostplant.js: leafA có bites với hai tùy chọn mới biteV và biteScale (0,7). Lá rời 1,3 cũ không còn. Logic không đổi, code tự gọi applyFeed. Bản trước: ../_sao-luu-tep-nhap/exp7-larva-truoc-bo-the-la-2026-12-12.js và exp7-truoc-bo-the-la-2026-12-12.js.
- Bướm mới nở: look 'young', ảnh cánh xanh lá buom-la.webp (tools/anh-buom-glb.html thêm recolor(148, 0.44, 0.7)); butterfly-data.js có thêm green (khoảng 700 KB). Mo.butterflyReady chờ đủ ba ảnh.
- SPEC-NOTES (mục 2026-12-12), HUONG-DAN (bước 1, 8, 12, đoạn tài nguyên), trợ giúp exp7.vi.js đã sửa. tests/shots.js: thêm cảnh eating, sửa larva, fed, quick.
- Kiểm tra: chụp start, larva, eating, fed, pupa, emerging, adult không lỗi, lá bị cắn khuyết đúng mép gần, bướm mới nở xanh lá; resetCheck OK; 133/133 test. Chưa thử trong trình duyệt thật.
- Còn mở: chip "ĐÃ CHO SÂU ĂN ✓" vẫn giữ chữ của md dù học sinh không còn cho ăn; hỏi người dùng nếu muốn đổi.

### 2026-12-12 (tối, sau), Claude: bướm trưởng thành TN7 dùng mô hình butterfly.glb của người dùng

- Người dùng tải D:\butterfly.glb ("Butterfly" của Tyler Lazzareschi, Sketchfab, CC-BY-4.0; Morpho xanh, 2.424 tam giác, 2 cánh rời + thân có chân, không có xương hay hoạt ảnh) và chọn: dùng cho cả hai con, bướm đực đổi cam.
- Đã chép vào assets/thi-nghiem-7/butterfly.glb (3,2 MB). tools/make-butterfly-glb.mjs đọc GLB (các ma trận nút gộp lại chỉ là tỉ lệ 0,01), ghi js/models/butterfly-data.js (Lab.assets.butterflyGlb: parts wing1, wing2, body và hai ảnh cánh webp 1024 px), khoảng 560 KB. tools/anh-buom-glb.html làm buom-xanh.webp và buom-cam.webp (điểm ảnh xanh, tím đổi sang cam, giữ độ sáng nên còn gân). index.html nạp butterfly-data.js trước butterfly.js.
- js/models/butterfly.js (bản trước: ../_sao-luu-tep-nhap/butterfly-truoc-glb-2026-12-12.js): glbButterfly xoay trục mô hình (x, y, z) thành (y − 2,45, −z, −x) nhân 0,42: mũi +x, lưng +y, cánh theo ±z, bản lề cánh ở gốc. FEET = 0,51 × 0,42 (chân dài nhất), tail = (1,8 − 2,45) × 0,42. API giữ nguyên (mode, hold, angle, update, setWingSize, look, scale). Ảnh cánh nạp ngay khi tệp chạy; Mo.butterflyReady(fn) báo khi xong, exp7.js chụp lại hai ảnh thẻ trong khay lúc đó (trước đó thẻ ra màu đen). Hàm bướm vẽ tay cũ vẫn còn, chỉ dùng khi thiếu tệp dữ liệu.
- Ghi công: thêm một dòng cuối APP.help của exp7.vi.js; HUONG-DAN có đoạn về mô hình và cách làm lại tệp dữ liệu.
- Kiểm tra: chụp start, pair, mating, mated, fertDone, laying (mới), laid, eggs, fed, cut, emerging, adult, finale đều chạy đến cuối, không lỗi; resetCheck OK; 133/133 test. Chưa thử kéo tay trong trình duyệt thật.

### 2026-12-12 (tối), Claude: ảnh chậu cây hoa thật cho TN7 (billboard + lá, cành 3D), ĐÃ HOÀN TÁC

- Người dùng xem và thấy xấu, yêu cầu để chậu cây như cũ. Đã chép lại hostplant.js từ bản sao lưu, bỏ thay đổi turntable.js, bỏ ảnh chậu cây khỏi công cụ ảnh và khỏi tn7-tn8-photos.js, bỏ kịch bản chụp "turned", sửa lại HUONG-DAN. Giữ kịch bản "resetCheck". Ảnh gốc chậu cây vẫn ở ../_sao-luu-tep-nhap/anh-goc-thu-tinh/chau-cay-hoa.png. Ghi chép bên dưới chỉ để tham khảo.

- Người dùng gửi ảnh chậu cây hoa tách nền và yêu cầu: ảnh billboard giữa bàn, bóng đổ mềm, giữ 2 đến 3 lá và 1 cành 3D, camera luôn nhìn từ phía trước.
- Đổi tên các công cụ ảnh cho chung TN7 và TN8: tools/anh-tn7-tn8.html (thêm việc 'plant', A 70, giữ mảnh ≥ 0,2%), tools/make-tn7-tn8-photos.mjs, js/content/tn7-tn8-photos.js (Lab.assets.exp7.plant, 956 × 1400). Ảnh gốc PNG ở ../_sao-luu-tep-nhap/anh-goc-thu-tinh/.
- js/models/hostplant.js (bản cũ: ../_sao-luu-tep-nhap/hostplant-truoc-anh-chau-2026-12-12.js): khi có ảnh thì bỏ chậu, đất, thân chính, cành và lá bên trái, lá ngọn, hoa và nụ 3D; thêm mặt phẳng ảnh cao 3,7 (miệng chậu ở y 1,57), MeshBasicMaterial alphaTest 0,08, xoay quanh y theo hướng nhìn của camera trong onBeforeRender (trừ góc xoay của chậu), P.blobShadow 0,95 × 0,42 dưới đáy. Giữ: leafA và cuống (cuống nay mọc từ miệng chậu), cành đậu, lá trên cành. flowerAt dời về chùm hoa nhỏ bên trái ảnh (-0,94; 2,64; 0,12). Mọi neo khác (branchAt, leafTop, egg) không đổi, nên các tệp exp7-*.js không phải sửa.
- Camera của TN7 vốn không quay quanh (mọi góc chụp có yaw 0). Thứ xoay được là turntable: thêm userData.turnYawMax trong js/three/turntable.js; chậu cây đặt 30°. Ảnh được chọn (không noPick) để nhấn lên ảnh là xoay được.
- Hạn chế đã biết: lá và cành 3D to hơn nhiều so với lá trong ảnh (lá to dài 2,5, lá ảnh khoảng 0,5), vì trứng, sâu, thước đo và các góc chụp đều theo kích thước cũ. Muốn khớp hơn phải dời và thu nhỏ mọi neo trong exp7-*.js.
- Kiểm tra: chụp start, pair, mating, mated, fertDone, laid, eggs, larva, fed, pupa, cut, emerging, adult, finale, turned (dừng ở 0,524 rad) đều không lỗi; resetCheck: LÀM LẠI cho snapshot giống lúc mới mở. 133/133 test. Hai nhãn "NHỘNG" ở bước nhộng có từ trước (bản HEAD cũng vậy). Chưa thử kéo tay trong trình duyệt thật.
- HUONG-DAN: đoạn mở đầu TN7, đoạn xoay mẫu vật, đoạn thư mục assets.

### 2026-12-12 (chiều, muộn), Claude: ảnh thật cho màn thụ tinh của bướm (TN7) và heo (TN8)

- Người dùng gửi 4 ảnh tách nền: tinh trùng bướm, trứng bướm, tinh trùng heo, trứng heo. Ảnh 3 và ảnh 4 là cùng một tệp (đều là tinh trùng heo), nên chưa có ảnh trứng heo. Trứng heo vẫn là mô hình 3D cũ (vỏ trong suốt, chất tế bào, nhân). Cần xin lại ảnh trứng heo.
- Ảnh: tools/anh-thu-tinh.html (nay là tools/anh-tn7-tn8.html, Edge chạy ngầm) xóa đốm nhiễu và dấu ngôi sao (chỉ giữ hình liền khối lớn nhất), xoay tinh trùng cho đầu quay sang phải, cắt viền. tools/make-fert-photos.mjs (nay là tools/make-tn7-tn8-photos.mjs) lưu webp vào assets/thi-nghiem-7, assets/thi-nghiem-8 và nhúng vào js/content/fert-photos.js (nay là js/content/tn7-tn8-photos.js; Lab.assets.exp7.sperm/egg, Lab.assets.exp8.sperm; index.html nạp sau exp8.vi.js). Ảnh PNG gốc ở ../_sao-luu-tep-nhap/anh-goc-thu-tinh/.
- TN7 (js/experiments/exp7-bfly.js, css/app.css .fert-*): khung nền tối cao 260px, trứng là ảnh, tinh trùng vẽ lên canvas theo từng dải dọc lệch hình sin (đuôi uốn, đầu đứng yên), đi theo đường cong Bézier đến lỗ noãn (MICRO = 50,3%, 7,4% của ảnh trứng), chúi đầu vào và mờ đi; chấm nhân xanh trôi đến nhân trứng (NUC), rồi .fert-glow phát sáng và trứng có drop-shadow. Logic và chữ giữ nguyên (L.applyFertilization, MD.labels.zygote, nút TIẾP TỤC).
- TN8 (js/models/cells.js Mo.sperm): ảnh tinh trùng heo trên một dải PlaneGeometry 56 đoạn, đỉnh lệch hình sin để đuôi uốn; tâm đầu ở gốc tọa độ, mũi về +x. Còn hàm oldSperm nếu thiếu ảnh. Mo.egg có thêm api.nucleus. exp8-cells.js: faceTo chỉ xoay trong mặt phẳng ảnh (không thấy cạnh mỏng); fertilize: tinh trùng chui qua vỏ (depthTest tắt để thấy xuyên vỏ) rồi mờ, chấm nhân xanh đến nhân trứng, setZygote. Bản cells.js cũ: ../_sao-luu-tep-nhap/cells-truoc-anh-tinh-trung-2026-12-12.js.
- tests/shots.js: thêm exp7 fertOpen/fertSwim/fertIn/fertNuc/fertDone, exp8 fertReady/fertGo/fertIn/fertNuc. Đã chụp và xem, không lỗi; exp8 zygote, embryo vẫn chạy. 133/133 test đạt. Chưa thử kéo tay trong trình duyệt thật.
- HUONG-DAN: bước 4 của TN7, bước 5 của TN8, đoạn thư mục assets.
- Lưu ý chụp ảnh: thư mục lưu ảnh của shoot5.sh phải là đường dẫn đầy đủ, đường dẫn rút gọn làm Edge không ghi được tệp.

### 2026-12-12 (chiều, sau), Claude: lấy lại hình bướm và chuột cũ (bản sáng 9/12, commit e67a30c)

- js/models/rat.js: chép nguyên bản của e67a30c (chuột tròn kiểu hamster). API giống hệt bản giống thật nên thí nghiệm 4 không phải sửa. Bản giống thật cất ở ../_sao-luu-tep-nhap/rat-giong-that-2026-12-12.js.
- js/models/butterfly.js: Mo.butterfly lấy lại hình của e67a30c (thân tròn, bướm đực cánh cam, bướm cái cánh xanh dương, gân sẫm, chấm trắng) nhưng giữ API mới (o.look, o.scale, mode 'rest', api.tail, Mo.BUTTERFLY_FEET) và chân xòe của bản giống thật, kéo dài cho hợp thân to (FEET 0.13 thành 0.27). Phần vẽ cánh của bản giống thật đã bỏ khỏi file; bản đầy đủ ở ../_sao-luu-tep-nhap/butterfly-giong-that-2026-12-12.js. Trứng, sâu, nhộng giữ nguyên.
- Đã chụp: exp7 pair, mating, laid, adult; exp4 placed, airGo, food. Không lỗi. Test 133/133. Chưa commit.

### 2026-12-12 (chiều), Claude: TN 5 phần quả: chậu cây, ngày 3 đến 7 chậm hơn, quả xanh ở ngày 7

- js/models/tomato-plant.js (bản cũ: ../_sao-luu-tep-nhap/tomato-plant-truoc-chau-2026-12-12.js): chậu đất nung có vành và lớp đất (texture canvas), rễ thu gọn trong chậu (không chạm bàn). Ba quả "khác" trước đây đỏ sẵn từ ngày 7, giờ bắt đầu xanh; ripenOthers(k) đổi xanh → vàng cam → đỏ (k = 0 ngày 14, 1 ngày 30), hai quả non gần ngọn vẫn xanh.
- js/experiments/exp5-fruit.js: Ngày 0 → 3 héo và sẫm, bầu nhụy chỉ phình 15%; Ngày 3 → 7 chạy 4,2 giây (trước 2,4): cánh rụng trong nửa đầu, bầu nhụy phình mượt (smoothstep), nhãn BẦU NHỤY → QUẢ hiện khi đã qua 55% đoạn này, bầu nhụy chỉ sáng nhẹ (0,12) để vẫn xanh. Màn trắng chuyển cảnh chậm hơn (0,7 và 0,9 giây).
- js/models/tomato.js: wilt(k) làm nhị teo (bao phấn, chỉ nhị, hạt phấn co về chân chóp 35%).
- tests/shots.js: thêm cảnh d3, d5. HUONG-DAN.txt: sửa bước 8 và 9.
- Đã chụp: d3, d5, d7, d14, d30 không lỗi. Test 133/133. Chưa commit.

### 2026-12-12 (sau), Claude: TN 5 có ảnh hoa thật và ong thụ phấn thay que lấy phấn

- Ảnh: assets/thi-nghiem-5/hoa-ca-chua-that.webp và ong.webp, nhúng vào js/content/exp5-photos.js (mới, thêm vào index.html sau exp5.vi.js) bằng tools/anh-tn5.html và tools/make-exp5-photos.mjs. Ảnh gốc PNG để ở ../_sao-luu-tep-nhap/anh-goc-tn5 (không đưa vào git vì nặng 9 MB).
- js/experiments/exp5.js: thẻ ảnh hoa thật ở bảng bên phải (từ lúc đặt hoa đến lúc mở cắt dọc) và ở đầu bảng thông tin; thẻ khay `stick` giờ là "Ong" (ảnh ong), ẩn cho tới khi bấm THỰC HIỆN THỤ PHẤN, mờ sau khi thụ phấn; thả ong sai chỗ có lời nhắc riêng (APP.beeToAnther, APP.beeToStigma) và ong bay lượn ở đó.
- js/experiments/exp5-pollen.js viết lại: con ong là sprite ảnh, neo ở đầu ong, bay theo đường cong, rung khi lấy phấn, hạt phấn bám chân và bụng, nhãn "ĐÃ MANG PHẤN", chạm đầu nhụy rồi bay đi. Logic giữ tên `stick` nên luật và test không đổi.
- js/core/audio.js thêm âm "buzz". css/app.css thêm .photo-card, .real-photo, .photo-cap, .info-photo. tests/shots.js: thêm cảnh info, buzz, beeStigma, beeWrong; loaded chờ 7 giây (ong lâu hơn que).
- SPEC-NOTES.md ghi việc thay que bằng ong (kèm ghi chú: hoa cà chua chủ yếu do ong nghệ rung thụ phấn, ảnh là ong mật). HUONG-DAN.txt sửa bước 1, 2, 5, 6 và thêm đoạn về assets/thi-nghiem-5.
- Đã chụp kiểm tra: placed, info, pollen, buzz, loaded, beeStigma, beeWrong, fert, d7 không lỗi. Test 133/133 đạt. Chưa thử kéo thả bằng tay trên trình duyệt thật. Chưa commit.

### 2026-12-12, Claude: hoa cà chua TN 5 vẽ lại theo ảnh thật và hình cắt dọc của người dùng

- js/models/tomato.js, chỉ phần Mo.tomatoFlower (bản cũ: ../_sao-luu-tep-nhap/tomato-hoa-cu-2026-12-12.js). Cánh hoa dài hẹp nhọn có gân, năm bao phấn dính thành chóp có rãnh dọc (mỗi bao phấn là một shell nên cắt dọc được), chỉ nhị ngắn, vòi nhụy và đầu nhụy hai thùy nhô trên chóp, đài hẹp có lông, đế hoa, cuống có lông, lá kép răng cưa. Lát cắt bầu nhụy: mặt cắt vẽ bằng canvas (vách, hai ngăn, giá noãn) và 24 noãn nhỏ có cuống (cuống là con của noãn, dùng chung vật liệu nên mờ cùng noãn ở bước thụ tinh).
- Giữ nguyên API và các mốc: Y0, stylePath (Y0+1.5 đến Y0+0.36), ovulePos, ovules, at, box (petal và flower rộng thêm thành 1.75). onStigma hạ từ Y0+1.56 xuống Y0+1.53, at.anther và at.antherTip hạ nhẹ theo chóp mới.
- Đã chụp kiểm tra: placed, ready, male, d7, seeds đều không lỗi. Kịch bản tube hay bị quá thời gian chụp (cả trước khi sửa), các kịch bản sau nó vẫn chạy qua bước ống phấn.
- Test: 133/133 đạt. Chưa mở bằng file:// trên trình duyệt thật. Chưa commit, chưa đẩy lên GitHub.

### 2026-12-09 (khuya, cuối), Claude: commit, đẩy lên GitHub và GitHub Pages

- Rà đường dẫn: index.html, css và js không có đường dẫn ổ đĩa (D:/, C:/, file:///). Mọi tài nguyên dùng đường dẫn tương đối.
- Commit toàn bộ thay đổi hôm nay trên `feature/tuan-dev`, đẩy lên origin, rồi đưa `main` lên cùng commit (fast-forward, không force) và đẩy `main`.
- GitHub Pages đã bật sẵn từ `main`, thư mục gốc. Link: https://haccoco99999.github.io/experiment-xy12/ . Repo hiện là public.
- Tài khoản gh đang đăng nhập là danganhtuan2620-gif (quyền push, không có quyền admin), đủ để đẩy code.
- Test: 133/133 đạt.
- Còn lại: mở trang Pages trên máy thật để xem 3D chạy. Việc tùy chọn: hoa và quả cà chua TN 5, gà con TN 3, bướm TN 7.

### 2026-12-09 (khuya, tiếp), Claude: cây TN 1, 2, 5 vẽ lại cho giống ảnh thẻ trang chủ (cách 2, giữ chuyển động và logic)
- Người dùng muốn hình trong thí nghiệm giống 4 ảnh thẻ Thực vật, trừ TN 6. Không dán ảnh phẳng (không lớn, héo, xoay được); vẽ lại mô hình 3D.
- TN 1, js/models/plants.js (phần cây): giống cây đậu xanh thật: 2 lá mầm dày sát đất, 1 đôi lá đầu hình tim mọc đối, 2 lá kép 3 lá chét, búp lá non trên ngọn; thân hơi cong; lá nghiêng mặt về người xem (roll theo cos yaw). Vẫn 5 cụm lá theo đúng thứ tự và ngưỡng rụng cũ, API set/blend/idle giữ nguyên nên Lab.logic.exp1 không đổi.
- TN 2, js/models/cabbage.js: cây xanh trong chậu (không nêu loài, quyết định 2026-11-10): thân thẳng, 6 cặp lá mọc đối hình bầu dục nhọn, 2 nhánh bên, chùm lá non trên ngọn. Pick leaf/stem, glow, vigor, các hộp và soilPath giữ nguyên; STEM_H 1.3 lên 1.45.
- TN 5, js/models/tomato-plant.js: lá chét rộng có răng cưa và gân (texture lá), xanh đậm hơn. Bố cục cây, rễ trên bàn, quả, hoa giữ nguyên.
- Bản cũ ở _sao-luu-tep-nhap/plants-cu, cabbage-cu, tomato-plant-cu (2026-12-09).
- tests/shots.js: tham số cam=tx,ty,tz,dist,yaw,pitch để chụp gần sau mọi cảnh.
- Kiểm tra: node --test 133/133; ảnh exp1 healthy, dry, cold, dark, combo; exp2 placed, photo, root, lens, synth, finale; exp5 d7, d30, finale: không lỗi console. Chưa thử file:// trên máy thật.

### 2026-12-09 (khuya, tiếp), Claude: ảnh tách nền cho 4 thẻ Thực vật ở trang chủ
- Người dùng gửi 4 ảnh (đậu xanh, cây trong chậu, cà chua, cây con từ hạt củ lá) cho thẻ TN 1, 2, 5, 6. Lưu thành assets/the-trang-chu/exp1, exp2, exp5, exp6 .webp (cùng chỗ với ảnh động vật, không dùng tên card-*.png người dùng gợi ý vì trang phải chạy từ file:// qua js/core/home-photos.js).
- tools/tach-nen-anh.html nhận ?ids=..., có tùy chọn clear (exp1: bỏ hẳn vầng sáng góc ảnh, nếu không sẽ thấy cạnh vuông). tools/make-home-js.mjs nhận đủ 8 thẻ, chỉ ghi ảnh có trong kết quả. home-photos.js khoảng 1 MB.
- css/app.css: thẻ .plant phóng to 1.05 trong 0.3 s (ease) khi rê chuột. Thẻ Động vật giữ nguyên hiệu ứng cũ. Không đổi index.html, app.js, liên kết.
- Kiểm tra: node --test 133/133, chụp trang chủ bằng file://: 8 thẻ đều có ảnh, không viền trắng.

### 2026-12-09 (khuya, tiếp), Claude: TN 6 vẽ lại 4 cây theo bảng hình mẫu (4 hàng x 4 giai đoạn)
- Người dùng gửi lại bảng hình mẫu và yêu cầu hình từng giai đoạn phải giống như vậy. Bản trước còn lá nằm ngang nên nhìn từ trước gần như không thấy.
- js/models/sprouts.js: vẽ lại vật mẫu và hàm lớn lên, tách thành bean, sweet, potato, kalan. Bản cũ ở _sao-luu-tep-nhap/sprouts-truoc-ve-lai-2026-12-09.js.
  Đậu: hạt xanh có rốn trắng, rễ trắng mập cong xuống, thân mầm cong kéo hai lá mầm dày ra, vỏ hạt nằm lại, đôi lá thật hình tim. Khoai lang: củ hồng tím nhọn hai đầu, mầm tím, chồi tím lá non, dây lá tim xanh. Khoai tây: mầm xanh mập ở mắt trên, mầm trắng ở mắt sát đất, rễ từ gốc mầm bò qua củ, lá kép lá chét rộng. Thuốc bỏng: lá dày khía tròn (ExtrudeGeometry) nằm nghiêng, chồi ở 6 khía, ngày 14 lá mẹ héo hết, còn 3 cây con.
- Mọi lá nghiêng mặt về phía người xem (holder có roll = -0.8 cos(ang)), giống tranh.
- Mốc: giai đoạn 1 = ngày 0, 2 = ngày 2 đến 4, 3 = ngày 7, 4 = ngày 14 (t = 1); t từ 1 đến 2 là cây trưởng thành.
- tests/shots.js: thêm cảnh strip (kind=0..3, ts=các mốc t) đặt một loại cây ở nhiều giai đoạn cạnh nhau để so với bảng hình mẫu.
- Kiểm tra: node --test 133/133. Ảnh exp6 d4, d14, zoom, zoomPotato, finale, twoFinale và strip cả 4 loại: không lỗi console. Đo trong Node: một lần dựng lại 4 chậu khoảng 15 ms, chỉ dựng lại khi t đổi 1%. Chưa thử file:// trên máy thật.

### 2026-12-09 (khuya, tiếp), Claude: TN 6 cây lớn qua 4 giai đoạn theo ảnh tham khảo
- Người dùng gửi ảnh 4 chuỗi phát triển (đậu xanh, khoai lang, khoai tây, thuốc bỏng) và yêu cầu cây lớn đúng 4 giai đoạn, giữ nguyên thao tác và logic.
- js/models/sprouts.js: viết lại phần vật mẫu và phần lớn lên (hàm life(t)). Mốc t theo LIFE trong exp6-lapse.js (ngày 14 = 1, cây trưởng thành = 2). Lá dùng hình 'heart' mới trong prim.js. Hình lá được dùng chung (userData.shared), clear() không xóa hình dùng chung.
- setLife chỉ dựng lại khi t đổi 1% (khoảng 100 lần từ ngày 0 đến ngày 14). Đo trong Node: một lần dựng lại cả 4 chậu khoảng 10 ms, khoảng 730 khối ở t=2.
- Mầm xanh và mầm trắng của khoai tây hiện cùng lúc vì thí nghiệm không có chế độ sáng/tối. Ghi ở SPEC-NOTES.md. HUONG-DAN.txt có thêm đoạn mô tả 4 giai đoạn.
- Kiểm tra: node --test 133/133. Ảnh chụp tự động exp6 d4, d14, zoom, zoomPotato, finale, twoFinale và lifeAt ở t = 0, 0.3, 0.6, 0.78, 1, 2: không lỗi console. Chưa mở thử bằng file:// trên máy thật, chưa đo trên máy yếu.
- Còn lại (cách 2): gà con TN 3, bướm TN 7, chỉnh heo TN 8.

### 2026-12-09 (khuya, tiếp), Claude: chuột bạch TN 4 làm lại giống thật (cách 2: nâng cấp mô hình 3D, từng con một)

- Người dùng chọn "cách 2": nâng cấp mô hình 3D của từng con vật cho gần ảnh mẫu trên trang chủ, giữ nguyên mọi cử động. Thứ tự đã đề xuất: chuột (xong), gà con TN 3, bướm TN 7, heo TN 8 (chỉ tinh chỉnh).
- `P.loft` chuyển từ `pig.js` sang `js/three/prim.js` để các con vật dùng chung.
- `js/models/rat.js` (bản cũ ở `_sao-luu-tep-nhap/rat-cu-2026-12-09.js`):
  - thân hình quả lê dài, mông tròn, bụng sát đất;
  - đầu thon thành mõm nhọn, mũi hồng, mắt đen có ánh sáng, tai to mỏng màu hồng;
  - 7 sợi ria mỗi bên;
  - chân trước có lông, cổ tay hồng; bàn chân hồng có 4 ngón;
  - đùi sau và bàn chân sau dài;
  - đuôi hồng dài có vân vòng, lắc nhẹ, cong nhiều hơn khi đi.
- Không đổi API. Đã dời các điểm đường khí (AIR), `lungsWorld`, `mouthWorld` và phổi cho khớp đầu mới. `exp4-wfw.js`: chuột đứng gần khay thức ăn và bát nước hơn (1.42 và 1.3).
- Kiểm tra:
  - 133/133 test đạt;
  - ảnh chụp `ratClose` (kịch bản mới, tham số yaw, dist, pitch) ở nhiều góc, cùng `placed`, `air`, `airGo`, `food`, `water`, `waste`, `finale`: 0 lỗi console;
  - chế độ nhìn xuyên (`setXray`, `xray=1`) không chụp được vì quá thời gian. Thí nghiệm không còn dùng chế độ này nên chưa sửa.
- Tiếp theo: gà con (`js/models` của TN 3).

### 2026-12-09 (khuya, sau), Claude: ảnh thật cho 4 thẻ Động vật ở trang chủ

- Người dùng gửi 4 ảnh nền trắng (gà con, chuột bạch, bướm, heo). Tách nền bằng `tools/tach-nen-anh.html` (chạy trong Edge chạy ngầm):
  - nền được loang từ mép ảnh và dừng ở chỗ màu đổi gắt, nên lông trắng của chuột không bị xóa;
  - trong phần nền dùng "colour to alpha" so với màu trắng, nên bóng và vầng sáng thành trong suốt mềm.
- `tools/make-home-js.mjs` lưu `assets/the-trang-chu/expN.webp` (480 px) và tạo `js/core/home-photos.js` (khoảng 518 KB).
- Trang chủ:
  - `index.html` có thêm thẻ script trước `app.js`;
  - `app.js` dùng ảnh nếu có, nếu không thì dùng hình SVG như cũ;
  - CSS `.exp-photo`: phóng 1.08 lần khi rê chuột vào thẻ, có bóng đổ nhẹ.
- Đường dẫn #exp3, #exp4, #exp7, #exp8, bố cục thẻ và thí nghiệm không đổi.
- Kiểm tra: 133/133 test đạt. Đã chụp trang chủ và ảnh phóng to trên nền oval kem: không viền trắng. Chưa thử bằng tay hiệu ứng rê chuột.
- Ảnh gốc 2048 px không chép vào dự án; chúng chỉ còn trong thư mục tạm của phiên này.

### 2026-12-09 (khuya), Claude: TN 8 rút gọn + heo thật hơn; TN 7, 6, 4 sửa theo yêu cầu dài

- TN 8, logic (`js/logic/exp8.js`): bỏ kính lúp, `applyZygoteClick`, `decideKitten`, `applyKitten` và các cờ quan sát bằng kính; thêm `born` và `applyBirth`. Từ hợp tử đến heo trưởng thành, `promptKey` trả về `watchTask` ("Hãy quan sát. Thời gian tự chạy, em không cần bấm gì.").
- TN 8, giao diện: khay chỉ còn heo đực và heo cái. Các mốc thời gian không bấm được (`tl.auto`). `X.tlRun` chạy lần lượt từng mốc, `X.autoNext` tự sang giai đoạn sau. Nút TIẾP TỤC chỉ còn ở giai đoạn 1 và 2. Sau mốc trưởng thành, chương trình tự sang phần xếp thẻ. Không còn bước "so sánh heo con".
- TN 8, mô hình: `pig.js` viết lại (bản cũ ở `_sao-luu-tep-nhap/pig-cu-2026-12-09.js`):
  - thân và đầu là mặt "loft" liền;
  - tai dựng, chân ngắn có móng chẻ đôi, đuôi xoắn;
  - heo nái có 2 hàng vú;
  - API giữ nguyên.
- TN 8, tế bào và thai: `Mo.egg` bỏ 18 hạt nhỏ; trứng có màng trong, chất tế bào, nhân và hạch nhân. `Mo.fetus`: đuôi cuộn áp vào thân khi k từ 1.3 đến 2.
- TN 8, chữ: bỏ chữ về kính trong `help` và một dòng ở mốc Ngày 35.
- TN 7: bỏ chấm vàng trên nhộng (là của bướm vua, bướm trắng ở đây không có). Đã chụp lại mating, fed, emerging, adult, quick, finale: ổn. Lỗ trên lá nằm đúng chỗ sâu ăn (các đốm trắng phía dưới là vỏ trứng trên lá to).
- TN 6: khung cảnh phóng to một chậu (`SHOTS.pot`) nay cao hơn (h 4.3, cy 1.65). Trước đó nhãn mũi tên trên chậu bị khuất dưới thanh tiêu đề, còn nhãn tên chậu bị nút "QUAY LẠI" che.
- TN 4: rà kịch bản khoa học và thấy đúng: O₂ vào theo mũi, đường hô hấp rồi đến phổi; CO₂ ra theo đường ngược lại; phân và nước tiểu ra ở phía sau; phổi ở trước, dạ dày ở giữa, bàng quang ở sau. Chỉ sửa lỗi gõ "các-bô- níc" thành "các-bô-níc" (câu của người dùng) trong content, HUONG-DAN, SPEC-NOTES, shots.js.
- `tests/shots.js`: S8 từ hợp tử trở đi chỉ chờ (không bấm). Thêm `pigClose` (tham số `pig`, `yaw`, `dist`, `pitch` trên URL) và S6 `zoomPotato`.
- Kiểm tra:
  - `node --test "tests/*.test.js"`: 133/133 đạt (bớt 2 bài vì bỏ kính lúp ở TN 8);
  - ảnh chụp Edge, 0 lỗi console: S8 (place, pigClose, cells, zygote, embryo, fetus, kitten, growth, adultCat, finale), S7 (mating, fed, emerging, adult, quick, finale), S6 (samples, lens, water, d14, zoom, zoomPotato, classify, finale, twoFinale), S4 (air, airGo, finale);
  - chưa thử bằng tay qua file://.
- Còn mở:
  - chữ lớn "Ngày 110" (caption) đè lên hình thai;
  - vạch nứt vẫn hiện trên vỏ nhộng rỗng;
  - chưa đọc được mức dùng (không có công cụ get_usage trong phiên này).

### 2026-12-09 (tối), Claude: TN 7 giống thật hơn theo yêu cầu dài của người dùng (giữ logic)

- `butterfly.js`: cánh vẽ bằng mã, màu nhạt: đực vàng kem vân đen mảnh, cái trắng xám đầu cánh xám đen và vài chấm đen mờ. Thân nhỏ, mảnh; 3 cặp chân gập khớp, bàn chân ở y = -`Mo.BUTTERFLY_FEET` (0.13). Kiểu cánh mới `rest`; `api.tail` = đầu mút bụng. Cánh có chút phát sáng (emissiveMap) để mặt khuất sáng không bị xỉn. Sâu xanh lá nhạt, mắt sẫm. Nhộng sẫm hơn khi sắp nở (aged 0x2c3122).
- Bỏ ảnh bướm xanh: `assets/buom-cai-canh.png`, `tools/cat-anh-buom.ps1`, `js/models/butterfly-wings.js` đã chuyển sang `D:/thi-nghiem-hoc-sinh/_sao-luu-tep-nhap/2026-12-09-buom-cai-anh/`; bỏ thẻ script, phần trong `make-bg-js.mjs` và dòng trong HUONG-DAN. Bướm mới nở giống bố (màu kem), cỡ 0.62.
- `exp7.js`: `X.spot.branch(u)`, `X.spot.perch(u, scale)` đặt chân lên mặt cành (bán kính cành 0.07 đến 0.03), `X.spot.uAtX(x)`. Bỏ chip "ĐÃ QUAN SÁT BÊN TRONG NHỘNG".
- `exp7-bfly.js`: giao phối quay lưng, chạm đuôi (khoảng cách tính từ `tail`), cánh gập (hold 1.55 và 1.25 để cánh không cắt nhau), giữ nguyên tới lúc bướm cái bay đi đẻ. Đẻ trứng: lộn ngược dưới lá, chân chạm lá, đuôi ở cụm trứng.
- `exp7-egg.js`: `X.LEN` nhỏ đi (0.19 đến 0.52). `exp7-larva.js`: lột xác 4.4 giây, da cũ hiện dần rồi nhăn lại; nhộng cỡ `X.PUPA` = 0.7; khi hóa nhộng gọi `L.openCutaway` + `L.observeCutaway` (logic không đổi) để nút vũ hóa mở ngay.
- `exp7-pupa.js` viết lại: bỏ nút và màn mặt cắt 3D, bỏ chấm sáng, bỏ cảnh vỏ trong suốt có các bộ phận (cục tròn tím). Vũ hóa: vỏ sẫm dần 4.2 giây, nứt, bướm bò ra bám vào vỏ, cánh gập.
- `tests/shots.js`: kịch bản `cut` nay chỉ chờ nút vũ hóa; thêm `mating`, `dark`; `quick` bỏ bước bấm mặt cắt.
- Kiểm tra: `node --test "tests/*.test.js"` 135/135 đạt (tests/exp7.test.js không đổi). Ảnh chụp Edge 15 kịch bản S7 (start, pair, mating, laid, fed, cut, dark, emerging, adult, quick, finale và các bước trước đó): 0 lỗi console. Chưa thử bằng tay.
- Ghi chú khoa học: đã thêm vào SPEC-NOTES.md (bỏ mặt cắt 3D là khác md, người dùng yêu cầu). Câu hỏi mở: vạch nứt (hộp đen mảnh) vẫn hiện trong vỏ nhộng rỗng; người dùng chưa nói gì.

### 2026-12-09, Claude: TN 7 có bướm và chậu cây mới theo ảnh mẫu của người dùng

- Bướm cái: cánh là ảnh bướm xanh của người dùng. `tools/cat-anh-buom.ps1` xoay ảnh, cắt hai nửa cánh, xóa thân và râu (mô hình 3D có thân riêng), lưu ra `assets/buom-cai-canh.png`. `tools/make-bg-js.mjs` chép ảnh vào `js/models/butterfly-wings.js` (`Lab.assets.morphoWings`, có trong `index.html` trước `butterfly.js`).
- Bướm đực: cánh bướm vua cam đen được vẽ bằng mã trong `js/models/butterfly.js` (`paintMonarch`). Lý do: ảnh bướm cam người dùng gửi có chữ chìm "pngtree" phủ lên cánh, là ảnh có bản quyền, nên không dùng.
- `butterfly.js`: mỗi bên là một tấm cánh (cánh trước và sau liền nhau), dùng alphaTest. Nhịp vỗ cánh khi bay và khi đậu chậm, đều hơn. API giữ nguyên (mode, hold, update, setWingSize, angle). `Mo.butterflyLoaded/butterflyReady`: ảnh cánh giải mã bất đồng bộ, nên `exp7.js` vẽ lại biểu tượng "Bướm cái" nếu ảnh chưa xong (có cờ `X.gone` khi thoát).
- `hostplant.js`: chậu đất nung có vành dày, đất có hạt, thân nâu xanh, lá có răng cưa (alphaMap, mọi lá kể cả lá trong khay), chùm hoa hồng 5 cánh nhị vàng và nụ hồng. Mọi tọa độ tương tác giữ nguyên: `leafA`, cành đậu `branchAt`, `flowerAt` (FC), vị trí trứng, sâu, nhộng. Hoa và nụ thêm đều nằm dưới hoặc bên trái FC.
- Kiểm tra: `node --test "tests/*.test.js"` 135/135 đạt. Ảnh chụp Edge không giao diện cả 12 kịch bản S7 (start, pair, mated, laid, eggs, larva, fed, pupa, cut, adult, quick, finale): chạy hết, 0 lỗi console. Chưa thử bằng tay trên file://.
- Sửa sau (cùng ngày, theo ảnh chụp lỗi của người dùng): chấm trắng từng lòi ra ngoài mép cánh (nay vẽ trong vùng cắt của cánh), gân cánh từng tỏa ra từ một điểm như nan quạt (nay đi từ một ô gân gần thân ra mép như cánh thật). Bướm mới nở: `X.newButterfly('male', { look: 'young', scale: 0.62 })` trong `exp7-pupa.js`, nhỏ hơn bố mẹ, màu vàng nắng sang cam sang hồng san hô, viền tím than, chấm trắng (bảng `PAL.young` trong `butterfly.js`). Cánh đang hình thành trong nhộng đổi sang màu cam vàng 0xffb03a cho khớp. Kịch bản ảnh chụp mới `exp7:emerging` (bướm vừa nở treo dưới vỏ nhộng). Kiểm thử 135/135, ảnh chụp emerging, pair, adult, quick, finale: 0 lỗi.
- Thêm (theo người dùng: "sâu ăn lá thì lá phải bị lủng"): `Mo.leafPiece` với bites:true nay có 9 lỗ thủng giữa phiến lá cạnh mép, cộng các vết cắn ở mép lớn hơn (r 12 đến 21). Tất cả xếp theo v nên hiện ra đúng chỗ sâu đang bò ăn. Lá trên cây (leafA) không bị ăn, như trước. Ảnh chụp fed, pupa: 0 lỗi.
- Thêm (người dùng: lúc vừa nở hai cánh phải chụm vào nhau, đối xứng): trong `exp7-pupa.js` bướm mới nở treo dưới vỏ nhộng với hai cánh gập lên trên lưng, áp vào nhau (`hold = CLOSED = 1.6`) suốt lúc cánh nở ra và lúc phơi khô (một lần mở khép nhẹ). Bướm quay 3/4 (yaw π/2 + 0.75) để thấy cả hai cánh. Thời gian các bước không đổi. Ảnh chụp emerging, adult, finale: 0 lỗi.
- Câu hỏi mở: bướm đực (bướm vua) và bướm cái (bướm xanh) là hai loài khác nhau, ngoài đời không giao phối được. Người dùng yêu cầu như vậy; đã báo lại. Sâu và nhộng vẫn theo kiểu bướm vua, con bướm nở ra là bướm đực màu cam.
- Chưa commit (cùng với các thay đổi tối ưu và TN 3 trước đó).

### 2026-12-09, Claude: gà con, lồng kính và đèn TN 3 chân thực hơn (theo ảnh mẫu của người dùng)

- Chỉ sửa hình. `js/models/chick.js`: màu vàng bơ; ba lớp lông tơ (vỏ mỏng có `alphaMap` nhiễu từng điểm ảnh, không mipmap) quanh thân, bụng, đầu, cánh, cùng đối tượng màu với vật liệu gốc nên nhợt màu khi ốm, nằm vẫn đúng; lông phồng theo `pose.fluff`. Mắt đen bóng (clearcoat) có vòng mí nhạt, đặt trên mặt đầu; mỏ hồng cam có lỗ mũi; chân có vảy, 3 ngón trước 1 ngón sau, móng. Bỏ má hồng (vật liệu `cheek` nay là vòng mí). API (`pose`, `state`, `mats`, `update`, `snap`, `setGrowth`) và kích thước đứng không đổi.
- `js/models/cage.js`: kính trong hơn, phản chiếu vườn mạnh hơn, viền sáng mảnh (EdgesGeometry), vệt lóa xiên ở mặt trước và hai bên. Đèn: chùm sáng ấm hình nón và vũng sáng trên sàn, hiện theo `setOn(k)`; không bắt nhấp chuột.
- `tests/shots.js`: thêm `exp3:closeA`, `exp3:closeB` (nhìn gần gà). `node --test "tests/*.test.js"`: 135/135. Ảnh headless: khay, đặt chuồng, nhìn gần, kết quả đúng; console không lỗi. Chưa commit.

### 2026-12-09, Claude: dọn mã thừa và tối ưu hiệu năng

- Điểm khôi phục trước khi tối ưu: commit `9184e0a`.
- Dọn: `js/three/mat.js` bỏ 6 vân không dùng (`woodV`, `grass`, `foliage`, `bark`, `sky`, `plastic` và các hàm vẽ của chúng). `css/app.css` bỏ bộ chọn chết `.topbar` (trang chỉ có `#topbar`). Hai tệp chép mã `js/all_code.txt`, `js/rat_graphics.txt` (không trong git) chuyển ra `D:/thi-nghiem-hoc-sinh/_sao-luu-tep-nhap/`. Quét hàm không dùng và lớp CSS không dùng: không còn gì khác (các lớp `fl-*` được ghép tên khi chạy).
- Nhanh hơn: `stage.js` đọc khung canvas một lần mỗi khung hình (`S.rect()`), trước đây mỗi nhãn đọc lại sau khi ghi kiểu nên trình duyệt phải tính lại bố cục nhiều lần mỗi khung. Bản đồ bóng mặt trời chỉ vẽ lại mỗi 2 khung khi chỉ có chuyển động nhàn rỗi (`Lab.loop.idleFrame`). Độ nét tối đa 1.5x thay vì 2x. `labels.js`, `dragdrop.js`, `turntable.js`: chỉ ghi kiểu khi giá trị đổi, dùng `translate3d`. CSS: bỏ `backdrop-filter` trên khay, bảng, thanh bước, thanh trên cùng (canvas bên dưới đổi mỗi khung), trên thẻ trang chủ và nhãn nhóm; bỏ `drop-shadow` trên SVG động; tăng nhẹ độ đục nền để nhìn như cũ. `app.js`: hình trang chủ ngừng chuyển động khi thẻ ra ngoài màn hình (IntersectionObserver).
- Đã kiểm lại việc dọn khi đổi thí nghiệm hoặc làm lại: tween, ticker, setInterval, sự kiện canvas của TN 7, 8 đều đã được hủy từ trước; không cần sửa.
- Không làm: gộp các hàm nhỏ lặp ở 8 thí nghiệm (`thumb`, `V`, `flyIn`…): không làm nhanh hơn mà phải sửa cả 8 tệp.
- `node --test "tests/*.test.js"`: 135/135. Ảnh headless 8 thí nghiệm kèm nhật ký console. Chưa đo FPS trên máy thật. Chưa commit.

### 2026-12-09, Claude: xoay mẫu vật trên bàn (bàn và camera đứng yên)

- Người dùng đổi yêu cầu: bỏ xoay camera, chỉ xoay mẫu vật. Đã xóa bản xoay camera (`orbit.js`, nút trên thanh trên cùng, phần sửa `applyRig`).
- Mới: `js/three/turntable.js` (nạp sau `lens.js`). Mẫu vật là vật nằm thẳng trong scene, chân ở mặt bàn (|y| ≤ 0.3), không có `userData.noTurn` (bàn trong `env.js` có cờ này). Chuột trái hoặc ngón tay kéo trên mẫu vật, chuột phải kéo ở đâu cũng được (xoay mẫu vật gần nhất). Ngang: `rotation.y` cộng thêm, xoay 360°. Dọc: `rotation.x` nghiêng tối đa 20°. Bóng tròn (`prim.blobShadow`) được giữ phẳng. Có quán tính khi thả. Nút "Đặt lại góc nhìn" (`.turn-reset`, `css/app.css`) hiện dưới mẫu vật vừa xoay; nhấp đúp mẫu vật cũng đặt lại. `stage.js`: `newScene` gọi `Lab.turntable.reset()`, `render` gọi `update()`.
- Không tranh thao tác: chỉ bắt đầu khi kéo quá 8px, bỏ qua khi `Lab.sceneDrag` hoặc `Lab.drag` đang kéo, hoặc hộp thoại đang mở. Mốc và vùng thả tính qua `localToWorld`/`matrixWorld` nên xoay theo vật.
- `tests/shots.js`: `exp1:turn` (xoay chậu B rồi kéo thẻ bình tưới thật vào: chậu B "Có nước"), `exp5:spin`, `exp5:turned` (xoay hoa rồi kéo thẻ kính lúp, que lấy phấn thật vào bao phấn và đầu nhụy: tới bước Thụ tinh). `node --test "tests/*.test.js"`: 135/135. `HUONG-DAN.txt` cập nhật.
- Chưa kiểm: cảm ứng và chuột phải trên máy thật; xoay khi thí nghiệm đang tự chạy hiệu ứng. Khi nghiêng, đế mẫu vật có thể lún nhẹ vào mặt bàn ở mép trước. Chưa commit.

### 2026-12-09, Claude: hoa cà chua (TN 5) đẹp hơn theo ảnh mẫu của người dùng

- Chỉ sửa phần hình trong `js/models/tomato.js` (`Mo.tomatoFlower`): cánh hoa có gân và hơi khum, đài và lá thành phiến lá có gân (lá xuyên sáng), bao phấn có rãnh, bầu nhụy, vòi nhụy, thân có vân da, đế gỗ vát cạnh. Hình trong khay chụp từ chính mô hình nên cũng đổi theo.
- Không đổi: vị trí các bộ phận, các mốc `at`, các hộp thả `box()`, cách bắt nhấp chuột, các hàm cắt, héo, rụng cánh. Logic, bước, chữ, âm thanh không sửa.
- `node --test "tests/*.test.js"`: 135/135. Ảnh headless TN 5: đặt hoa, kính lúp, cắt dọc, soi đủ bộ phận, lấy phấn, thụ tinh đều đúng. Chưa commit.

### 2026-12-09, Claude: phông vườn rõ nét như ảnh gốc

- Người dùng muốn sân vườn giống ảnh đã gửi. `js/three/mat.js` `drawGardenPhoto`: bỏ làm mờ 2px và lớp màu ấm, vẽ ảnh nguyên bản. `js/three/env.js`: bóng trên bãi cỏ nhạt hơn (0.32 → 0.22). Trang chủ vẫn để nền mờ cho chữ dễ đọc.
- Người dùng hỏi về việc tưới chậu A ở TN 1 rồi nói là nhầm; không sửa gì.
- `node --test "tests/*.test.js"`: 135/135. Ảnh headless 8 thí nghiệm: nền rõ nét. Chưa commit.

### 2026-12-09, Claude: phiên tự động nâng cấp giao diện (người dùng ngủ, không hỏi từng bước)

- Commit `e67a30c`: nền vườn mờ cho trang chủ (`css/app.css`, `js/core/app.js` đặt biến `--garden`); khay, bảng, thanh bước, thanh tiêu đề kiểu kính mờ; đèn viền (`js/three/env.js`); `M.fur` cho gà, chuột, heo; chậu đất nung vẽ lại 512px (`js/three/mat.js`).
- Commit `c7f572a`: `M.leafy` (lá xuyên sáng) cho lá trong `plants.js`, `hostplant.js`, `tomato-plant.js`, `sprouts.js`.
- Thêm `BAO-CAO-NANG-CAP-GIAO-DIEN.md` (báo cáo cho người dùng, có danh sách cần kiểm tra bằng mắt).
- Logic, kéo thả, bước, âm thanh, nội dung: không sửa. `node --test "tests/*.test.js"`: 135/135. Ảnh headless 8 cảnh chính và 15 cảnh sâu: đúng.
- Chưa kiểm: điện thoại, tốc độ máy yếu, `Lab.app.snapshot()` sau làm lại, chuyển động khi rê chuột (ảnh chụp là tĩnh). Không đọc được usage trong phiên này.
- Còn lại: gắn mô hình .glb khi người dùng gửi; có thể xóa các vân không dùng trong `mat.js`. Chưa push.
### 2026-12-09, Claude: bàn thí nghiệm dùng vân gỗ từ ảnh bàn của người dùng

- Người dùng gửi ảnh bàn gỗ tách nền và muốn thay bàn cũ bằng ảnh phẳng. Đã giải thích và làm cách khác: giữ bàn 3D (camera, vùng thả, bóng vẫn đúng), phủ vân gỗ thật lấy từ ảnh. Ảnh gốc: `assets/ban-thi-nghiem.png`. `tools/cat-anh-ban.ps1` cắt ra `assets/ban-mat.jpg` (mặt bàn, ghép 3 dải như các tấm ván), `ban-canh.jpg`, `ban-vien.jpg`, `ban-chan.jpg`; `tools/make-bg-js.mjs` nhúng chúng vào `js/three/bg-table.js` (nạp sau bg-garden.js).
- `js/three/mat.js`: `M.tex.tableTop/tableApron/tableLeg`. `js/three/env.js`: UV riêng cho mặt bàn (mặt trên ở 3/4 trên của atlas, cạnh ở 1/4 dưới), viền và chân dùng ảnh riêng. Cả 8 thí nghiệm dùng chung `Lab.env`, không thí nghiệm nào có bàn riêng.
- `node --test "tests/*.test.js"`: 135/135 đạt. Ảnh headless 8 thí nghiệm: bàn hiện vân gỗ thật, đồ vật vẫn nằm đúng trên mặt bàn.
- Còn lại: chưa commit; người dùng còn tìm mô hình .glb (CC BY hoặc CC0) cho chuột, gà, bướm, heo. Câu hỏi mở: không có.

### 2026-12-09, Claude: hình minh họa SVG có chuyển động cho 8 thẻ trang chủ

- Thêm `js/core/home-art.js` (`Lab.homeArt.expN`: SVG nhiều lớp, chuyển sắc, bóng), nạp trước `app.js`. `js/core/app.js`: thẻ dùng hình SVG nếu có, không thì vẫn dùng emoji cũ. `css/app.css`: thẻ kính mờ (backdrop-filter) và bóng nhiều tầng; nổi lên 8px khi rê chuột; các lớp `a-…` chuyển động nhẹ (cây đung đưa, gà nhún và chớp mắt, chuột rung râu, bướm vỗ cánh, heo vẫy tai…), nhanh hơn khi rê chuột, tắt khi máy bật giảm chuyển động.
- `node --test "tests/*.test.js"`: 135/135 đạt. Ảnh headless trang chủ (1x và 2x): 8 hình hiện đúng. Chưa xem trên điện thoại.
- Còn lại: chưa commit. Câu hỏi mở: không có.

### 2026-12-09, Claude: rễ cây và mặt cắt đất chi tiết hơn (beanPot)

- `js/models/plants.js`: rễ cọc cong mềm, thuôn dần (24 đoạn); 14 rễ nhánh cấp 1, mỗi rễ 2 rễ cấp 2, góc và độ cong khác nhau; màu chuyển từ nâu nhạt ở cổ rễ sang trắng kem ở đầu rễ (vertex colors, vẫn nhân với màu từ logic); viền bóng tối dưới mỗi rễ; rễ tơ (LineSegments, nhiều khi khỏe, ít và ngắn khi khô hoặc yếu); 170 hạt đất và sỏi nhỏ che một phần rễ. Quy tắc A/B vẫn lấy từ `Lab.logic.exp1` (len, spread, thick, sparse, wave, color), không đổi logic. `rootMat` và `rootsGroup` vẫn xuất ra như cũ (cabbage.js, sprouts.js dùng).
- `node --test "tests/*.test.js"`: 135/135 đạt. Ảnh headless exp1/healthy và exp1/dry: rễ chậu khỏe xum xuê, chậu khô rễ ít, mảnh, héo. Chưa chụp riêng cảnh thối rễ (soggy) và lạnh.
- Còn lại: chưa commit; người dùng sẽ gửi .glb cho các con vật. Câu hỏi mở: không có.

### 2026-12-08, Claude: phông nền ảnh khu vườn thật cho cả 8 thí nghiệm

- Người dùng gửi ảnh vườn (bãi cỏ, hàng rào trắng, cây). Lưu thành `assets/nen-vuon.jpg` (2048x1152, JPEG 82). `tools/make-bg-js.mjs` chép ảnh thành `js/three/bg-garden.js` (base64, khoảng 1,1 MB), nạp ngay sau `lab.js` trong `index.html`.
- `js/three/mat.js`: `M.tex.gardenPhoto()` vẽ ảnh mờ nhẹ (blur 2px) và ấm nhẹ lên canvas. `js/three/stage.js`: `coverBackground` cắt ảnh kiểu "cover", không méo. `js/three/env.js`: bỏ bầu trời, cây, bụi, đồi, cỏ 3D, hoa và hàng rào 3D; mặt đất 3D thành `ShadowMaterial`, chỉ hiện bóng. Bàn, ánh sáng, bản đồ phản chiếu giữ nguyên. Các kết cấu sky, grass, foliage, bark trong mat.js còn nhưng hiện không dùng.
- `node --test "tests/*.test.js"`: 135/135 đạt. Ảnh headless Edge `file://`: 8 cảnh như lần trước và exp1/night, đều đúng. Chưa thử trên máy yếu.
- Còn lại: người dùng sẽ gửi mô hình .glb cho chuột, gà con và bướm (có thể cả heo) để thay mô hình khối. Câu hỏi mở: không có.

### 2026-12-07, Claude: nâng đồ họa chung theo hướng chân thực hơn (cả 8 thí nghiệm)

- Trước đó commit phần Copilot làm (`bd77e0b`); hai tệp `js/all_code.txt` và `js/rat_graphics.txt` (bản chép mã, lỗi phông chữ) để ngoài, chưa commit.
- `js/three/stage.js`: bản đồ phản chiếu ngoài trời (bầu trời chuyển màu, mặt trời, hàng cây), độ nét tối đa 2x.
- `js/three/env.js`: ánh sáng mặt trời rõ hướng hơn, bóng đổ mềm (`shadow.radius`), sương xa tạo chiều sâu; cây có thân vỏ sần, cành và tán nhiều cụm lá; bụi cây, đồi xa, khóm cỏ 3D, hoa có cuống, hàng rào cọc nhọn; chân bàn vân gỗ dọc.
- `js/three/mat.js`: vân lá mịn hơn (256x512), cỏ 1024px, thêm kết cấu tán lá và vỏ cây; `M.std` tự gắn bump map khi `map` có `userData.bumpScale` (gỗ, đất, chậu đất nung, lá, lông chuột).
- Không sửa mô hình con vật hay logic. `node --test "tests/*.test.js"`: 135/135 đạt. Ảnh headless Edge `file://` cho 1 cảnh mỗi thí nghiệm (exp1 healthy, exp2 placed, exp3 healthy, exp4 placed, exp5 placed, exp6 d14, exp7 pair, exp8 place): hiển thị đúng. Chưa đo tốc độ khung hình trên máy yếu; chế độ nhẹ tự bật khi chậm vẫn giữ nguyên.
- Còn lại: nếu người dùng muốn, nâng chi tiết từng mô hình (heo, gà con, bướm, hoa cà chua). Câu hỏi mở: không có.

### 2026-12-07, Copilot: làm mới đồ họa 8 thí nghiệm theo phong cách sách tranh

- `css/app.css`: đồng bộ màu, nút, thẻ, bảng và nhãn theo tông giấy ấm; làm mới trang chủ.
- `js/three/env.js`, `mat.js`, `stage.js`: thêm bầu trời và chất liệu vườn dịu hơn, chỉnh ánh sáng chung và ảnh thu nhỏ. Không sửa logic thí nghiệm.
- Kiểm tra cú pháp ba tệp JavaScript và `node --test "tests/*.test.js"`: 135/135 đạt. Kịch bản trình duyệt `file://` cho cả 8 thí nghiệm đều mở cảnh; `exp4/airGo` hoàn tất đủ O₂ và CO₂.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-12-07, Copilot: làm mới mô hình chuột bạch theo ảnh hamster

- `js/models/rat.js`: đổi dáng chuột 3D thành hamster trắng thân tròn, má đầy, tai nhỏ và chân ngắn; giữ nguyên API, chuyển động đi/thở/nhai, vùng tương tác và cơ quan X-quang.
- `node --test "tests/*.test.js"`: 135/135 đạt. Mở `index.html#exp4` bằng `file://`; kịch bản trình duyệt `exp4/airGo` và `exp4/food` đạt. Kiểm tra trực tiếp chu kỳ chân và bật/tắt cơ quan X-quang đều hoạt động.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-21, Copilot: sao chép source sang thư mục experiment-xy12 mới

- Sao chép 128 tệp vào `D:\New folder (2)\experiment-xy12`, không chép `.git`; giữ nguyên `.git` của thư mục đích.
- Đối chiếu SHA-256: 128/128 tệp giống source. Không chạy kiểm thử vì không sửa mã.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-21, Copilot: chỉ hiện bảng trao đổi khí sau khi CO₂ ra ngoài

- `js/experiments/exp4.js`: ẩn bảng dấu O₂/CO₂ và dòng giải thích đến khi hoàn tất kéo CO₂ ra ngoài. Cập nhật `tests/shots.js`, `HUONG-DAN.txt` và `SPEC-NOTES.md`.
- `node --test "tests/*.test.js"`: 135/135 đạt. Kịch bản trình duyệt `exp4/airGo` xác nhận bảng ẩn trước và sau khi O₂ vào, rồi hiện đủ hai dấu cùng dòng giải thích sau khi CO₂ ra ngoài.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-21, Copilot: cập nhật dòng giải thích thí nghiệm 4

- `js/content/exp4.vi.js`: đổi ba dòng trao đổi sang dùng mũi tên `->` và cập nhật "Động vật" thành "Chuột". Cập nhật `HUONG-DAN.txt`, `SPEC-NOTES.md` và kiểm tra trong `tests/shots.js`.
- `node --test "tests/*.test.js"`: 135/135 đạt. Không xác nhận được trên trình duyệt vì máy chủ thử nghiệm không chạy.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-21, Copilot: đổi tiêu đề và dòng phụ thí nghiệm 8

- `js/core/app.js`: đổi tiêu đề thẻ thành "Sinh sản và vòng đời của động vật đẻ con", dòng phụ thành "Heo"; giữ nguyên kiểu chữ.
- `node --test "tests/*.test.js"`: 135/135 đạt. Không kiểm tra trực tiếp trên trang.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-21, Copilot: cập nhật tiêu đề thí nghiệm 3

- `js/core/app.js`: đổi tiêu đề thẻ thí nghiệm 3 thành "5 yếu tố cần thiết cho sự sống và phát triển của động vật"; giữ nguyên kiểu chữ.
- `node --test "tests/*.test.js"`: 135/135 đạt. Không kiểm tra trực tiếp trên trang.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-20, Copilot: sắp xếp lại chữ trên thẻ thí nghiệm 1

- `js/core/app.js`: chuyển "5 yếu tố" lên tiêu đề thẻ, để phụ đề là "Cây đậu xanh"; giữ nguyên kiểu chữ và kiểu trình bày hiện có.
- `node --test "tests/*.test.js"`: 135/135 đạt. Mở trang bằng `file://` và xác nhận hai dòng mới hiển thị đúng.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-20, Copilot: sửa dòng mô tả thí nghiệm 6

- `js/core/app.js`: đổi dòng phụ trên thẻ thí nghiệm 6 thành "Đậu xanh - Khoai lang - Khoai tây - Thuốc bỏng".
- `node --test "tests/*.test.js"`: 135/135 đạt. Mở trang bằng `file://` và xác nhận dòng chữ mới hiển thị trên thẻ.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-20, Copilot: đổi tên dụng cụ chất khoáng ở thí nghiệm 2

- `js/content/exp2.vi.js`: đổi nhãn khay dụng cụ thành "Đất có chất khoáng" trong phần `user`, giữ nguyên văn bản `md`.
- `HUONG-DAN.txt`, `SPEC-NOTES.md`: cập nhật hướng dẫn và ghi nhận nhãn mới.
- `node --test "tests/*.test.js"`: 135/135 đạt. Mở `index.html#exp2` bằng `file://` và xác nhận nhãn mới hiện trong khay.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-20, Copilot: cập nhật chữ và hình chuột ở thí nghiệm 4

- `js/content/exp4.vi.js`, `js/experiments/exp4.js`, `exp4-air.js`, `exp4-wfw.js`: thay hai dòng sau khi uống nước, giữ chuột đục trong phần trao đổi khí và thêm dòng tóm tắt dưới dấu O₂/CO₂.
- `HUONG-DAN.txt`, `SPEC-NOTES.md`, `tests/shots.js`: cập nhật hướng dẫn, ghi chú thay đổi và kiểm tra hai màn hình.
- `node --test "tests/*.test.js"`: 135/135 đạt. Kịch bản trình duyệt `exp4/air` và `exp4/waste` đạt; màn hình trao đổi khí xác nhận chuột không bật chế độ trong suốt và có dòng mới, màn hình sau khi uống xác nhận hai câu mới. Chưa kiểm tra thủ công bằng cách kéo chuột trong trình duyệt.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-16, Copilot: chép 15 tệp từ bản tải xuống

- Đã chép 15 tệp được yêu cầu vào source. Giữ `HANDOFF.md` hiện tại theo lựa chọn của người dùng; không đụng tới tệp ZIP vốn đã bị xóa trong git.
- `node --test "tests/*.test.js"`: 135/135 đạt. Chưa mở trang trên trình duyệt.
- Còn lại: không có. Câu hỏi mở: không có.

### 2026-11-15 (end), Claude: backup of `main`, PR #3 merged

- At the user's request ("tạo 1 nhánh backup cho master hiện tại, backup số ngày nay", the repo has no `master`, so `main`): branch `backup/main-2026-11-15` = old `main` `3b85fa1`, pushed to `origin`, no upstream (it never follows `main`).
- Then PR haccoco99999/experiment-xy12#3 merged into `main` with a merge commit (`d8a67e1`). Branch `test/kich-ban-3-thi-nghiem` kept. Local `main` pulled; tests on `main`: 135, all pass. GitHub Pages started building from `d8a67e1`; the live site was not opened afterwards.
- To go back to the old `main`, use `backup/main-2026-11-15` (ask the user first; it would need a force-push or a revert).

### 2026-11-15 (end), Claude: commit and PR #3

- At the user's request: commit `fd612a7` "feat(exp6,exp7,exp8): làm theo file kịch bản 3 thí nghiệm" on `test/kich-ban-3-thi-nghiem` (all files of the entries below, added by name, including the three Vietnamese reports and `tests/kich-ban-exp7.test.js`). Pushed; PR haccoco99999/experiment-xy12#3 into `main` is open, not merged. The repo has no CI checks.
- Tests before the commit: 135, all pass.
- Next: the user reviews and decides on the merge. After a merge, GitHub Pages rebuilds from `main`.

### 2026-11-15 (later), Claude: re-check asked "bằng chrome mcp và claude" (waiting on the user)

- Node tests: 135, all pass. Claude read the whole diff of `js/experiments` and `js/models` again: no new bug found.
- Claude in Chrome (the extension) was not connected after 3 tries. The user chose "Dùng cách khác".
- Headless Chrome over `file://` (script in the scratchpad, `autocheck.js`, checks the page text after each shot scenario): exp6 `two14`, `twoFinale`, `finale`, exp7 `quick`, exp8 `embryo`, `finale` pass. exp7 `finale` reached HOÀN THÀNH THÍ NGHIỆM; my check also asked for the "ĐÃ QUAN SÁT TRỨNG" chip, which the final screen never shows (the app is right, the check was wrong).
- Real Chrome screenshots (headless `--screenshot`): exp6 two pots at the end, exp7 cut (see-through pupa, small eyes: the fix holds), exp8 slider. All look right.
- Scripted checks in the built-in pane: Exp 6 one pot, 21 checks (messages, lock after start, only HẠT card, back button text, results, reset = fresh start); one check read the water message too early, re-checked with a wait: "Đã cung cấp nước cho Chậu 4." Exp 7 from the eggs, 16 checks (no magnifier needed, texts, dots optional, eye size, nectar, sorting, complete). Exp 8 slider, 9 checks (stops at last open mark, drag to a mark, drag back, mark click, reset). No console errors. All pass.

### 2026-11-15 (late), Claude: the checks left over from the entry below (same branch, not committed)

- `file://`: headless Chrome (`--headless=new --virtual-time-budget=... --dump-dom`, own `--user-data-dir` in the scratchpad) works on this machine; `--screenshot` works too. Over `file://`: exp6 `twoFinale` and `finale`, exp7 `quick`, exp8 `embryo` all finish, the 3D fallback stays hidden, panels show the expected texts.
- Phone: upright phones get the site's "Hãy xoay ngang màn hình" screen (as before). Sideways 812x375: Exp 6 classification and Exp 8 slider usable; the pot name tags overlap a little (also before this work).
- Hand play with real mouse drags (1280x720): Exp 6 one pot from start to results, wrong waterings and a sample without its pot give the new messages, LÀM LẠI dialog works. Exp 7 from the eggs: hatch without the magnifier, leaf feeding, cut, one dot, emergence, nectar message. Exp 8 slider was dragged by mouse earlier.
- Sound: only checked that the names used (`ok`, `wrong`) exist in `js/core/audio.js`; nobody listened.
- Bug found and fixed in `js/models/butterfly.js` (`Mo.pupa().highlight`): it set each inner part's scale to 1 or 1.15, so the eye balls (unit spheres scaled 0.05) grew 20 times into a big dark-blue ball that hid the see-through pupa after any dot was clicked. Present since Exp 7 was built. Now each part grows from its own size. Checked in the pane: the four parts show inside the clear case.
- Wording: Exp 6 `classAllSome` is now "Em đã phân loại đúng tất cả." (the old one said "các cây con" even for one pot).
- Tests: 135, all pass.

### 2026-11-15 (night), Claude: Experiments 6, 7 and 8 changed after the scenario file (branch `test/kich-ban-3-thi-nghiem`, not committed)

- The user asked to apply the file's changes to Experiments 6 and 7, and for Experiment 8 only the draggable time bar; the pig facts (eyes, day marks) stay as they are for now.
- Exp 6: 1 to 4 pots. `js/logic/exp6.js` rewritten (per pot `ready`, `state.active` fixed at BẮT ĐẦU, `cards`, table locked after start); `js/experiments/exp6.js` and `exp6-lapse.js` grow only the active pots, show only their cards, results list only them; no soil card; `user` texts in `js/content/exp6.vi.js`. Our choices where the file was silent (the user did not answer): table locked after BẮT ĐẦU, only the cards of the used pots. Progress bar clicks ("tua theo giai đoạn") not done.
- Exp 7: magnifier optional (`canHatch`, `canCutaway`), the four dots optional, new `observeCutaway`; the 3 texts of the file in `user`; a pink flower on `Mo.hostPlant` (`flowerAt`) and the new butterfly drinks nectar there before the sorting. The magnifier stays in the tray.
- Exp 8: the slider already existed (my feasibility report was wrong; corrected in it). Fixed the slider: past the last open mark it now stops there instead of jumping back and leaving the picture half-way (`js/experiments/exp8.js`).
- Also: `tools/dev-server.py` takes a `PORT` setting (another session held 4173). New shot scenarios: exp6 `two`, `two14`, `twoFinale`; exp7 `quick`. `SPEC-NOTES.md` has a new table for these changes and the corrected Exp 7 progress-bar note (B1). `HUONG-DAN.txt` updated for 6, 7, 8 and the `user` text group.
- Tests: `node --test "tests/*.test.js"`: 135 tests, all pass. Browser (dev server on port 4174, 1280x720, scripted): Exp 6 `two14` (pots 1 and 4 grow, pot 2 empty, cards HẠT and LÁ), `twoFinale` (results list 2 pots), `finale` (4 pots); Exp 7 `quick` (no magnifier, no dots, butterfly on the flower, sorting opens) and `finale` (old path with magnifier and dots); Exp 8 `embryo` slider with real mouse drags and scripted drags. Two resets give the same snapshot in 6, 7 and 8. No console errors.
- Not tested: `file://`, phone sizes, sound, a full hand playthrough.
- Open questions for the user: are the two choices for Exp 6 fine? Commit and merge?

### 2026-11-15 (evening), Claude: feasibility report for 3 experiments (branch `test/kich-ban-3-thi-nghiem`, not committed)

- The user asked for a new branch and a feasibility check (no code changes) of the 3 experiments in the scenario file. Branch `test/kich-ban-3-thi-nghiem` was made from `test/kich-ban-exp7` (same commit as `main`, `3b85fa1`); the uncommitted files of the entry below came along.
- The new download `...(1).docx` has the same text as the earlier one (Exp 7 only). The Google Doc (3 tabs) was read again: edited 19:13 today; Tab 1 (Exp 6) now answers two of the three earlier questions (classify only the planted pots; conclusion fits the pots done). Tabs 2 and 3 unchanged.
- Report: `BAO-CAO-KHA-THI-3-THI-NGHIEM.md`. Exp 6 with 1–4 pots is feasible and touches only Exp 6 files (logic, tests, experiment, texts in a `user` group, docs); 2 open questions (adding pots after BẮT ĐẦU; showing cards of unplanted pots), with recommendations. Exp 8: keep the site on the cat-copied facts. Exp 7: all K1–K7 feasible.
- Tests: `node --test "tests/*.test.js"`: 129 tests, all pass. Nothing in the app changed, so no browser check.
- Open questions for the user: the 2 Exp 6 questions; which Exp 7/8 points to apply.

### 2026-11-15, Claude: checked Experiment 7 against the user's Word scenario (branch `test/kich-ban-exp7`, not committed)

- The user asked for a branch to check the scenarios in `D:\Download\# Kịch bản thí nghiệm chi tiết_ Hình thành cây con từ hạt, rễ, thân và lá (hỗ trợ 1-4 chậu).docx`. The file name says Experiment 6, but the content is the butterfly life cycle (Experiment 7), so Experiment 7 was checked.
- New: `tests/kich-ban-exp7.test.js` (13 tests, one per section of the Word file, logic only) and `KIEM-TRA-KICH-BAN-EXP7.md` (the report in Vietnamese). No app code changed.
- Finding B1: `stepStates` lights the last progress step BƯỚM TRƯỞNG THÀNH as soon as the adult emerges; `SPEC-NOTES.md` (Exp 7, 11003–11012 row) says it lights when the four cards are right. The Word file agrees with the code. Suggested fix: the note, not the code. Not done yet.
- Differences Word vs site (K1–K7 in the report): the Word tray has no magnifier and says the magnifier never blocks progress (the site requires it before hatching and before the 3D cut); two messages differ (2.8, 2.9); the site adds the four dots in the pupa; no nectar scene; the wrong-drop warning names the male or female.
- Tests: `node --test "tests/*.test.js"`: 129 tests, all pass. Browser (dev server, 800x600): scenario `finale` reaches HOÀN THÀNH THÍ NGHIỆM with no console errors; two resets give the same snapshot and the bar back at step 1. Not tested: `file://`, hand dragging, phone sizes, sound.
- Open questions for the user: follow the Word file on K1–K7 or keep the md? Is this Word file meant for Experiment 6?
- Later the same day: the source Google Doc (shared with the user, read through the Drive connector) has 3 tabs: Tab 1 = Exp 6, Tab 2 = Exp 8 (pig), Tab 3 = Exp 7 (the downloaded .docx held only Tab 3). The user asked whether the changes are valid. Report: `DANH-GIA-THAY-DOI-THEO-FILE.md`. Main points: Tab 2 copies cat facts (newborn eyes closed, embryo to day 45, fetus 45/60) that are wrong for pigs, so keep the site; Tab 2 also contradicts itself about the magnifier. Tab 1 asks for 1–4 pots (the md needs all 4) and leaves 3 rules undefined. Small text changes listed as ready to apply. Nothing in the app changed; pig facts were not checked against a source this time.

### 2026-11-10 (later), Claude: Experiment 8 changed from a cat to a pig (merged into `main`, PR #2)

- The user wrote "kiểm tra ở thí nghiệm số 8: con mèo đổi thành con heo" and, asked with a screenshot, chose "Đổi sang con heo" (change the animal), not "the cat looks like a pig".
- New model `js/models/pig.js` (`Mo.pig`, same API as the old `Mo.cat`); `js/models/cat.js` removed (`git rm`), script tag in `index.html` changed, `Mo.cat(` → `Mo.pig(` in `js/experiments/exp8*.js`. The fetus in `js/models/cells.js` got a snout. Internal ids (`kitten`, `cats`, `showCatInfo`, `decideCat`) were left as they are.
- Texts: a new `user` group in `js/content/exp8.vi.js` holds every md sentence with "mèo" rewritten for a pig, merged over `md` by `merge` in `js/experiments/exp8.js` (same pattern as Exp 2). App texts changed in place. Pig facts added by us (marks Ngày 0/10/20/30 and 30/70/Gần ngày sinh, eyes open at birth, starts eating at 2 weeks, "cơ thể nặng hơn nhiều" at 6 months) are listed in `SPEC-NOTES.md` (new table "Asked later"). Home card: 🐷 "Sinh sản và vòng đời của heo".
- New test in `tests/exp8.test.js`: after the merge no text says "mèo", the lists keep their lengths, the fetus bar starts where the embryo bar ends, the newborn has "mắt đã mở".
- `tests/shots.js`: the Exp 8 `fetus` scenario taps a missed part again. Before this change it already stopped at "timeout: the four parts" (the tail tap was missed; checked with the old `cells.js` too), so every later Exp 8 scenario failed in the 800x600 pane.
- Tests: `node --test "tests/*.test.js"`: 116 tests, all pass. Browser (dev server, 800x600 pane, scripted scenarios): `identify`, `kitten`, `growth`, `finale` render with pigs and no "mèo" on screen; home card shows the pig. After `finale` + reset (twice) the snapshot equals a fresh start (geometries 33, textures 10). No console errors from the new code.
- Not tested: `file://` (only a script tag name changed), real hand dragging, phone sizes, sound. The pig facts were not checked by the user.
- `HUONG-DAN.txt` updated (Exp 8 line in the list, a note at the top of "Cách chơi thí nghiệm 8", marks, the newborn's open eyes).
- Committed on `feature/exp-8-pig` (`adde541`), pushed, PR haccoco99999/experiment-xy12#2 opened and merged into `main` on 2026-11-11, all at the user's request (merge commit `f226c9e`). Tests on `main` after the merge: 116, all pass. GitHub Pages started rebuilding from it. The branch is kept. Open question for the user: are the pig facts and the new day marks acceptable?

### 2026-11-10, Claude: four fixes from the user's Word file (Experiments 1, 2, 4 and 5), merged into `main` (PR #1)

- Source: `C:\Users\ADMIN\Downloads\fix lỗi thí nghiệm.docx` (4 requests and a picture of a whole tomato plant with roots). The user confirmed: Exp 4 gas exchange keeps dragging; the four lines show while the rat excretes; Exp 5 keeps the clicks on the fruit (days 14 and 30); the plant shows its roots like the picture.
- Exp 1: NPK bag removed (logic `js/logic/exp1.js`, texts, tray, `doNpk` in `js/experiments/exp1.js`, tests in `tests/logic.test.js`). `Mo.npkBag` is kept for Exp 2.
- Exp 2: no "rau cải" on screen. The five changed md sentences moved to a new `user` group in `js/content/exp2.vi.js`, merged over `md` in `js/experiments/exp2.js` (the text-fidelity test only checks `md`). Home card subtitle in `js/core/app.js`. The 3D plant is the same.
- Exp 4: waste and urine come out by themselves (`autoExcrete` in `js/experiments/exp4-wfw.js`), the four lines are `app.bodyFlows` shown in a side-panel card from `renderPanel` in `js/experiments/exp4.js`. `promptKeys` gives no task for waste/urine. The `waste` camera shot, `excrete`, `pending`, `isNear` and the waste tap in `onPick` are gone.
- Exp 5: new model `js/models/tomato-plant.js` (script tag added in `index.html`), more detailed cut face and `facePoint`/`locules`/`seedSpots` in `Mo.tomatoFruit` (`js/models/tomato.js`), new flow in `js/experiments/exp5-fruit.js` (white fade to the plant at day 7, magnifier at day 14 and at the cut, plate, button "XEM KẾT QUẢ" before the results panel; `X.finaleShown` in `js/experiments/exp5.js`). New md labels "Thịt quả" and "Phần dịch nhầy" (both in the spec), app text `seeResults`.
- `tests/shots.js`: Exp 4 scenarios no longer call `excrete`; Exp 5 `finale` presses "XEM KẾT QUẢ" (add `&cut=1` to stop at the cut fruit).
- Docs: `HUONG-DAN.txt` (Exp 1 step 2, Exp 2 intro and step 1, Exp 4 step 5, Exp 5 steps 8 to 11) and a new first table in `SPEC-NOTES.md` listing every change that differs from the md.
- Tests: `node --test "tests/*.test.js"`: 115 tests, all pass. Browser (dev server, 800x600 pane, scripted scenarios): Exp 1 tray without NPK, Exp 2 placed plant, Exp 4 `wfwGo` and `finale`, Exp 5 `d7`, `seeds`, `d30`, `finale&cut=1`, `finale`: all render, no console errors from the new code. Leak check: after `finale` + reset, Exp 4 and Exp 5 give the same snapshot as the code before these changes (geometries 33, textures 9; the 9th texture is a shared cache, the old code gives 9 too).
- Not tested: opening `index.html` from `file://` (the browser pane shows file:// only as a static snapshot, and headless Edge on this machine no longer writes screenshots, even for https://example.com; the change only adds one classic `<script>` tag, no fetch), a full hand playthrough with real dragging, phone or tablet sizes, sound.
- Done after review: the user asked for the commit on `feature/exp-2`, a branch `feature/exp-1` from the old `main`, a PR and the merge. PR haccoco99999/experiment-xy12#1 was merged on 2026-11-10 (commit `575b549`); GitHub Pages rebuilt and the live Experiment 1 tray has no NPK. Both feature branches are kept. Next: nothing open.

### 2026-09-22 (later), Claude: deployed the site to GitHub Pages (free), at the user's request

- The user asked how to put the site on the web for free and whether GitHub supports it. Answered: GitHub Pages is free but only for a public repo, and since the site ships plain unminified JS, a visitor can already read all app code via View Source once it is live anywhere — a private repo would only have hidden the spec copy in `docs/` and the working notes (`HANDOFF.md`, `SPEC-NOTES.md`), not the app code. Gave three options (Netlify with the repo kept private, GitHub Pages with the repo made public, or a no-Git drag-and-drop host); the user chose GitHub Pages with the repo public.
- Did: `gh repo edit haccoco99999/experiment-xy12 --visibility public` (was private), then `gh api -X POST repos/haccoco99999/experiment-xy12/pages -f "source[branch]=main" -f "source[path]=/"` to turn on Pages (branch deploy, no build step, matches this project). Confirmed the build finished (`gh api .../pages/builds/latest` → `"status":"built"`). Live at https://haccoco99999.github.io/experiment-xy12/. No app code changed.
- Updated `HUONG-DAN.txt`: "Cách mở" now lists the web address as Cách 1 (no download, needs internet) alongside the existing double-click-`index.html` method as Cách 2 (offline); "Cách chia sẻ" now leads with sending the link, with the old zip/folder method kept below for offline sharing.
- Tested: opened https://haccoco99999.github.io/experiment-xy12/ in the browser pane — home page shows all 8 cards, no console errors; opened Experiment 1, the 3D table and tool tray render correctly, no console errors. Did not click through Experiments 2 to 8 on the live URL (they are unchanged code, already verified locally in the 2026-09-21 entry below). `node --test "tests/*.test.js"`: 115 tests, all pass (no logic files touched).
- Not tested: a phone or tablet on the live URL, a custom domain (not requested).
- Not done: `HUONG-DAN.txt` is changed locally but not committed or pushed — AGENTS.md says commit only when the user asks, and this session was not asked yet. Next assistant (or this one, later): ask the user, then `git add HUONG-DAN.txt HANDOFF.md` and commit in Vietnamese Conventional Commits form (e.g. `docs: thêm địa chỉ web vào HUONG-DAN.txt`).
- Open question for the user: none blocking. The repo `haccoco99999/experiment-xy12` is now public on GitHub (was private) — if that turns out to be unwanted, it can be switched back to private in GitHub repo Settings, but note that reverts Pages too (Pages needs a public repo on the free plan).

### 2026-09-22, Claude: fixed - Experiment 8's cat could not be dragged (a real bug, not user error)

- The user reported: "cannot drag and drop the cat" in Experiment 8. Cause found in `css/app.css`: `#hud > * { pointer-events: auto; }` (line 79) is an ID selector, so by CSS specificity it silently overrode `.veil`'s own `pointer-events: none` (line 305) — a class selector loses to an ID selector regardless of which is written later in the file. The `.veil` div (`js/experiments/exp8.js`, the white fade used between scenes) is a direct child of `#hud`, covers the full screen (`inset:0`) and sits above everything (`z-index:30`). Being invisible (`opacity:0`) did not stop it from blocking clicks: it silently swallowed every real pointer event anywhere in Experiment 8, so no card, cat, sperm, egg, timeline mark or sorting card could be dragged or clicked. `tests/shots.js` never caught this because its scripted playthroughs call `el.dispatchEvent(...)` straight on the target element, which skips the browser's normal hit-testing and so never notices an invisible layer on top.
- Fix: one line in `css/app.css` (line 80) - added `#hud > .veil` to the existing list of HUD children that must stay click-through (the same list already covering `#labels`, `#zones`, `#toasts`, `#caption`). No JS changed.
- Tested in a browser with the real drag tool (not the virtual-clock scripted kind): first reproduced the break on `#exp8` (dragging "MÈO ĐỰC" onto the table did nothing, no console error; `getComputedStyle` showed the veil's `pointer-events` as `"auto"`, and `elementFromPoint` over the tray returned the veil). After the fix, on a fresh reload with no patches, both cats drag onto the table normally and the start button unlocks. Spot-checked Experiment 7 to confirm the shared CSS file was not broken elsewhere (`.veil` exists only in Experiment 8, so nothing else was touched). `node --test "tests/*.test.js"`: 115 tests, all pass (unchanged - this is a CSS-only fix).
- Not tested: a real touch screen, Firefox/Safari, opening from `file://`.
- Not done: nothing else was requested. Committed and pushed at the user's request.

### 2026-09-21 (latest), Claude: review of the whole project, `package.json`, and a full playthrough of all 8 experiments

- Added `package.json` (private, no build step): `npm test` runs `node --test "tests/*.test.js"`, `npm run serve` the dev server, `npm run shots` the shots page, and `puppeteer-core ^25.11.0` is recorded as the only dev dependency (it was already in `node_modules` with nothing naming it).
- Added Experiment 7 and Experiment 8 scenarios to `tests/shots.js`, so every experiment can now be played by script (`?e=exp7&s=finale`, `?e=exp8&s=finale`; checkpoints in between: exp7 `pair|mated|laid|eggs|larva|fed|pupa|cut|adult|finale`, exp8 `place|identify|cells|fert|zygote|embryo|fetus|kitten|growth|adultCat|finale`). New shared helpers there: `until(label, test, max)` waits on the virtual clock, `pickPoint/tapPick` click a real point **on** a 3D object (its box centre can sit behind another part, which is why the fetus tail was missed at first), `panelBtn/pressPanel`, `marks()` walks a timeline bar.
- Played all 8 from `file://` in headless Edge at 1280x720 (`tools/make-shots-page.mjs` page, virtual clock, real pointer events): exp1 `healthy`, exp2 `synth`, exp3 `healthy`, exp4 `replay`, exp5 `finale`, exp6 `finale`, exp7 `finale`, exp8 `finale`. Every one reached its end screen, no console errors or warnings anywhere. End states: exp2/4/5/6/7/8 report `finished`/`complete` true, exp1 and exp3 reach the results table (their 4th step stays `active` while the student reads it, as designed).
- Cosmetic, seen in the end screenshots: in the sorting tray of exp7 and exp8 a long card label is clipped by the ✓ badge ("MÈO CON L… DẦN"). Experiment 5's progress bar keeps a padlock on step 6 "Cây con" on the completion screen; `js/logic/exp5.js` never sets `st[5]` and `tests/exp5.test.js:125` asserts exactly that, so it is a decision, not a slip - the seedling belongs to Experiment 6.
- Ran `node --test "tests/*.test.js"`: 115 tests, all pass. `git status` before this task was clean, `main` equals `origin/main`, the spec copy in `docs/` is byte-for-byte the original one level up. Nothing is committed: `package.json` (new), `tests/shots.js` and this file are the changed files.
- Checked in a browser over `http://127.0.0.1:4173` (1280x720 and 1024x600) and, the real check, from `file://` in headless Edge at 1280x720: the home page shows 8 open cards, all 8 experiments open, fonts load, tray thumbnails bake, no console errors or warnings. Leak check: opened exp1, then all 8 in a row, then exp1 twice more; `Lab.app.snapshot()` gave the same numbers every time (geometries 37, textures 24, zones 3, 1 ticker, 0 tweens, 0 labels).
- Lifecycle is clean: 8 `dispose:` functions, 8 hint `setInterval`s and 8 matching `clearInterval`s, no `window`/`document` listeners left in `js/experiments` or `js/models`.
- Found, not fixed: (1) tray cards are `role="button" tabindex="0"` but `Lab.drag.bindCard` has no `keydown`, so Enter and Space do nothing (verified live); (2) `.card` has `touch-action: none` (`css/app.css:112`), so on a touch screen a finger starting on a card cannot scroll the tray, and exp6 at 1024x600 shows 6 of 11 cards with the rest needing a scroll; (3) `UI.modal` handles Escape only inside `UI.confirm`, so the help and info dialogs close by clicking outside only; (4) nothing automated covers `js/core`, `js/three`, `js/models`, `js/experiments` - the scripted playthroughs above are the nearest thing.
- Not tested: sound, a real touch screen, Firefox and Safari, phone-sized windows, wrong moves in exp7 and exp8 this time (the new scenarios play the right path only; the earlier entries tested the wrong moves by hand).
- Next: the user decides whether to fix items 1 and 2 above - a few lines in `js/core/dragdrop.js` and `css/app.css`. Nothing else is open.
