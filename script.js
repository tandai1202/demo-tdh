// Định nghĩa sai số chuẩn cho từng Loại Hàng như yêu cầu của bạn
const cauHinhSaiSo = {
  PING: ["4", "5", "6", "7", "8", "9", "U", "W", "52", "56"],
  CLV: ["52", "54", "56", "58", "60"],
};

// Dữ liệu ban đầu làm mẫu theo ví dụ của bạn
const duLieuMacDinh = [
  { loaiHang: "PING", maHang: "LILY", saiSo: "8", danhSachMay: ["B2", "B3"] },
  { loaiHang: "PING", maHang: "LILY", saiSo: "9", danhSachMay: ["B3"] },
  { loaiHang: "PING", maHang: "BEGO", saiSo: "4", danhSachMay: ["D1"] },
  { loaiHang: "PING", maHang: "BEGO", saiSo: "7", danhSachMay: ["D1", "D2"] },
  { loaiHang: "CLV", maHang: "X178F", saiSo: "56", danhSachMay: ["F1", "F2"] },
];

// Lấy dữ liệu từ LocalStorage hoặc dùng dữ liệu mặc định nếu là lần đầu mở web
let dbMay =
  JSON.parse(localStorage.getItem("dbMay_SanXuat_V2")) || duLieuMacDinh;

// Cập nhật các lựa chọn sai số cho Form "Thêm Máy"
function updateSaiSoCuaFormThem() {
  const loaiHang = document.getElementById("add-loai-hang").value;
  const saiSoSelect = document.getElementById("add-sai-so");

  saiSoSelect.innerHTML = "";
  cauHinhSaiSo[loaiHang].forEach((ss) => {
    let option = document.createElement("option");
    option.value = ss;
    option.textContent = ss;
    saiSoSelect.appendChild(option);
  });
}

// HIỂN THỊ TOÀN BỘ CƠ SỞ DỮ LIỆU XUỐNG BẢNG DƯỚI CÙNG
function hienThiBangTong() {
  // Sắp xếp dữ liệu theo Loại hàng -> Mã hàng -> Sai số để nhìn cho gọn gàng
  dbMay.sort(
    (a, b) =>
      a.loaiHang.localeCompare(b.loaiHang) ||
      a.maHang.localeCompare(b.maHang) ||
      String(a.saiSo).localeCompare(String(b.saiSo)),
  );

  const tbody = document.getElementById("database-table-body");
  tbody.innerHTML = "";

  dbMay.forEach((item, index) => {
    let row = document.createElement("tr");
    row.innerHTML = `
                <td>${item.loaiHang}</td>
                <td><strong>${item.maHang}</strong></td>
                <td><span class="badge-saiso">${item.saiSo}</span></td>
                <td><span class="highlight-may">${item.danhSachMay.join(", ")}</span></td>
                <td style="text-align: center;"><button class="btn-delete" onclick="xoaDongDuLieu(${index})">Xóa</button></td>
            `;
    tbody.appendChild(row);
  });

  // Lưu dữ liệu vào bộ nhớ trình duyệt
  localStorage.setItem("dbMay_SanXuat_V2", JSON.stringify(dbMay));
}

