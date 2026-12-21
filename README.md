# ĐiểmSố — Bảng điểm cá nhân

Web tiếng Việt dùng React, Vite và Supabase (PostgreSQL + Auth). Hỗ trợ điện thoại, máy tính, chế độ sáng và tối. Mỗi tài khoản có một bảng điểm riêng. Giao diện, biểu đồ và phông chữ được đóng gói trong bản build.

## 1. Chạy thử trên Ubuntu

Giải nén ZIP rồi mở Terminal tại thư mục có `package.json`. Dùng Node.js 22.12 trở lên, khuyến nghị Node.js 24.

```bash
node --version
npm ci
npm run dev
```

Mở địa chỉ Vite hiện trên Terminal, thường là http://localhost:5173. Đừng mở trực tiếp index.html. Nhấn Ctrl+C để dừng.

- **Dữ liệu mẫu** có 5 học kỳ và 30 môn giả lập. Có thể sửa để thử hoặc tạo lại trong Cài đặt.
- **Dùng điểm của tôi** mở bảng cá nhân lưu trên trình duyệt. Nếu đổi trình duyệt, đổi tên miền hoặc xóa dữ liệu trang, điểm cũ có thể không còn truy cập được. Bảng trên máy dùng chung giữa những người dùng cùng hồ sơ trình duyệt.
- **Đăng nhập** xuất hiện khi đã cấu hình Supabase. Khi đăng nhập, web mở bảng riêng trên đám mây. Mọi lần lưu thành công ghi vào PostgreSQL. Tải lại trang trên thiết bị khác để xem bản mới.

Muốn chuyển điểm từ máy lên tài khoản, chọn **Cài đặt → Sao lưu JSON** trước khi đăng nhập. Sau đó đăng nhập và chọn **Cài đặt → Khôi phục từ JSON**. Khôi phục thay thế toàn bộ bảng đang mở. Hãy lưu một bản dự phòng trước khi xác nhận.

## 2. Tạo database Supabase

