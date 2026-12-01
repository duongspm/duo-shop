/* Urban Pulse: cấu hình cửa hàng. Thay các giá trị trong ngoặc vuông bằng thông tin thật.
   Phí vận chuyển và thời gian giao dưới đây là GIÁ TRỊ MẪU, chỉnh theo chính sách thật của shop. */
window.UP=window.UP||{};
UP.config={
 shop:{name:'Urban Pulse',hotline:'0328818203',email:'duongtv071199@gmail.com'},
 /* Tài khoản nhận chuyển khoản VietQR. id là mã BIN hoặc tên viết tắt ngân hàng, ví dụ VCB, MB, TCB (xem vietqr.io/danh-sach-api) */
 bank:{id:'ViettinBank',account:'0328818203',name:'ViettinBank - Trinh Thi Thuy Dung',template:'compact2'},
 shipping:{
  standard:{label:'Giao tiêu chuẩn',fee:30000,freeFrom:500000,eta:'2-4 ngày'},
  express:{label:'Giao nhanh 2 giờ',fee:50000,eta:'Trong 2 giờ, chỉ nội thành'}
 },
 /* false = hiện nhưng chưa dùng được ("Sắp có") */
 payments:{vietqr:true,cod:true,ewallet:false,bnpl:false}
};
