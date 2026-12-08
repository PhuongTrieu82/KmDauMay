# HANDOFF - App "Quản Lý Km Chạy Đầu Máy" (cập nhật 07/12/2026 12:55, UTC+7)

Đây là bản bàn giao thay cho HANDOFF.md cũ. Các mục 1-17 của bản cũ vẫn đúng, trừ chỗ mục 18 dưới đây ghi khác.

## 1. Trạng thái
- Bản mới nhất: KmDauMay-dongbo-v15.zip (app/ gồm index.html, sync.js, sw.js cache 'kmdm-v15', manifest, icons; HUONG-DAN.txt; database.rules.json; nap_38_may_06-12-26.json).
- Thư mục làm việc /home/claude/x12 (có thể mất ở phiên mới: lấy mã từ file zip người dùng đính kèm, giải nén vào thư mục mới rỗng).
- Người dùng tự đưa thư mục app lên chỗ chạy (PWA + Firebase kmdaumay). Artifact claude.ai là bản cũ, CHƯA phát hành lại.
- Đã kiểm bằng Chrome thật (playwright, python3 -I, bỏ thẻ script sync.js và gstatic để chạy bản cục bộ; gọi `L=...;render()` thủ công vì render do sync.js gọi). Chưa thử điện thoại thật, chưa chạy với Firebase thật bản v13-v15.

## 18. Phiên 07/12/2026 (v13 -> v15)
Quy tắc người dùng chốt thêm:
- Km cộng dồn: mỗi mác tàu có km thì cộng vào TẤT CẢ cấp (Ro, Rt, R1, R2, Rk, Rđ). Làm cấp nào thì cấp đó và cấp nhỏ hơn về 0 từ ngày hôm sau, cấp lớn hơn cộng tiếp. Mã calc() đã đúng như vậy, không cần sửa.
- Bỏ ô "RT:" trong cột CẤP S/C của Nhật ký (người dùng lỡ xóa làm Rt về 0). Cột chỉ còn R1 tháng trước; CSV Nhật ký cũng bỏ Rt.
- Muốn nhập km các cấp (kể cả Rt) trực tiếp vào bảng "Km lũy tiến theo ngày".
- Cuối trang ghi "Bản quyền thuộc về Triệu Việt Phương".