1. Đăng nhập [Supabase](https://supabase.com/dashboard), tạo một dự án mới và chờ khởi tạo xong.
2. Mở **SQL Editor → New query**. Sao chép toàn bộ nội dung [supabase/schema.sql](supabase/schema.sql), dán vào và chọn **Run**. Kiểm tra **Table Editor** có bảng `public.gradebooks` và đã bật RLS. Bảng trống cho tới lần lưu đầu tiên của người đã đăng nhập.
3. Trong **Authentication**, kiểm tra phương thức Email/password và cho phép người dùng mới đăng ký nếu muốn mở cho nhiều người. Giữ xác nhận email khi đưa vào sử dụng.
4. Mở **Connect** hoặc **Project Settings → API Keys**. Lấy **Project URL** và **Publishable key**. Dùng URL chuẩn của Supabase, không thêm `/rest/v1` hay đường dẫn khác.

| Biến môi trường | Dán giá trị |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL dạng `https://your-project-ref.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key bắt đầu bằng `sb_publishable_` |

Các biến VITE_ sẽ xuất hiện trong trình duyệt. **Không bao giờ đặt mật khẩu database, khóa service_role, sb_secret_ hay thông tin SMTP vào đây.** Ứng dụng kiểm tra tiền tố của khóa công khai. Mẫu này dùng tên miền tiêu chuẩn supabase.co.

Nếu muốn thử database ở máy cá nhân, chạy `cp .env.example .env.local`, điền hai giá trị rồi khởi động lại `npm run dev`. Giữ .env.local trên máy. Khi chưa cấu hình, web vẫn chạy ở chế độ mẫu và lưu trên máy.

## 3. Đưa lên Vercel bằng GitHub

1. Giải nén file. Tạo repository trên [GitHub](https://github.com/new). Đưa các tệp **bên trong** thư mục DiemSo lên repository, gồm `src`, `public`, `supabase`, `tests`, `package.json`, `package-lock.json`, `index.html`, `vite.config.js`, `vercel.json` và các tệp hướng dẫn. Nếu bạn đã chạy trên máy, bỏ qua `node_modules`, `dist`, `.env.local` và `.vercel`. Không đưa tệp JSON chứa điểm cá nhân lên GitHub.
2. Mở [Vercel New Project](https://vercel.com/new), chọn **Import** repository. **Root Directory** phải là thư mục chứa package.json. Nếu bạn đưa cả thư mục DiemSo vào repo, chọn DiemSo làm gốc.
3. Chọn framework **Vite**, lệnh build `npm run build`, thư mục đầu ra `dist`. Có thể đặt Install Command là `npm ci`. Dùng Node.js 24.x.
4. Tại **Environment Variables**, thêm hai biến ở mục 2 cho Production. Chọn **Deploy**. Nếu đã deploy trước khi thêm hoặc sửa biến, chọn **Deployments → Redeploy** để build lại.
5. Sao chép địa chỉ production ổn định của bạn, ví dụ `https://diemso-example.vercel.app`. Trong Supabase, vào **Authentication → URL Configuration**, đặt **Site URL** là địa chỉ đó và thêm địa chỉ có dấu / ở cuối vào **Redirect URLs**. Khi thử ở máy cá nhân, thêm `http://localhost:5173/`. Dùng URL đúng với tên miền đang truy cập.
6. **Email đăng ký và quên mật khẩu**. Dịch vụ gửi thư mặc định của Supabase bị giới hạn và chỉ gửi đến thành viên nhóm dự án. Để người khác đăng ký và nhận thư, cấu hình [SMTP riêng](https://supabase.com/docs/guides/auth/auth-smtp) trong Supabase Auth. Các thông tin SMTP chỉ nhập ở Supabase. Khi thử cá nhân, dùng email thành viên dự án.
7. Mở web, chọn **Đăng nhập → Đăng ký**, xác nhận email, đăng nhập, thêm một môn rồi tải lại. Mở web trên điện thoại và đăng nhập cùng tài khoản để kiểm tra. Thử một tài khoản khác để xác nhận bảng điểm tách biệt.

### Cách khác nếu không dùng GitHub

Từ thư mục có package.json, chạy `npx vercel` để liên kết dự án. Đặt hai biến môi trường trong dashboard Vercel, sau đó chạy `npx vercel --prod`. Làm tiếp bước 5–7. Không đưa trực tiếp tệp ZIP vào bước Import Git Repository.

## 4. Sử dụng

- **Học kỳ** cho phép sửa kỳ ban đầu, thêm kỳ 1, kỳ 2 và kỳ hè. Chỉ xóa được kỳ trống khi còn kỳ khác.
- **Thêm môn học** cho phép nhập điểm tổng kết hoặc 2–10 điểm thành phần. Trọng số nguyên dương cộng lại đúng 100%. Để trống điểm chưa có, vì nhập 0 là điểm thật. Học lại dùng đúng mã cũ ở kỳ khác, cùng số tín chỉ. Không dùng trùng mã cho hai môn khác nhau.
- **Tổng quan** hiển thị GPA của kỳ đã chọn, CPA và tín chỉ tích lũy tính đến cuối kỳ đó. Chọn học kỳ ở đầu trang hoặc bấm vào một mốc trên biểu đồ. Biểu đồ hiển thị tối đa 7 kỳ gần nhất đến mốc đã chọn, 4 kỳ trên màn hình nhỏ. Phân bố điểm dùng các môn tham gia tính trung bình.
- **Bảng điểm** có chọn kỳ, hệ điểm, trạng thái, tìm kiếm không dấu, sắp xếp, in và xuất CSV. CSV chứa mọi hệ điểm của các dòng đang lọc. Chọn In / PDF rồi chọn lưu PDF ở hộp thoại in của trình duyệt. Nhấn tên môn để sửa hoặc xóa.
- **Máy tính điểm** thử điểm giả định và tìm mức thi tối thiểu cho thành phần cuối, theo bước 0,1. Phép thử không sửa điểm thật.
- **Mục tiêu CPA** có thể dùng bảng điểm hoặc nhập CPA và số tín chỉ đã tính. Chỉ mục tiêu được lưu. Dự báo giả định các tín chỉ mới đều đạt, tính vào CPA và không thay thế môn học cũ. Nếu dùng CPA đã làm tròn, kết quả có thể chênh lệch nhỏ.
- **Cài đặt** cho phép đổi tên, trường, số tín chỉ, thang điểm, quy tắc học lại, điều kiện điểm 0, điểm F và ngưỡng đạt P. Tổng 145 tín chỉ và mục tiêu 3,60 là giá trị minh họa, hãy sửa theo chương trình và mục tiêu thực tế.

## 5. Cách tính và phạm vi áp dụng

Công cụ ước tính độc lập. Bảng quy đổi và xếp hạng mặc định tham khảo [Quy chế đào tạo đại học PTIT, Điều 21–24](https://daotao.ptit.edu.vn/wp-content/uploads/sites/3/2026/12/2026_Quy-che-dao-tao-DH.pdf). Kiểm tra quy chế áp dụng cho khóa và đề cương của bạn trước khi dùng kết quả.

| Ngưỡng hệ 10 | 9,0 | 8,5 | 8,0 | 7,0 | 6,5 | 5,5 | 5,0 | 4,0 | Dưới 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chữ | A+ | A | B+ | B | C+ | C | D+ | D | F |
| Hệ 4 | 4 | 3,7 | 3,5 | 3 | 2,5 | 2 | 1,5 | 1 | 0 |

Điểm môn bằng tổng các tích điểm thành phần với tỷ trọng, làm tròn 1 chữ số trước khi tra bảng. Ví dụ 9 × 10% + 8 × 20% + 7,3 × 70% = 7,61 → 7,6 → B → 3,0. Nếu bật điểm liệt và nhập điểm thành phần bằng 0, ứng dụng ghi F, hệ 4 bằng 0 và vẫn hiện điểm thô hệ 10 để đối chiếu.

Điểm trung bình bằng tổng (điểm môn × tín chỉ) chia cho tổng tín chỉ trong tập được tính, làm tròn 2 chữ số. Hệ 10 và hệ 4 được tính riêng. Không lấy trung bình cộng các GPA học kỳ.

- GPA gồm môn thường có đủ điểm trong kỳ, kể cả F. Với kỳ hè, chỉ số này giúp theo dõi riêng kết quả kỳ phụ.
- CPA mặc định giữ lần đạt cao nhất của từng mã và loại F. Có thể chọn lần có điểm gần nhất và bật tính F theo quy định của trường. Các môn chưa có điểm không thay thế lần học trước.
- Môn P chỉ cộng tín chỉ đạt, mặc định đạt từ 5. M/R dùng điểm tương đương và chỉ tham gia tích lũy. Chọn bỏ qua cho học phần ngoài phạm vi tính điểm và tín chỉ, chẳng hạn giáo dục thể chất theo chương trình của bạn.
- Xếp hạng tham khảo theo hệ 4 gồm Xuất sắc từ 3,60, Giỏi từ 3,20, Khá từ 2,50, Trung bình từ 2,00, Yếu từ 1,00 và Kém dưới 1,00. Web không xét điều kiện học bổng, cảnh báo hay hạ bậc tốt nghiệp.

## 6. Kiểm thử và bảo trì

```bash
npm test
npm run build
npm run preview
```

- `src/core.js` chứa công thức và kiểm tra dữ liệu. `tests/core.test.js` chứa các ca kiểm thử. `src/storage.js` quản lý Supabase, lưu trên máy và xuất CSV. Giao diện chia theo chức năng trong các tệp JSX.
- PostgreSQL lưu một bản ghi JSONB cho mỗi tài khoản trong `public.gradebooks`. Khóa chính owner_id liên kết auth.users. RLS đối chiếu auth.uid() khi đọc và ghi. Trường revision giúp phát hiện ghi đè khi mở nhiều thiết bị. Nếu có xung đột, ghi lại phần đang sửa và tải lại trang để lấy bản mới trước khi nhập tiếp. Xóa tài khoản trong Supabase Auth cũng xóa bảng điểm tương ứng.
- Thiết kế cho bảng điểm cá nhân, tối đa 120 học kỳ và 2.000 lượt học, giới hạn tổng dung lượng bản ghi. Mỗi lần lưu gửi cả bảng điểm. Không có tính năng cùng sửa trực tiếp nhiều người hay tự kết nối cổng trường.
- Nếu thiếu nút đăng nhập, kiểm tra tên hai biến, định dạng URL, tiền tố khóa và build lại. Nếu không đọc được bảng điểm, kiểm tra SQL, quyền truy cập Data API cho schema public, RLS và kết nối mạng.
- Tài liệu liên quan gồm [Vercel và Git](https://vercel.com/docs/git), [biến môi trường Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) và [URL chuyển hướng](https://supabase.com/docs/guides/auth/redirect-urls).
