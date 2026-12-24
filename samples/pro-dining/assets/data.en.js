/* 라비엘 호텔 다이닝 (가상) 샘플 데이터 — 업장 · 메뉴 · 가격은 모두 예시입니다 */
const T0=(()=>{const d=new Date();d.setHours(0,0,0,0);return d})();
const dOff=n=>{const d=new Date(T0);d.setDate(d.getDate()+n);return d};
const fmtD=d=>`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const WK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const won=n=>'₩'+n.toLocaleString('en-US');
const HOTEL={seoul:{ko:'Laviel Hotel Seoul',loc:'○○-gu, Seoul'},busan:{ko:'Laviel Hotel Busan',loc:'○○-gu, Busan'},jeju:{ko:'Laviel Resort Jeju',loc:'○○-si, Jeju'}};
const CAT={restaurant:'Restaurant',bar:'Lounge &amp; Bar',cafe:'Bakery &amp; Café',banquet:'Banquet'};
const R=[
 {id:1,n:'La Lumière',en:'La Lumière',cat:'restaurant',type:'French',h:'seoul',fl:'38F',img:['window','fine','shrimp'],tel:'02-000-0001',hours:[['Lunch','12:00 – 14:30'],['Dinner','18:00 – 21:30']],dress:'Smart casual',slots:['12:00','12:30','13:00','18:00','18:30','19:00','19:30','20:00'],
  sum:'Modern French with a view over the city at night. Seasonal courses, paired with wine.',
  menu:{'Courses':[['Lunch course','Amuse-bouche · starter · fish · dessert',98000],['Dinner course','8 dishes · chef\'s tasting',220000],['Seasonal tasting','10 courses of seasonal ingredients',280000]],'À la carte':[['Seared scallops with butter sauce','',48000],['Beef tenderloin steak','',78000],['Seasonal tart','',22000]],'Wine':[['Wine pairing (5 glasses)','Matched to your course',120000],['Champagne (glass)','',32000]]}},
 {id:2,n:'Cheongyeon',en:'Cheongyeon',cat:'restaurant',type:'Korean',h:'seoul',fl:'2F',img:['foodtop','chop','restaurant'],tel:'02-000-0002',hours:[['Lunch','11:30 – 15:00'],['Dinner','17:30 – 22:00']],dress:'Casual',slots:['11:30','12:00','12:30','13:00','17:30','18:00','18:30','19:00','19:30'],
  sum:'A Korean restaurant serving seasonal side dishes and charcoal grills on one table. Private rooms for family gatherings.',
  menu:{'Courses':[['Cheongyeon set meal','Seasonal dishes · grill · rice',85000],['Banquet set meal','VIP table of 9 dishes',150000]],'À la carte':[['Hanwoo beef charcoal grill (150 g)','',62000],['Abalone pot rice','',38000],['Naengmyeon (cold noodles)','',18000]],'Wine':[['Traditional liquor pairing (4 glasses)','',45000]]}},
 {id:3,n:'Sushi Hana',en:'Sushi Hana',cat:'restaurant',type:'Japanese',h:'busan',fl:'31F',img:['sushi','chop','window'],tel:'051-000-0003',hours:[['Lunch','12:00 – 14:30'],['Dinner','18:00 – 21:30']],dress:'Smart casual',slots:['12:00','12:30','18:00','18:30','19:30','20:30'],
  sum:'Sushi omakase made right in front of you by the chef, at a counter with an ocean view.',
  menu:{'Courses':[['Lunch omakase','12 pieces of sushi · soup · dessert',120000],['Dinner omakase','Sashimi · 15 pieces of sushi · cooked dishes',230000]],'À la carte':[['Tuna set','',68000],['Eel rice bowl','',42000]],'Wine':[['Sake pairing (4 glasses)','',70000]]}},
 {id:4,n:'Grill &amp; Oak',en:'Grill & Oak',cat:'restaurant',type:'Steakhouse',h:'seoul',fl:'36F',img:['steak','chef','interior'],tel:'02-000-0004',hours:[['Dinner','17:30 – 22:00'],['Weekend lunch','12:00 – 15:00']],dress:'Smart casual',slots:['12:00','12:30','17:30','18:00','18:30','19:00','19:30','20:00','20:30'],
  sum:'A grill restaurant with dry-aged steaks cooked over oak charcoal and a wine cellar.',
  menu:{'Courses':[['Grill course','Starter · steak · dessert',150000],['Chef\'s table','6 courses · 2 glasses of wine',260000]],'À la carte':[['Dry-aged sirloin (300 g)','',128000],['Lamb chops','',89000],['Truffle potatoes','',18000]],'Wine':[['Sommelier\'s red (glass)','',28000],['Wine pairing (3 glasses)','',75000]]}},
 {id:5,n:'The Terrace',en:'The Terrace',cat:'restaurant',type:'Buffet · all day',h:'jeju',fl:'1F',img:['terrace','breakfast','foodtop'],tel:'064-000-0005',hours:[['Breakfast','06:30 – 10:30'],['Lunch','12:00 – 14:30'],['Dinner','18:00 – 21:30']],dress:'Casual',slots:['07:00','08:00','09:00','12:00','13:00','18:00','19:00','20:00'],
  sum:'An all-day buffet on a terrace facing the sea, with live stations using Jeju ingredients.',
  menu:{'Courses':[['Breakfast buffet','Per adult',45000],['Lunch buffet','Per adult',89000],['Dinner buffet','Per adult',118000]],'À la carte':[['Children (ages 4–12)','Dinner price',59000]],'Wine':[['Free-flow wine (2 hours)','',55000]]}},
 {id:6,n:'Bar Nocturne',en:'Bar Nocturne',cat:'bar',type:'Cocktail bar',h:'seoul',fl:'39F',img:['bar','cocktail','pour'],tel:'02-000-0006',hours:[['Hours','18:00 – 01:00']],dress:'Smart casual',slots:['18:00','19:00','20:00','21:00','22:00','23:00'],
  sum:'A top-floor bar with live jazz and signature cocktails. We recommend booking the window seats with a night view.',
  menu:{'Courses':[['Signature cocktail set','2 cocktails · canapés',58000]],'À la carte':[['Nocturne Old Fashioned','',26000],['Seasonal fruit cocktail','',24000],['Cheese plate','',32000]],'Wine':[['Champagne (bottle)','',190000]]}},
 {id:7,n:'OAN Bakery',en:'Oan Bakery',cat:'cafe',type:'Bakery · Café',h:'seoul',fl:'1F',img:['bread','croissant','cafe'],tel:'02-000-0007',hours:[['Hours','07:00 – 22:00']],dress:'Casual',slots:['10:00','12:00','14:00','16:00','18:00'],
  sum:'A hotel bakery with bread baked every morning, seasonal cakes and specialty coffee.',
  menu:{'Courses':[['Afternoon tea set (for 2)','9 desserts · 2 teas',78000]],'À la carte':[['Croissant','',5500],['Signature strawberry cake (15 cm)','',68000],['Hand-drip coffee','',9000]],'Wine':[['Tea selection','',11000]]}},
 {id:8,n:'Grand Ballroom',en:'Grand Ballroom',cat:'banquet',type:'Banquet hall',h:'seoul',fl:'B1',img:['banquet','event','fine'],tel:'02-000-0008',hours:[['Consultation','10:00 – 19:00']],dress:'-',slots:['10:00','11:00','14:00','15:00','16:00'],
  sum:'A banquet hall for up to 600 guests. We\'ll design custom menus for corporate events and family banquets.',
  menu:{'Courses':[['Banquet Western course','Per person',120000],['Banquet Korean course','Per person',110000]],'À la carte':[['Cocktail reception','Per person',65000]],'Wine':[['Beverage package','Per person',30000]]}},
 {id:9,n:'Lounge Blue',en:'Lounge Bleu',cat:'bar',type:'Lobby lounge',h:'busan',fl:'1F',img:['pool','pour','cafe'],tel:'051-000-0009',hours:[['Hours','09:00 – 23:00']],dress:'Casual',slots:['10:00','12:00','14:00','16:00','19:00','21:00'],
  sum:'A lobby lounge facing the sea. Tea and desserts by day, wine and light bites in the evening.',
  menu:{'Courses':[['Ocean-view tea set (for 2)','',72000]],'À la carte':[['Lounge club sandwich','',29000],['Fruit bingsu','',36000]],'Wine':[['House wine (glass)','',19000]]}}];
const OFF=[
 {id:1,t:'Year-end gala dinner',r:1,img:'fine',s:-10,e:13,p:'From ₩480,000 for 2',d:'A special course and a glass of champagne to close out the year. Window seats are assigned in booking order.'},
 {id:2,t:'Winter strawberry desserts',r:7,img:'dessert',s:-5,e:60,p:'₩69,000 per person',d:'A seasonal dessert set of 12 strawberry-themed desserts with a drink.'},
 {id:3,t:'Sommelier wine pairing night',r:4,img:'wine',s:2,e:30,p:'₩180,000 per person',d:'Every Friday, four wines chosen by our sommelier paired with a steak course.'},
 {id:4,t:'Weekend terrace brunch',r:5,img:'breakfast',s:-30,e:90,p:'₩79,000 per adult',d:'A brunch buffet on weekend mornings, on a terrace with an ocean view.'},
 {id:5,t:'Holiday cake pre-order',r:7,img:'parfait',s:-14,e:6,p:'From ₩68,000',d:'Pre-order a Christmas season cake and pick it up on the day you like.'},
 {id:6,t:'Private banquet package',r:8,img:'event',s:-60,e:120,p:'From ₩150,000 per person',d:'A course · beverage · floral package for banquets of 30 or more.'}];
OFF.forEach(o=>{o.from=dOff(o.s);o.to=dOff(o.e);o.left=o.e});
const ROOMS=[
 {id:1,n:'Lumière Salon',r:1,cap:[6,12],img:'window',f:['Window view','Private sound system','Wine cellar access']},
 {id:2,n:'Cheongyeon private room · Mae',r:2,cap:[4,8],img:'restaurant',f:['Floor seating available','Recommended for family gatherings']},
 {id:3,n:'Cheongyeon private room · Ran',r:2,cap:[10,20],img:'interior',f:['Movable partitions','Projector']},
 {id:4,n:'Oak Cellar Room',r:4,cap:[8,14],img:'chef',f:['A room inside the wine cellar','Chef\'s table available']},
 {id:5,n:'Hana counter buyout',r:3,cap:[8,10],img:'sushi',f:['Whole counter buyout','Dedicated chef']},
 {id:6,n:'Grand Ballroom',r:8,cap:[100,600],img:'banquet',f:['Stage · sound · lighting','Can be divided','2 waiting rooms']}];
const GIFT=[
 {id:1,t:'Dining gift card',img:'fine',opts:[100000,200000,300000,500000],d:'A gift card you can use at every restaurant, bar and bakery in the hotel.'},
 {id:2,t:'La Lumière dinner course voucher (for 2)',img:'window',opts:[440000],d:'La Lumière dinner course voucher for two (drinks not included).'},
 {id:3,t:'The Terrace buffet voucher (1 person)',img:'terrace',opts:[118000],d:'The Terrace dinner buffet voucher for one adult.'},
 {id:4,t:'Afternoon tea set voucher (for 2)',img:'croissant',opts:[78000],d:'OAN Bakery afternoon tea set voucher for two.'}];