Đã làm:
- v13: tab mới "Dự báo & Lũy tiến" (tong()) chứa dự báo đến hạn + bảng lũy tiến, tách khỏi Nhật ký. Bảng Nhật ký (#bkb) có thanh trượt riêng cao 68vh, hàng ngày và cột số hiệu cố định (sticky). Trên máy tính (chuột, rộng >=900px): thanh #bkbar kéo để di chuyển, kéo góc phải dưới để co giãn (CSS resize + ResizeObserver), nút "Đặt lại"; vị trí/kích thước lưu trong KF.bk (mất khi mở lại app). Trang Nhật ký nới rộng toàn chiều ngang (body.wide).
- v14: bỏ ô RT ở Nhật ký.
- v15: bảng lũy tiến sửa được: cumTable() + setCum(): gõ vào ô = số cấp đó tính đến hết NGÀY ĐANG CHỌN ở ô ngày của bảng (KF.rd, mặc định hôm nay, không cho quá hôm nay); dùng effBase(m0,d) rồi đặt m0.base={d,v}; chuyến sau ngày đó tự cộng; báo lỗi nếu có sc chen giữa.
- v15: Danh mục có nút "Nạp Rt" (napRt, hằng NAPRT nhúng Rt của 38 máy ngày 05/12/26): chỉ điền cho máy đang có Rt = 0 tại 05/12, máy đã có Rt giữ nguyên.
- Footer bản quyền.

## 19. Chẩn đoán đã làm (đừng làm lại)
- Ảnh người dùng gửi: bảng lũy tiến nhiều máy có Rt = 0 trong khi Ro > 0. Không có số âm. Ro > Rt không thể xảy ra do cộng dồn, nên Rt đầu kỳ trong dữ liệu người dùng đã bị 0 (người dùng xác nhận đã xóa Rt ở cột CẤP S/C; ô trống lưu thành 0). Mã tính không lỗi (đã tái hiện với file nạp: Rt giữ nguyên).
- Dữ liệu người dùng KHÁC file nạp (vd D18E-602 Rt 2.516 so với 9.250 trong file nạp): họ đã gõ lại một số. Đừng "Khôi phục" cả file nạp vì ghi đè mọi số đã nhập.
- Chuyến có ngày <= mốc base.d không được cộng; chuyến sau mốc tự cộng. Nạp mốc 05/12 thì nhập chuyến từ 06/12 (nguy cơ cộng hai lần nếu số bảng cũ ngày 06/12 đã gồm chuyến đó; D9E-909 đã trừ 175 trước).

## 20. Việc còn lại / chờ người dùng
- Người dùng cần: thay cả thư mục app (sw cache mới v15), bấm "Nạp Rt" ở Danh mục, kiểm bảng lũy tiến.
- Số nghi sai cần xác nhận: Rt > R1 ở D9E-231 (R1 2.990, Rt 5.244), D9E-218 (R1 802, Rt 1.269), D9E-207 (Rt=R1=R2=Rk=4.323), D13E-719 (R1 đã cho về 0 theo yêu cầu, Rt 14.362); D18E-604 sổ giấy "RT 22.771" trùng R1.
- Có thể làm: cảnh báo màu khi cấp nhỏ > cấp lớn (đã đề xuất, chưa được trả lời); ô "Số km tính đến hết ngày..." ở trang từng máy (đã thay bằng nhập thẳng trong bảng lũy tiến); dấu "-" đỏ trong khoảng SC chỉ với R1 trở lên; phát hành lại artifact claude.ai; nhập RT/R1 đầu tháng 12 của 38 máy theo sổ.

## 21. Bẫy kỹ thuật (giữ từ bản cũ, thêm mới)
- Không đặt biến toàn cục tên form/name/id khi dùng trong onclick (đã đổi form -> KF).
- Rt chỉ ẩn bằng hằng SHOW (nay SHOW=LV, hiện đủ 6 cấp); đừng xóa Rt khỏi mảng LV (v có 6 phần tử).
- Nhật ký chỉ theo dõi R1, chỉ về 0 khi làm R1 trở lên. Bảng lũy tiến thì theo quy tắc đủ 6 cấp.
- Ghi/xóa document db đã có phải kèm ifVersion (nếu dùng artifact db). Không cài thêm gói được (mạng shell tắt).
- Mật khẩu/quyền Firebase: người dùng tự quản lý; rules trong database.rules.json (km + kmUsers).

## 22. Phiên 08/12/2026 (v16 -> v17)
- v16: effBase không còn trả null khi có sc chen giữa (cấp <= cấp sc cao nhất trong khoảng được đặt 0, cấp khác trừ km các chuyến giữa). Sửa lỗi mất km ở 719/720/721 (máy có mốc 05/12 + sửa chữa 01-05/12).
- v17: bỏ các đoạn hướng dẫn (giữ chú thích Ký hiệu ga, cảnh báo xóa dữ liệu, thông báo vị trí máy); sang tab Nhật ký tự cuộn tới hàng máy vừa nhập (KF.focus, tô viền đỏ hàng, cuộn ngang tới cột ngày KF.d); ký hiệu KĐTG, ĐKĐM, KĐĐH (KĐĐH tự thêm vào stList) nhập được cho ngày tương lai, alerts() báo vàng "còn N ngày (dd/mm/yy)" khi còn <= 14 ngày (WATCH).
- sw cache 'kmdm-v17'. Đã thử Chrome với dữ liệu mô phỏng.

## 23. v18 -> v19 (08/12/2026)
- v18: bỏ hẳn nút/hàm "Nạp Rt" và hằng NAPRT (người dùng yêu cầu).
- v19: thẻ "Cấp sửa chữa gần đây" ở trang từng máy (recCard/saveRec): nhập "Km hiện tại" + ngày, và mỗi cấp "ngày làm" + "km lúc làm"; km cấp = km hiện tại - km lúc làm; đặt base={d,v} tại ngày đó, chuyến sau tự cộng; lưu m.rec[cấp]={d,km} để hiển thị lại. Cấp bỏ trống giữ nguyên. sw 'kmdm-v19'.

## 24. v20 (08/12/2026)
- Người dùng không cần thẻ mới: ĐÃ GỠ thẻ 'Cấp sửa chữa gần đây' (recCard/saveRec). Cách nhập chốt: ở tab Dự báo & Lũy tiến chọn ngày (vd ngày làm Ro gần nhất), gõ km từng cấp tính đến hết ngày đó vào bảng (setCum); chuyến sau ngày đó tự cộng. sw 'kmdm-v20'.

## 25. v21 (08/12/2026)
- Quy tắc người dùng chốt: khi ghi sửa chữa ở ngày quá khứ mà chưa nhập đủ chuyến, km của cấp = km cộng dồn cấp liền trên HIỆN TẠI trừ km cộng dồn cấp đó ngày làm (R1 nếu làm Ro/Rt; cấp liền trên nếu cấp khác). Người dùng xác nhận số R1 hiện tại trong app là đúng.
- Cài đặt: tab Nhập km > "Ký hiệu / sửa chữa" thêm ô #refkm; daySc() nếu có refkm: E = hôm qua, v=calc(effBase(m0,E),E).v, delta=v[r]-ref, đặt v[j]=delta cho j<=cấp làm, m0.base={d:E,v}, push sc ngày làm (bị bỏ qua khi tính vì <= base.d). Chuyến từ hôm nay trở đi tự cộng. Chặn nếu ngày làm >= hôm nay hoặc delta < 0. sw 'kmdm-v21'.
