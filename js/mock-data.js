/* Urban Pulse: dữ liệu sản phẩm mẫu (NỘI DUNG MẪU: thay bằng thông tin thật của shop).
   Cấu trúc: sản phẩm (thông tin chung) + biến thể (mỗi màu x size là một SKU có tồn kho riêng).
   Bán từng sản phẩm riêng lẻ; bán theo set và đặt trước sẽ thêm sau.
   Sau này thay bằng Firestore: giữ nguyên tên trường để giao diện không phải sửa. */
window.UP=window.UP||{};
UP.categories={ao:'Áo',quan:'Quần',pk:'Phụ kiện'};
UP.sizeCharts={
 top:{note:'Số đo áo đo phẳng, đơn vị cm, sai số 1-2cm. Số đo mẫu, cần thay bằng số đo thật.',cols:['Size','Ngực','Dài áo','Vai'],rows:[['S',98,68,44],['M',102,70,46],['L',106,72,48],['XL',110,74,50]]},
 bottom:{note:'Số đo quần đo phẳng, đơn vị cm, sai số 1-2cm. Số đo mẫu, cần thay bằng số đo thật.',cols:['Size','Eo','Dài quần','Đùi'],rows:[['S',68,98,31],['M',72,100,32],['L',76,102,33],['XL',80,104,34]]}
};
const C=(name,hex,stock,images)=>({name,hex,stock,images:images||[]});
const base={brand:'Urban Pulse',status:'active',gender:'unisex',origin:'[Điền xuất xứ]',model:'[Điền thông tin người mẫu]',returnDays:7,
 care:'Giặt máy 30°C, lộn trái, không dùng chất tẩy, phơi trong bóng râm.'};
const P=o=>Object.assign({},base,o);
UP.products=[
 P({id:'ao-thun-varsity-boxy',slug:'ao-thun-varsity-boxy',name:'Áo thun Varsity Boxy',category:'ao',type:'top',tag:'-20%',price:395000,compareAtPrice:495000,sizes:['S','M','L','XL'],sizeChart:'top',fit:'Boxy',material:'Cotton 100%, 240gsm',tags:['varsity','boxy'],
  short:'Áo thun form boxy cổ tròn, in chữ varsity phía trước.',highlights:['Form boxy rộng vai, dễ phối layer','Cotton dày, đứng form','Cổ bo chắc, ít bai'],colors:[C('Kem','#f6f0e1',[5,8,3,0]),C('Navy','#15295a',[2,6,4,1])]}),
 P({id:'quan-cargo-washed',slug:'quan-cargo-washed',name:'Quần cargo Washed',category:'quan',type:'pants',price:650000,sizes:['S','M','L','XL'],sizeChart:'bottom',fit:'Ống rộng',material:'Kaki cotton wash',tags:['cargo','washed'],
  short:'Quần cargo ống rộng, màu wash nhẹ, nhiều túi hộp.',highlights:['Ống rộng thoải mái','Túi hộp hai bên đùi','Lưng thun co giãn, có dây rút'],colors:[C('Xám','#8a8f98',[4,6,5,2]),C('Đen','#2a2a2e',[3,7,6,0])]}),
 P({id:'hoodie-team-pulse',slug:'hoodie-team-pulse',name:'Hoodie Team Pulse',category:'ao',type:'top',tag:'Mới',price:790000,sizes:['S','M','L','XL'],sizeChart:'top',fit:'Oversize',material:'Nỉ bông, 380gsm',tags:['hoodie','oversize'],
  short:'Hoodie oversize nỉ bông dày, logo thêu nhỏ ở ngực.',highlights:['Form oversize rộng rãi','Nỉ bông dày, ấm','Mũ hai lớp, dây rút'],colors:[C('Đen','#14110f',[3,5,4,2]),C('Xám tro','#b7b7b7',[2,4,3,1]),C('Navy','#15295a',[0,3,2,0])]}),
 P({id:'mu-luoi-trai-patch',slug:'mu-luoi-trai-patch',name:'Mũ lưỡi trai Patch',category:'pk',type:'cap',price:290000,sizes:['Free size'],fit:'Freesize, có khóa chỉnh',material:'Cotton twill',tags:['mũ','patch'],
  short:'Mũ lưỡi trai logo patch, có khóa chỉnh phía sau.',highlights:['Freesize, chỉnh được vòng đầu','Logo patch thêu nổi'],colors:[C('Kem','#efe8dd',[10]),C('Đen','#14110f',[8])]}),
 P({id:'ao-thun-chrome-graphic',slug:'ao-thun-chrome-graphic',name:'Áo thun Chrome Graphic',category:'ao',type:'top',tag:'Mới',price:420000,sizes:['S','M','L','XL'],sizeChart:'top',fit:'Regular',material:'Cotton 100%, 220gsm',tags:['graphic'],
  short:'Áo thun in hình chrome phía trước, form regular.',highlights:['Hình in sắc nét, bền màu','Form regular vừa vặn'],colors:[C('Trắng','#f4f1ee',[6,9,5,2]),C('Đen','#14110f',[4,7,6,3])]}),
 P({id:'quan-short-mesh',slug:'quan-short-mesh',name:'Quần short Mesh',category:'quan',type:'pants',price:450000,sizes:['S','M','L','XL'],sizeChart:'bottom',fit:'Ống rộng',material:'Vải lưới thoáng',tags:['short','mesh'],
  short:'Quần short vải lưới thoáng, ống rộng.',highlights:['Vải lưới thoáng mát','Lưng thun, có dây rút'],colors:[C('Đen','#14110f',[0,0,0,0]),C('Navy','#15295a',[0,0,0,0])]}),
 P({id:'ao-khoac-varsity-wool',slug:'ao-khoac-varsity-wool',name:'Áo khoác Varsity Wool',category:'ao',type:'top',tag:'Hot',price:1290000,sizes:['S','M','L','XL'],sizeChart:'top',fit:'Regular',material:'Len pha, tay phối',tags:['varsity','khoác'],
  short:'Áo khoác varsity len pha, khuy bấm, tay phối màu.',highlights:['Khuy bấm kim loại','Bo tay, bo gấu chắc chắn'],colors:[C('Navy','#15295a',[1,3,2,1]),C('Đen','#14110f',[2,2,3,0])]}),
 P({id:'tui-tote-pulse',slug:'tui-tote-pulse',name:'Túi tote Pulse',category:'pk',type:'bag',price:250000,sizes:['Free size'],fit:'Đeo vai',material:'Canvas dày',tags:['túi','tote'],
  short:'Túi tote canvas dày, in logo Urban Pulse.',highlights:['Canvas dày, đứng form','Quai dài đeo vai thoải mái'],colors:[C('Kem','#efe8dd',[12]),C('Đen','#14110f',[9])]})
];

/* biến thể: mỗi màu x size là một SKU có giá và tồn kho riêng */
UP.slugify=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
UP.products.forEach(p=>{p.variants=[];p.colors.forEach(c=>p.sizes.forEach((s,i)=>p.variants.push({sku:p.id+'-'+UP.slugify(c.name)+'-'+UP.slugify(s),color:c.name,size:s,price:p.price,compareAtPrice:p.compareAtPrice||null,stock:c.stock[i]||0})))});
UP.inStock=p=>p.variants.some(v=>v.stock>0);
UP.find=slug=>UP.products.find(p=>p.slug===slug);