// CHỨC NĂNG TÌM KIẾM TỔNG HỢP TỰ ĐỘNG (XUẤT RA TOÀN BỘ SAI SỐ)
function timKiemMayTongHop() {
  const loaiHang = document.getElementById("search-loai-hang").value;
  const maHang = document
    .getElementById("search-ma-hang")
    .value.trim()
    .toUpperCase();
  const resultBox = document.getElementById("search-result-table-box");

  // Nếu ô tìm kiếm trống, hiển thị dòng thông báo nhắc nhở
  if (!maHang) {
    resultBox.innerHTML = `<div class="no-result">Nhập mã hàng để hiển thị danh sách máy tự động.</div>`;
    return;
  }

  // Lọc tất cả các dòng dữ liệu trùng khớp với Loại hàng và Mã hàng đã nhập
  const danhSachKetQua = dbMay.filter(
    (item) => item.loaiHang === loaiHang && item.maHang === maHang,
  );

  if (danhSachKetQua.length > 0) {
    // Sắp xếp các hàng kết quả theo sai số
    danhSachKetQua.sort((a, b) =>
      String(a.saiSo).localeCompare(String(b.saiSo)),
    );

    // Tạo bảng hiển thị tất cả các sai số hiện có của hàng đó
    let htmlTable = `
                <div class="table-container" style="margin-top: 5px;">
                    <table style="border: 2px solid #18bc9c;">
                        <thead>
                            <tr style="background-color: #18bc9c;">
                                <th>Mã Hàng</th>
                                <th>Sai Số Hiện Có</th>
                                <th>Máy Đã Cài CCT</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

    danhSachKetQua.forEach((item) => {
      htmlTable += `
                    <tr>
                        <td><strong>${item.maHang}</strong></td>
                        <td><span class="badge-saiso" style="background-color:#e67e22;">${item.saiSo}</span></td>
                        <td><span class="highlight-may" style="color:#27ae60; font-size:18px;">${item.danhSachMay.join(", ")}</span></td>
                    </tr>
                `;
    });

    htmlTable += `</tbody></table></div>`;
    resultBox.innerHTML = htmlTable;
  } else {
    resultBox.innerHTML = `<div class="no-result" style="background-color: #fef9e7; color: #b7950b; border-color: #f9e79f;">❌ Mã hàng "${maHang}" chưa được cài đặt máy nào trong hệ thống.</div>`;
  }
}

// XỬ LÝ KHI BẤM NÚT THÊM / CẬP NHẬT MÁY MỚI
document
  .getElementById("add-machine-form")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const loaiHang = document.getElementById("add-loai-hang").value;
    const maHang = document
      .getElementById("add-ma-hang")
      .value.trim()
      .toUpperCase();
    const saiSo = document.getElementById("add-sai-so").value;
    const tenMayInput = document
      .getElementById("add-ten-may")
      .value.trim()
      .toUpperCase();

    // Chuyển chuỗi nhập vào thành mảng máy (ví dụ: "D1, D2" -> ['D1', 'D2'])
    let mangMayMoi = tenMayInput
      .split(",")
      .map((m) => m.trim())
      .filter((m) => m !== "");

    // Kiểm tra xem Tổ hợp hàng này và sai số này đã có trong database chưa
    const trungKhopIndex = dbMay.findIndex(
      (item) =>
        item.loaiHang === loaiHang &&
        item.maHang === maHang &&
        item.saiSo === saiSo,
    );

    if (trungKhopIndex !== -1) {
      // Nếu đã có: Tiến hành gộp mảng máy cũ và mới lại, tự động lọc trùng (Set), và sắp xếp lại từ A-Z
      let danhSachGoc = dbMay[trungKhopIndex].danhSachMay;
      let danhSachGop = [...danhSachGoc, ...mangMayMoi];
      dbMay[trungKhopIndex].danhSachMay = [...new Set(danhSachGop)].sort();
    } else {
      // Nếu chưa có: Thêm mới dòng dữ liệu
      dbMay.push({
        loaiHang: loaiHang,
        maHang: maHang,
        saiSo: saiSo,
        danhSachMay: mangMayMoi.sort(),
      });
    }

    // Cập nhật lại giao diện bảng và ô tìm kiếm tổng hợp
    hienThiBangTong();
    timKiemMayTongHop();

    // Reset lại ô nhập máy
    document.getElementById("add-ten-may").value = "";
    alert("Cập nhật danh sách máy thành công!");
  });

// HÀM XÓA DỮ LIỆU
function xoaDongDuLieu(index) {
  if (
    confirm(
      "Bạn có chắc chắn muốn xóa dòng dữ liệu chương trình máy này không?",
    )
  ) {
    dbMay.splice(index, 1);
    hienThiBangTong();
    timKiemMayTongHop();
  }
}

// Tự động chạy khi mở trang web
window.onload = function () {
  updateSaiSoCuaFormThem();
  hienThiBangTong();
};
