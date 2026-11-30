
const KEY='mfl_v40_data',SEC='mfl_v41_security';const today=()=>new Date().toISOString().slice(0,10),month=()=>today().slice(0,7),rupiah=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n)||0),uid=()=>crypto.randomUUID();
const defaults=()=>({accounts:[{id:'cash',name:'Tunai',opening:0},{id:'bank',name:'Rekening Bank',opening:0},{id:'wallet',name:'E-Wallet',opening:0}],tx:[],goals:[],assets:[],budget:0,categoryBudgets:[],recurring:[],debts:[],transfers:[],budgetHistory:[],goalHistory:[]});
let data=load();if(!Array.isArray(data.goalHistory))data.goalHistory=[];function load(){try{let old=JSON.parse(localStorage.getItem(KEY)||'{}');delete old.funds;delete old.allocationHistory;let migratedGoals=Array.isArray(old.goals)?old.goals:[];let goalHistory=Array.isArray(old.goalHistory)?old.goalHistory:[];if(!goalHistory.length)migratedGoals.filter(g=>Number(g.saved)>0).forEach(g=>goalHistory.push({id:uid(),goalId:g.id,goalName:g.name,kind:'add',amount:Number(g.saved),accountId:g.accountId||null,at:new Date().toISOString(),note:'Saldo awal yang dimigrasikan dari V4.19; akun belum ditentukan'}));return {...defaults(),...old,goalHistory,categoryBudgets:old.categoryBudgets||[],recurring:old.recurring||[],debts:old.debts||[],transfers:old.transfers||[],budgetHistory:old.budgetHistory||[],goalHistory:old.goalHistory||[]}}catch(e){return defaults()}}function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function accountBalance(id){let a=data.accounts.find(x=>x.id===id);let tx=data.tx.filter(t=>t.account===id).reduce((s,t)=>s+(t.type==='income'?1:-1)*Number(t.amount),0);let tr=(data.transfers||[]).reduce((s,t)=>s+(t.from===id?-Number(t.amount):t.to===id?Number(t.amount):0),0);return (Number(a?.opening)||0)+tx+tr}function totals(){let t=data.tx.filter(x=>x.date.startsWith(month()));return {inc:t.filter(x=>x.type==='income').reduce((s,x)=>s+ +x.amount,0),out:t.filter(x=>x.type==='expense').reduce((s,x)=>s+ +x.amount,0)}}
function go(id,el){document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));document.getElementById(id).classList.add('active');document.body.dataset.page=id;document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('active'));if(el)el.classList.add('active');else [...document.querySelectorAll('.tabs button')].find(x=>x.getAttribute('onclick')?.includes("'"+id+"'"))?.classList.add('active');render()}
function txSortValue(t){return String(t.date||'')+'T'+String(t.time||'00:00')+':00'}function txSortDesc(a,b){return txSortValue(b).localeCompare(txSortValue(a))||String(b.createdAt||'').localeCompare(String(a.createdAt||''))||String(b.id||'').localeCompare(String(a.id||''))}function txActionHtml(t){return `<button class="btn small secondary" onclick="editTx('${t.id}')">Edit</button><button class="btn small danger" onclick="deleteTx('${t.id}')">Hapus</button>`}function txHtml(t){let acc=data.accounts.find(a=>a.id===t.account)?.name||'Akun dihapus';return `<div class="item row"><div style="min-width:0"><b>${esc(t.note)}</b><div class="muted" style="font-size:11px">${t.date}${t.time?' • '+esc(t.time):''} • ${esc(t.category||'Lainnya')} • Sumber: ${esc(acc)}</div></div><div style="text-align:right;flex-shrink:0"><div class="amount ${t.type}">${t.type==='income'?'+':'−'}${rupiah(t.amount)}</div><div class="actions" style="justify-content:flex-end;margin-top:5px">${t.debtId?'':txActionHtml(t)}</div></div></div>`}
let netWorthHidden=true;const metricHidden={monthIn:true,monthOut:true,totalBalance:true,monthNet:true};

const eyeOpenSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeClosedSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>';
function syncEyeIcons(){
 const nw=document.getElementById('netWorthEye');
 if(nw){nw.innerHTML=netWorthHidden?eyeClosedSvg:eyeOpenSvg;nw.setAttribute('aria-label',netWorthHidden?'Tampilkan estimasi kekayaan bersih':'Sembunyikan estimasi kekayaan bersih')}
 Object.keys(metricHidden).forEach(id=>{const el=document.getElementById(id);const b=el?.parentElement?.querySelector('.metric-eye');if(b){b.innerHTML=metricHidden[id]?eyeClosedSvg:eyeOpenSvg;b.setAttribute('aria-label',(metricHidden[id]?'Tampilkan ':'Sembunyikan ')+({monthIn:'pemasukan bulan ini',monthOut:'pengeluaran bulan ini',totalBalance:'saldo seluruh akun',monthNet:'selisih bulan ini'}[id]))}});
}

function toggleMetric(id){const el=document.getElementById(id);if(!el)return;metricHidden[id]=!metricHidden[id];el.textContent=metricHidden[id]?'••••••••':(el.dataset.actual||el.textContent);const btn=el.parentElement.querySelector('.metric-eye');if(btn){btn.innerHTML=metricHidden[id]?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';btn.setAttribute('aria-label',(metricHidden[id]?'Tampilkan ':'Sembunyikan ')+({monthIn:'pemasukan bulan ini',monthOut:'pengeluaran bulan ini',totalBalance:'saldo seluruh akun',monthNet:'selisih bulan ini'}[id]));}}
function setMetric(id,value){const el=document.getElementById(id);el.dataset.actual=value;el.textContent=metricHidden[id]?'••••••••':value;}
function toggleNetWorth(){netWorthHidden=!netWorthHidden;const el=document.getElementById('netWorth'),btn=document.getElementById('netWorthEye');el.textContent=netWorthHidden?'••••••••':el.dataset.actual||el.textContent;btn.innerHTML=netWorthHidden?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';btn.setAttribute('aria-label',netWorthHidden?'Tampilkan estimasi kekayaan bersih':'Sembunyikan estimasi kekayaan bersih')}
function parseNominal(v){return Number(String(v??'').replace(/[^0-9-]/g,''))||0}
function formatNominal(v){let digits=String(v??'').replace(/[^0-9]/g,'');return digits.replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
document.addEventListener('focusin',e=>{if(e.target.matches('input[data-money]'))e.target.inputMode='numeric'});
document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('input').forEach(el=>{const s=((el.placeholder||'')+' '+(el.getAttribute('aria-label')||'')+' '+(el.name||'')).toLowerCase();if(/nominal|amount|saldo|target|nilai|budget|anggaran|utang|cicilan|tabungan|pembayaran/.test(s)){el.dataset.money='1';el.inputMode='numeric';if(el.value)el.value=formatNominal(el.value)}})});document.addEventListener('input',e=>{if(e.target.matches('[data-money]')){const el=e.target,old=el.value,pos=el.selectionStart??old.length,digitsBefore=old.slice(0,pos).replace(/[^0-9]/g,'').length;const next=formatNominal(old);el.value=next;let cursor=0,count=0;while(cursor<next.length&&count<digitsBefore){if(/[0-9]/.test(next[cursor]))count++;cursor++}el.setSelectionRange(cursor,cursor)}});

const MFL_TRANSLATIONS={"Riwayat perubahan anggaran":"Budget change history","Perlu atur batas":"Set a limit","Belum diatur":"Not set","Alokasi kategori:":"Category allocation:","dari monthly budget":"of monthly budget","Sisa yang belum dialokasikan:":"Unallocated amount:","Monthly budget tetap menjadi batas keseluruhan pengeluaran.":"The monthly budget remains the overall spending limit.","Atur monthly budget untuk melihat sisa alokasi kategori. Kategori baru akan otomatis tercatat, lalu batasnya dapat diatur kapan saja.":"Set a monthly budget to see the remaining category allocation. New categories are tracked automatically and can be assigned a limit at any time.","Belum ada riwayat perubahan anggaran.":"No budget change history yet.","Kategori":"Category","Sebelum:":"Before:","Sesudah:":"After:","Anggaran per kategori":"Category budgets","Anggaran bulanan umum":"Overall monthly budget","Tagihan & transaksi rutin":"Bills & recurring transactions","Utang & cicilan":"Debt & installments","Aset & kewajiban lain":"Other assets & liabilities","Tagihan":"Bills","Belanja":"Shopping","Perawatan Diri":"Personal care","Hiburan":"Entertainment","Transportasi":"Transportation","Other":"Other","terpakai":"used","tersisa":"remaining","Ubah":"Edit","Hapus":"Delete","Atur":"Set","+ Anggaran":"+ Budget","+ Jadwal":"+ Schedule","+ Utang":"+ Debt","+ Item":"+ Item","Tujuan tabungan":"Savings goals","Investasi Emas Pegadaian":"Pegadaian Gold Investment","Tabungan Emas":"Gold Savings","Kepemilikan":"Holdings","Estimasi nilai buyback":"Estimated buyback value","Total modal":"Total invested","Untung / rugi belum direalisasi":"Unrealized gain / loss","Belum diisi":"Not entered","Belum ada pembaruan harga":"No price update yet","Update harga":"Update price","Sinkron gram Tring":"Sync Tring grams","Beli emas":"Buy gold","Jual emas":"Sell gold","Aktifkan tracking emas":"Enable gold tracking","Buka harga emas resmi Pegadaian ↗":"Open official Pegadaian gold prices ↗","Riwayat investasi emas":"Gold investment history","Anggaran":"Budget","Jadwal":"Schedule","Akun keuangan":"Financial accounts","Saldo awal":"Opening balance","Nama kategori (harus sama dengan kategori transaksi):":"Category name (must match a transaction category):","Batas anggaran kategori (Rp):":"Category budget limit (IDR):","Ubah kategori:":"Edit category:","Ubah batas anggaran (Rp):":"Edit budget limit (IDR):","Kategori dan nominal harus valid.":"Category and amount must be valid.","Nominal (Rp)":"Amount (IDR)","Nominal baru (Rp):":"New amount (IDR):","Batas pengeluaran bulanan (Rp):":"Monthly spending limit (IDR):","Nama tagihan/transaksi rutin:":"Bill/recurring transaction name:","Tanggal jatuh tempo setiap bulan (1-31):":"Monthly due date (1–31):","Nama utang/cicilan:":"Debt/installment name:","Total utang awal (Rp):":"Initial total debt (IDR):","Sisa utang saat ini (Rp):":"Current remaining debt (IDR):","Cicilan per bulan (Rp):":"Monthly installment (IDR):","Nilai (Rp):":"Value (IDR):","Nilai baru (Rp):":"New value (IDR):","Nominal pembayaran (Rp):":"Payment amount (IDR):","Nominal tambahan tabungan (Rp):":"Additional savings amount (IDR):","Target dana (Rp):":"Goal amount (IDR):","Dana terkumpul saat ini (Rp):":"Amount saved so far (IDR):","Belum ada anggaran kategori.":"No category budgets yet.","Belum ada anggaran umum.":"No overall budget set.","Belum ada jadwal tagihan/rutin.":"No recurring bills or schedules yet.","Belum ada utang/cicilan tercatat.":"No debts or installments recorded.","Catat pembayaran":"Record payment","Jeda":"Pause","Aktifkan":"Activate","Aktif":"Active","Nonaktif":"Inactive","Belum ada aset atau kewajiban lain.":"No other assets or liabilities yet.","Belum ada transfer.":"No transfers yet.","Tambah transaksi":"Add transaction","Simpan transaksi":"Save transaction","Keterangan":"Description","Tanggal":"Date","Pengeluaran":"Expense","Pemasukan":"Income","Semua akun":"All accounts","Semua kategori":"All categories","Semua jenis":"All types","Ekspor backup":"Export backup","Pulihkan backup":"Restore backup","Hapus seluruh data":"Delete all data","Keamanan & data":"Security & data","Kunci aplikasi":"App lock","Atur / ubah PIN":"Set / change PIN","Atur biometrik":"Set up biometrics","Backup & pemulihan":"Backup & restore","Tentang aplikasi":"About the app","Pilih akun":"Select account","Masukkan nominal":"Enter amount","Simpan":"Save","Batal":"Cancel","Cari":"Search","Filter":"Filter","Semua":"All","Belum ada transaksi.":"No transactions yet.","Belum ada tujuan tabungan.":"No savings goals yet.","Grafik menunjukkan total pengeluaran bulanan.":"The chart shows total monthly expenses.","Tren 6 bulan terakhir":"Last 6 months trend","Analisis keuangan":"Financial overview","Transaksi terbaru":"Recent transactions",
"Beranda":"Home","Transaksi":"Transactions","Akun":"Accounts","Tujuan":"Goals","Rencana":"Planning","Data":"Data",
"Pemasukan bulan ini":"Income this month","Pengeluaran bulan ini":"Expenses this month","Saldo seluruh akun":"Total account balance","Selisih bulan ini":"Net change this month",
"Estimasi kekayaan bersih":"Estimated net worth","Analisis keuangan":"Financial overview","Belum ada pemasukan tercatat bulan ini.":"No income recorded this month.",
"Kategori pengeluaran terbesar:":"Top spending category:","Arus kas bulan ini":"Cash flow this month","Tren 6 bulan terakhir":"Last 6 months trend",
"Grafik menunjukkan total pengeluaran bulanan.":"The chart shows total monthly expenses.","Transaksi terbaru":"Recent transactions",
"+ Tambah":"+ Add","Tambah transaksi":"Add transaction","Jenis":"Type","Pengeluaran":"Expense","Pemasukan":"Income",
"Nominal (Rp)":"Amount (IDR)","Keterangan":"Description","Tanggal":"Date","Akun":"Account","Kategori":"Category",
"Simpan transaksi":"Save transaction","Tutup":"Close","Masuk":"Sign in","PIN":"PIN","Biometrik":"Biometrics",
"Keamanan & data":"Security & data","Kunci aplikasi":"App lock","Atur / ubah PIN":"Set / change PIN","Atur biometrik":"Set up biometrics",
"Nonaktifkan PIN":"Disable PIN","Backup & pemulihan":"Backup & restore","Ekspor backup":"Export backup","Pulihkan backup":"Restore backup",
"Hapus seluruh data":"Delete all data","Tentang aplikasi":"About the app","Ubah":"Edit","Hapus":"Delete","Tambah tabungan":"Add savings",
"Belum ada transaksi.":"No transactions yet.","Belum ada tujuan tabungan.":"No savings goals yet.","Tidak ada transaksi sesuai filter.":"No transactions match the filters.",
"Semua akun":"All accounts","Semua kategori":"All categories","Semua jenis":"All types","Saldo awal":"Opening balance",
"Target":"Target","Dana terkumpul":"Saved so far","Aset":"Assets","Utang":"Debt","Nilai":"Value",
"Rencana bulanan":"Monthly plan","Anggaran":"Budget","Jadwal rutin":"Recurring schedule","Tambah akun":"Add account",
"Tambah tujuan":"Add goal","Tambah aset / utang":"Add asset / debt","Buat PIN 6–8 digit angka:":"Create a 6–8 digit PIN:",
"Ulangi PIN:":"Repeat PIN:","PIN berhasil diatur. Aplikasi akan terkunci saat dibuka kembali.":"PIN set successfully. The app will lock the next time it opens.",
"PIN belum diaktifkan":"PIN is not enabled","PIN aktif":"PIN is active","Verifikasi PIN":"Verify PIN","Masukkan PIN":"Enter PIN",
"IDR • RUPIAH":"IDR • RUPIAH","Tampilkan estimasi kekayaan bersih":"Show estimated net worth","Sembunyikan estimasi kekayaan bersih":"Hide estimated net worth",
"pemasukan bulan ini":"income this month","pengeluaran bulan ini":"expenses this month","saldo seluruh akun":"total account balance","selisih bulan ini":"net change this month",
"Belum ada transfer.":"No transfers yet.","Belum ada tujuan.":"No goals yet.","Dana darurat":"Emergency fund",
"Tambah transaksi":"Add transaction","Simpan":"Save","Batal":"Cancel","Cari transaksi":"Search transactions",
"Semua":"All","Lainnya":"Other","Aplikasi akan terkunci saat dibuka kembali.":"The app will lock the next time it opens.",
"Ringkasan tujuan":"Goal summary",
"Lihat semua":"View all",
"Cari transaksi":"Search transactions",
"Cari keterangan atau kategori":"Search description or category",
"Bulan":"Month",
"Semua":"All",
"Semua akun":"All accounts",
"Semua kategori":"All categories",
"Semua jenis":"All types",
"Akun keuangan":"Financial accounts",
"+ Akun":"+ Account",
"Transfer antar akun tidak dihitung sebagai pemasukan atau pengeluaran. Saldo akun dihitung otomatis.":"Transfers between accounts are not counted as income or expenses. Account balances are calculated automatically.",
"Transfer antar rekening":"Transfer between accounts",
"Riwayat transfer":"Transfer history",
"Tujuan tabungan":"Savings goals","Investasi Emas Pegadaian":"Pegadaian Gold Investment","Tabungan Emas":"Gold Savings","Kepemilikan":"Holdings","Estimasi nilai buyback":"Estimated buyback value","Total modal":"Total invested","Untung / rugi belum direalisasi":"Unrealized gain / loss","Belum diisi":"Not entered","Belum ada pembaruan harga":"No price update yet","Update harga":"Update price","Sinkron gram Tring":"Sync Tring grams","Beli emas":"Buy gold","Jual emas":"Sell gold","Aktifkan tracking emas":"Enable gold tracking","Buka harga emas resmi Pegadaian ↗":"Open official Pegadaian gold prices ↗","Riwayat investasi emas":"Gold investment history",
"+ Tujuan":"+ Goal",
"Anggaran per kategori":"Category budgets",
"+ Anggaran":"+ Budget",
"Anggaran bulanan umum":"Overall monthly budget",
"Atur":"Set",
"Tagihan & transaksi rutin":"Bills & recurring transactions",
"+ Jadwal":"+ Schedule",
"Utang & cicilan":"Debt & installments",
"+ Utang":"+ Debt",
"Aset & kewajiban lain":"Assets & other liabilities",
"+ Item":"+ Item",
"PIN membantu mencegah orang lain membuka aplikasi pada perangkat ini. Biometrik bergantung pada dukungan browser/perangkat. Ini bukan enkripsi database atau perlindungan terhadap orang yang dapat mengakses penyimpanan browser.":"A PIN helps prevent others from opening this app on this device. Biometrics depend on browser/device support. This is not database encryption or protection against people who can access browser storage.",
"Backup mencakup akun, transaksi, tujuan, profil multi-aset, snapshot nilai, rekonsiliasi, riwayat emas, anggaran, jadwal, dan utang. Simpan file JSON di tempat pribadi yang aman; jangan unggah ke repository publik.":"The backup includes accounts, transactions, goals, budgets, schedules, and debts. Keep the JSON file in a safe private location; do not upload it to a public repository.",
"Sebelum memulihkan, aplikasi akan membuat backup data saat ini dan meminta konfirmasi.":"Before restoring, the app will back up current data and ask for confirmation.",
"My Financial Life V4.23.1 berjalan secara lokal di perangkat. Tidak ada login atau sinkronisasi cloud. Untuk pindah perangkat, ekspor lalu pulihkan file backup.":"My Financial Life V4.16 runs locally on your device. There is no login or cloud sync. To move devices, export and then restore your backup file.",
"Tambah transaksi":"Add transaction",
"Tambah tabungan":"Add savings",
"Tambah tujuan tabungan":"Add savings goal",
"Tambah aset / utang":"Add asset / debt",
"Buat target dana darurat":"Create emergency fund goal",
"Dana darurat":"Emergency fund",
"Saran target umum: 3–6 kali pengeluaran bulanan. Sesuaikan dengan kondisi pribadi.":"Suggested target: 3–6 months of expenses. Adjust it to your personal situation.",
"Buat tujuan seperti dana darurat, liburan, atau pendidikan.":"Create goals such as an emergency fund, vacation, or education.",
"Belum ada anggaran kategori.":"No category budgets yet.",
"Belum ada anggaran umum.":"No overall budget set.",
"Belum ada jadwal rutin.":"No recurring schedules yet.",
"Belum ada catatan utang.":"No debt records yet.",
"Belum ada aset atau kewajiban lain.":"No other assets or liabilities yet.",
"Belum ada transfer.":"No transfers yet.",
"Belum ada transaksi.":"No transactions yet.",
"Belum ada tujuan tabungan.":"No savings goals yet.",
"Tidak ada transaksi sesuai filter.":"No transactions match the filters.",
"Saldo awal":"Opening balance",
"terkumpul":"saved",
"Target":"Target",
"Ubah":"Edit",
"Hapus":"Delete",
"Jeda":"Pause",
"Aktifkan":"Activate",
"Aktif":"Active",
"Nonaktif":"Inactive",
"terpakai":"used",
"tersisa":"remaining",
"Batas pengeluaran bulanan":"Monthly spending limit",
"Belum ada pemasukan tercatat bulan ini.":"No income recorded this month.",
"Kategori pengeluaran terbesar:":"Top spending category:",
"Arus kas bulan ini":"Cash flow this month",
"Grafik menunjukkan total pengeluaran bulanan.":"The chart shows total monthly expenses.",
"Masuk":"Sign in",
"Biometrik":"Biometrics",
"Masuk dengan PIN":"Sign in with PIN",
"Masuk dengan biometrik":"Sign in with biometrics",
"Verifikasi PIN":"Verify PIN",
"Masukkan PIN":"Enter PIN",
"Tampilkan":"Show",
"Sembunyikan":"Hide",
"Simpan transaksi":"Save transaction",
"Tutup":"Close",
"Nominal (Rp)":"Amount (IDR)",
"Contoh: Belanja bulanan":"Example: Monthly groceries",
"Jenis":"Type",
"Pengeluaran":"Expenses",
"Pemasukan":"Income",
"Keterangan":"Description",
"Tanggal":"Date",
"Kategori":"Category",
"Akun":"Account",
"Nama akun baru:":"New account name:",
"Saldo awal akun (Rp):":"Account opening balance (IDR):",
"Ubah nama akun:":"Edit account name:",
"Ubah nominal saldo awal akun (Rp):":"Edit account opening balance (IDR):",
"Nama akun tidak boleh kosong.":"Account name cannot be empty.",
"Nominal saldo awal tidak valid. Masukkan angka 0 atau lebih.":"Invalid opening balance. Enter zero or a positive number.",
"Nama dan saldo awal akun berhasil diperbarui. Saldo akhir akan dihitung ulang dari transaksi dan transfer yang tercatat.":"Account name and opening balance updated. The ending balance will be recalculated from recorded transactions and transfers.",
"Minimal harus ada satu akun.":"At least one account is required.",
"Akun masih memiliki transaksi/transfer. Pindahkan atau hapus riwayat terkait terlebih dahulu.":"This account still has transactions/transfers. Move or delete the related records first.",
"Saldo akun harus Rp0 sebelum dihapus.":"The account balance must be IDR 0 before it can be deleted.",
"Pilih nomor akun sumber:":"Choose the source account number:",
"Pilih nomor akun tujuan:":"Choose the destination account number:",
"Nominal transfer (Rp):":"Transfer amount (IDR):",
"Tanggal transfer (YYYY-MM-DD):":"Transfer date (YYYY-MM-DD):",
"Akun tujuan tidak valid.":"Invalid destination account.",
"Nominal tidak valid atau saldo tidak cukup.":"Invalid amount or insufficient balance.",
"Transfer internal tercatat. Tidak dihitung sebagai pemasukan/pengeluaran.":"Internal transfer recorded. It is not counted as income/expenses.",
"Nama tujuan tabungan:":"Savings goal name:",
"Target dana (Rp):":"Goal amount (IDR):",
"Dana terkumpul saat ini (Rp):":"Amount saved so far (IDR):",
"Target dana darurat (Rp):":"Emergency fund target (IDR):",
"Nama tujuan:":"Goal name:",
"Target harus lebih dari 0.":"The target must be greater than zero.",
"Nominal dana tidak valid.":"Invalid saved amount.",
"Tujuan dan nominal dana berhasil diperbarui.":"Goal and amounts updated successfully.",
"Nominal tambahan tabungan (Rp):":"Additional savings amount (IDR):",
"Batas pengeluaran bulanan (Rp):":"Monthly spending limit (IDR):",
"Nama kategori (harus sama dengan kategori transaksi):":"Category name (must match a transaction category):",
"Batas anggaran kategori (Rp):":"Category budget limit (IDR):",
"Ubah kategori:":"Edit category:",
"Ubah batas anggaran (Rp):":"Edit budget limit (IDR):",
"Kategori dan nominal harus valid.":"Category and amount must be valid.",
"Nama tagihan/transaksi rutin:":"Bill/recurring transaction name:",
"Nominal (Rp):":"Amount (IDR):",
"Kategori:":"Category:",
"Tanggal jatuh tempo setiap bulan (1-31):":"Monthly due date (1–31):",
"Nama jadwal:":"Schedule name:",
"Nominal baru (Rp):":"New amount (IDR):",
"Nama dan nominal harus valid.":"Name and amount must be valid.",
"Nama utang/cicilan:":"Debt/installment name:",
"Total utang awal (Rp):":"Initial total debt (IDR):",
"Sisa utang saat ini (Rp):":"Current remaining debt (IDR):",
"Cicilan per bulan (Rp):":"Monthly installment (IDR):",
"Tanggal jatuh tempo (1-31):":"Due date (1–31):",
"Periksa kembali nominal utang.":"Please check the debt amounts.",
"Nominal pembayaran (Rp):":"Payment amount (IDR):",
"Nominal pembayaran tidak valid atau melebihi sisa utang.":"Invalid payment amount or it exceeds the remaining debt.",
"Ketik \"aset\" atau \"utang\":":"Enter \"asset\" or \"debt\":",
"Nama item:":"Item name:",
"Nilai (Rp):":"Value (IDR):",
"Nilai baru (Rp):":"New value (IDR):",
"Nama item tidak boleh kosong.":"Item name cannot be empty.",
"Buat PIN 6–8 digit angka:":"Create a 6–8 digit PIN:",
"Ulangi PIN:":"Repeat PIN:",
"PIN harus 6–8 digit angka.":"PIN must contain 6–8 digits.",
"PIN tidak sama.":"PINs do not match.",
"PIN berhasil diatur. Aplikasi akan terkunci saat dibuka kembali.":"PIN set successfully. The app will lock when reopened.",
"PIN belum diatur.":"PIN has not been set.",
"Nonaktifkan kunci PIN?":"Disable the PIN lock?",
"PIN aktif":"PIN is active",
"PIN belum diaktifkan":"PIN is not enabled",
"Biometrik telah didaftarkan":"Biometrics registered",
"Biometrik belum diatur":"Biometrics not set up",
"Browser/perangkat ini tidak mendukung WebAuthn biometrik.":"This browser/device does not support WebAuthn biometrics.",
"Biometrik perangkat berhasil didaftarkan.":"Device biometrics registered successfully.",
"Pendaftaran biometrik gagal/dibatalkan. Pastikan kunci layar atau sidik jari sudah aktif.":"Biometric registration failed/cancelled. Make sure screen lock or fingerprint is enabled.",
"Verifikasi biometrik gagal.":"Biometric verification failed.",
"PIN salah.":"Incorrect PIN.",
"Pulihkan backup? Data yang sekarang akan diganti. Backup kondisi saat ini sudah diunduh.":"Restore backup? Current data will be replaced. A backup of the current data has already been downloaded.",
"Pemulihan selesai.":"Restore completed.",
"File backup tidak valid atau rusak.":"The backup file is invalid or corrupted.",
"Semua akun, transaksi, tujuan, anggaran, tagihan, dan utang akan dihapus. Ekspor backup dahulu. Lanjutkan?":"All accounts, transactions, goals, budgets, bills, and debts will be deleted. Export a backup first. Continue?",
"Konfirmasi terakhir: hapus seluruh data?":"Final confirmation: delete all data?",
"Format backup tidak dikenali":"Unrecognized backup format",
"Hapus tujuan ini?":"Delete this goal?",
"Hapus jadwal ini?":"Delete this schedule?",
"Hapus catatan utang ini?":"Delete this debt record?",
"Hapus item ini?":"Delete this item?",
"Hapus transaksi ini?":"Delete this transaction?",
"Catat transaksi untuk mendapatkan analisis otomatis.":"Record transactions to get automatic insights.",
"terpakai lebih dari 80%.":"used more than 80%.",
"Transfer":"Transfer",
"Tunai":"Cash",
"Rekening Bank":"Bank Account",
"Akun dihapus":"Deleted account",
"Pembayaran ":"Payment ",
"Cicilan":"Installment",
"Lainnya":"Other"
};

const mflNativePrompt=window.prompt.bind(window),mflNativeAlert=window.alert.bind(window),mflNativeConfirm=window.confirm.bind(window);
function mflTranslateText(s){
 if(currentLanguage()!=='en'||s==null)return s;
 let out=String(s);
 const pairs=Object.entries(MFL_TRANSLATIONS).sort((a,b)=>b[0].length-a[0].length);
 for(const [id,en] of pairs){if(out===id)return en;out=out.split(id).join(en)}
 return out;
}
window.prompt=(message='',value='')=>mflNativePrompt(mflTranslateText(message),value);
window.alert=(message='')=>mflNativeAlert(mflTranslateText(message));
window.confirm=(message='')=>mflNativeConfirm(mflTranslateText(message));

function currentLanguage(){return localStorage.getItem('mfl_language')||'id'}
function applyLanguage(){
 const lang=currentLanguage(),map=lang==='en'?MFL_TRANSLATIONS:Object.fromEntries(Object.entries(MFL_TRANSLATIONS).map(([a,b])=>[b,a]));
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=walker.nextNode()){const raw=n.nodeValue,trim=raw.trim();if(map[trim])n.nodeValue=raw.replace(trim,map[trim])}
 document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>['placeholder','aria-label','title'].forEach(attr=>{const v=el.getAttribute(attr);if(v&&map[v])el.setAttribute(attr,map[v])}));
 const toggle=document.getElementById('langToggle');if(toggle){toggle.textContent=lang==='id'?'ID / EN':'EN / ID';toggle.setAttribute('aria-label',lang==='id'?'Switch to English':'Ganti ke Bahasa Indonesia')}
 document.documentElement.lang=lang;
}
function toggleLanguage(){localStorage.setItem('mfl_language',currentLanguage()==='id'?'en':'id');render();applyLanguage()}

function render(){let t=totals(),bal=data.accounts.reduce((s,a)=>s+accountBalance(a.id),0),assets=data.assets.filter(a=>a.kind==='asset').reduce((s,a)=>s+ +a.amount,0),debts=data.assets.filter(a=>a.kind==='debt').reduce((s,a)=>s+ +a.amount,0)+(data.debts||[]).reduce((s,d)=>s+Math.max(0,d.remaining),0);const nw=document.getElementById('netWorth');nw.dataset.actual=rupiah(bal+assets-debts);nw.textContent=netWorthHidden?'••••••••':nw.dataset.actual;setMetric('monthIn',rupiah(t.inc));setMetric('monthOut',rupiah(t.out));setMetric('totalBalance',rupiah(bal));setMetric('monthNet',rupiah(t.inc-t.out));document.getElementById('analysisMonth').textContent=month();let recent=[...data.tx].sort(txSortDesc).slice(0,5);document.getElementById('recent').innerHTML=recent.length?recent.map(txHtml).join(''):'<div class="empty">Belum ada transaksi.</div>';document.getElementById('goalSummary').innerHTML=data.goals.slice(0,3).map(goalHtml).join('')||'<div class="empty">Belum ada tujuan tabungan.</div>';renderTransactions();renderAccounts();renderGoals();renderPlanning();renderInsights();renderSecurity();syncEyeIcons();applyLanguage()}
function renderTransactions(){let f=document.getElementById('filterMonth')?.value||'',q=(document.getElementById('searchTx')?.value||'').toLowerCase(),ty=document.getElementById('filterType')?.value||'',ac=document.getElementById('filterAccount')?.value||'',cat=document.getElementById('filterCategory')?.value||'';let list=[...data.tx].filter(t=>(!f||t.date.startsWith(f))&&(!q||(t.note+' '+t.category).toLowerCase().includes(q))&&(!ty||t.type===ty)&&(!ac||t.account===ac)&&(!cat||t.category===cat)).sort(txSortDesc);let a=document.getElementById('filterAccount');if(a){let v=a.value;a.innerHTML='<option value="">Semua akun</option>'+data.accounts.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('');a.value=v}let c=document.getElementById('filterCategory');if(c){let v=c.value,cs=[...new Set(data.tx.map(x=>x.category).filter(Boolean))];c.innerHTML='<option value="">Semua kategori</option>'+cs.map(x=>`<option>${esc(x)}</option>`).join('');c.value=v}document.getElementById('transactionList').innerHTML=list.map(txHtml).join('')||'<div class="empty">Tidak ada transaksi sesuai filter.</div>'}
function renderAccounts(){document.getElementById('accountList').innerHTML=data.accounts.map(a=>`<div class="item row"><div><b>${esc(a.name)}</b><div class="muted" style="font-size:11px">Saldo awal ${rupiah(a.opening)}</div></div><div style="text-align:right"><b>${rupiah(accountBalance(a.id))}</b><div class="actions"><button class="btn small secondary" onclick="editAccount('${a.id}')">Ubah</button><button class="btn small danger" onclick="deleteAccount('${a.id}')">Hapus</button></div></div></div>`).join('');let tr=[...(data.transfers||[])].sort((a,b)=>b.date.localeCompare(a.date));document.getElementById('transferList').innerHTML=tr.map(x=>`<div class="item row"><div><b>${esc(data.accounts.find(a=>a.id===x.from)?.name||'Akun')} → ${esc(data.accounts.find(a=>a.id===x.to)?.name||'Akun')}</b><div class="notice">${x.date}</div></div><b>${rupiah(x.amount)}</b></div>`).join('')||'<div class="empty">Belum ada transfer.</div>'}
function goalHtml(g){let pct=g.target?Math.min(100,g.saved/g.target*100):0,account=data.accounts.find(a=>a.id===g.accountId),gold=g.goldTracking,market=gold?Number(gold.buybackPrice)||0:0,grams=gold?Number(gold.grams)||0:0,value=grams*market,profit=value-(Number(gold?.costBasis)||0);let profile=g.assetProfile||null,profileValue=profile?Number(profile.currentValue||0):null,profilePanel=profile?`<div class="card" style="margin:10px 0;background:var(--accent-soft);box-shadow:none"><b>🏦 ${esc(profile.assetType==='fixed_deposit'?'Deposito':profile.assetType==='savings'?'Tabungan':'Aset')}</b><div class="grid" style="margin-top:8px"><div class="metric"><small>Modal/setoran</small><strong>${rupiah(profile.principal||g.saved||0)}</strong></div><div class="metric"><small>Nilai saat ini</small><strong>${rupiah(profileValue)}</strong></div><div class="metric"><small>Bunga/bonus bersih</small><strong>${rupiah((profile.interest||0)-(profile.tax||0)-(profile.fees||0))}</strong></div><div class="metric"><small>Nilai pencairan bersih (setelah pajak/biaya/penalti)</small><strong>${rupiah(profile.netWithdrawalValue??profileValue)}</strong></div></div><div class="notice">${esc(profile.institution||'Lembaga belum diisi')} • ${profile.maturityDate?'Jatuh tempo '+esc(profile.maturityDate):'Jatuh tempo belum diisi'} • ${profile.updatedAt?'Snapshot '+new Date(profile.updatedAt).toLocaleString():'Belum ada snapshot'}</div><div class="actions"><button class="btn small secondary" onclick="editAssetProfile('${g.id}')">Atur aset</button><button class="btn small secondary" onclick="recordAssetSnapshot('${g.id}')">Update nilai</button><button class="btn small secondary" onclick="reconcileGoal('${g.id}')">Rekonsiliasi</button><button class="btn small secondary" onclick="importGoalStatement('${g.id}')">Impor CSV</button></div></div>`:'';let goldPanel=gold?`<div class="card" style="margin:10px 0;background:var(--accent-soft);box-shadow:none"><div class="row"><b>🥇 Investasi Emas Pegadaian</b><span class="pill">Tabungan Emas</span></div><div class="grid" style="margin-top:10px"><div class="metric"><small>Kepemilikan</small><strong>${grams.toLocaleString('id-ID',{maximumFractionDigits:6})} gr</strong></div><div class="metric"><small>Estimasi nilai buyback</small><strong>${rupiah(value)}</strong></div><div class="metric"><small>Total modal</small><strong>${rupiah(gold.costBasis||0)}</strong></div><div class="metric"><small>Untung / rugi belum direalisasi</small><strong class="${profit>=0?'positive':'negative'}">${profit>=0?'+':''}${rupiah(profit)}</strong></div></div><div class="notice" style="margin-top:8px">Harga buyback: ${market?rupiah(market)+' / gram':'Belum diisi'} • ${gold.priceUpdatedAt?'Diperbarui '+new Date(gold.priceUpdatedAt).toLocaleString():'Belum ada pembaruan harga'} • Sumber: ${esc(gold.priceSource||'Belum ditentukan')}</div><div class="notice" id="goldAutoStatus">${goldAutoStatusText(gold)}</div><div class="actions" style="margin-top:9px"><button class="btn small secondary" onclick="goldPurchase('${g.id}')">+ Beli emas</button><button class="btn small secondary" onclick="goldSale('${g.id}')">Jual emas</button><button class="btn small secondary" onclick="goldSnapshot('${g.id}')">Sinkron gram Tring</button><button class="btn small secondary" onclick="goldUpdatePrice('${g.id}')">Input harga manual</button><button class="btn small secondary" onclick="goldFetchPrice('${g.id}',true)">Cek harga otomatis</button></div><div class="actions" style="margin-top:6px"><button class="btn small ghost" onclick="configureGoldFeed()">Set sumber otomatis</button></div><div class="notice" style="margin-top:8px">Nilai adalah estimasi kotor berdasarkan harga buyback yang terakhir kamu masukkan, bukan harga transaksi yang dijamin. Cek harga aktual di Tring sebelum menjual.</div><div class="notice"><a href="https://pegadaian.co.id/harga-emas" target="_blank" rel="noopener">Buka harga emas resmi Pegadaian ↗</a></div></div>`:`<div class="actions" style="margin:8px 0"><button class="btn small secondary" onclick="enableGoldTracking('${g.id}')">Aktifkan tracking emas</button></div>`;return `<div class="item"><div class="row"><b>${esc(g.name)}</b><span class="pill">${pct.toFixed(0)}%</span></div><div class="bar"><span style="width:${pct}%"></span></div><div class="row muted" style="font-size:11px;margin-top:6px"><span>${rupiah(g.saved)} terkumpul</span><span>Target ${rupiah(g.target)}</span></div><div class="notice">Akun: ${esc(account?.name||'Belum dihubungkan')}</div>${profilePanel}${goldPanel}<div class="actions" style="margin-top:8px"><button class="btn small secondary" onclick="contribute('${g.id}')">Tambah tabungan</button>${!profile?`<button class="btn small secondary" onclick="editAssetProfile('${g.id}')">Atur jenis aset</button>`:''}<button class="btn small secondary" onclick="editGoal('${g.id}')">Ubah</button><button class="btn small danger" onclick="removeGoal('${g.id}')">Hapus</button></div></div>`}
function renderGoals(){let emergency=data.goals.find(g=>g.emergency);document.getElementById('emergencyCard').innerHTML=`<b>🛟 Dana darurat</b><p class="notice">Saran target umum: 3–6 kali pengeluaran bulanan. Sesuaikan dengan kondisi pribadi.</p>${emergency?goalHtml(emergency):'<button class="btn" onclick="createEmergency()">Buat target dana darurat</button>'}`;document.getElementById('goalList').innerHTML=data.goals.map(g=>`<div class="card">${goalHtml(g)}</div>`).join('')||'<div class="card empty">Buat tujuan seperti dana darurat, liburan, atau pendidikan.</div>';let hist=[...(data.goalHistory||[])].sort((a,b)=>b.at.localeCompare(a.at));document.getElementById('goalHistory').innerHTML=hist.length?hist.slice(0,100).map(h=>`<div class="item"><div class="row"><b>${esc(h.goalName||'Goal')}</b><b>${h.kind==='add'?'+':'−'}${rupiah(h.amount||0)}</b></div><div class="notice">${new Date(h.at).toLocaleString()} • ${esc(data.accounts.find(a=>a.id===h.accountId)?.name||h.accountName||'Akun tidak ditentukan')} • ${h.kind==='add'?'Penambahan tabungan':'Penggunaan tabungan'}</div>${h.note?`<div class="muted">${esc(h.note)}</div>`:''}</div>`).join(''):'<div class="empty">Belum ada riwayat tabungan.</div>';renderGoldHistory()}

function renderGoldHistory(){let goldHist=data.goals.flatMap(g=>(g.goldTracking?.history||[]).map(h=>({...h,goalName:g.name}))).sort((a,b)=>b.at.localeCompare(a.at));let el=document.getElementById('goalHistory');if(!el||!goldHist.length)return;el.innerHTML+='<hr><b>Riwayat investasi emas</b>'+goldHist.slice(0,100).map(h=>`<div class=\"item\"><div class=\"row\"><b>${esc(h.goalName)} • ${esc(h.action)}</b><span class=\"notice\">${new Date(h.at).toLocaleString()}</span></div><div class=\"notice\">${h.grams!==undefined?Number(h.grams).toLocaleString('id-ID',{maximumFractionDigits:6})+' gram • ':''}${h.cost!==undefined?rupiah(h.cost)+' • ':''}${h.proceeds!==undefined?'Hasil jual '+rupiah(h.proceeds)+' • ':''}${h.realizedProfit!==undefined?'Laba/rugi '+rupiah(h.realizedProfit)+' • ':''}${h.pricePerGram!==undefined?'Harga '+rupiah(h.pricePerGram)+'/gr':''}</div>${h.note?`<div class=\"notice\">${esc(h.note)}</div>`:''}</div>`).join('')}
function allocationLog(action,fund,detail,before=null,after=null){
 if(!Array.isArray(data.allocationHistory))data.allocationHistory=[];
 data.allocationHistory.unshift({id:uid(),at:new Date().toISOString(),action,fund,detail,before,after});
 data.allocationHistory=data.allocationHistory.slice(0,300);
}
function addStandardBudgetCategories(){
 const names=['Keluarga','Dana Darurat','Investasi','Tabungan'];
 let added=[];
 names.forEach(name=>{if(!categoryBudgetFor(name)){data.categoryBudgets.push({id:uid(),category:name,amount:0,autoCreated:false,systemCategory:true});added.push(name)}});
 if(added.length)budgetLog('create','category-budget','Kategori utama ditambahkan: '+added.join(', '),null,added.map(category=>({category,amount:0})));
 save();
}
function reallocateCategoryBudgets(){
 const rows=data.categoryBudgets;
 if(!rows.length)return alert('Belum ada kategori anggaran.');
 const before=rows.map(b=>({category:b.category,amount:Number(b.amount)||0}));
 let changed=[];
 for(const b of rows){
   const value=prompt(`Atur budget kategori "${b.category}" (Rp). Isi 0 jika belum dialokasikan:`,formatNominal(b.amount||0));
   if(value===null)return;
   const amount=parseNominal(value);
   if(!Number.isFinite(amount)||amount<0)return alert('Nominal tidak valid. Tidak ada perubahan yang disimpan.');
   changed.push({id:b.id,category:b.category,amount});
 }
 const total=changed.reduce((s,x)=>s+x.amount,0),cap=Number(data.budget)||0;
 if(cap>0&&total>cap&&!confirm(`Total kategori ${rupiah(total)} melebihi monthly budget ${rupiah(cap)}. Tetap simpan alokasi ini?`))return;
 changed.forEach(x=>{const b=rows.find(y=>y.id===x.id);b.amount=x.amount});
 budgetLog('manual-reallocation','category-allocation','Seluruh alokasi kategori ditinjau dan diperbarui secara manual.',before,changed.map(({category,amount})=>({category,amount})));
 save();
}
function renderPlanning(){let t=totals();document.getElementById('categoryBudgets').innerHTML=data.categoryBudgets.length?data.categoryBudgets.map(b=>{let used=data.tx.filter(x=>x.type==='expense'&&x.date.startsWith(month())&&x.category===b.category).reduce((s,x)=>s+Number(x.amount),0),p=Number(b.amount)>0?Math.min(100,used/b.amount*100):0;return `<div class="item"><div class="row"><b>${esc(b.category)}</b><span>${rupiah(used)} / ${ (Number(b.amount)||0)>0?rupiah(b.amount):'Belum diatur'}</span></div><div class="bar"><span style="width:${p}%"></span></div><div class="row progress"><span>${(Number(b.amount)||0)>0?p.toFixed(0)+'% terpakai':'Perlu atur batas'}</span><div class="budget-actions"><button class="btn small secondary" onclick="editCategoryBudget('${b.id}')">Ubah</button><button class="btn small danger" onclick="removeCategoryBudget('${b.id}')">Hapus</button></div></div></div>`}).join(''):'<div class="empty">Belum ada anggaran kategori.</div>';document.getElementById('budgetView').innerHTML=data.budget?`<div class="row"><b>Batas pengeluaran bulanan</b><b>${rupiah(data.budget)}</b></div><div class="bar"><span style="width:${Math.min(100,t.out/data.budget*100)}%"></span></div><p class="notice">${rupiah(t.out)} terpakai • ${rupiah(data.budget-t.out)} tersisa</p>`:'Belum ada anggaran umum.';document.getElementById('budgetAllocationNote').innerHTML=data.budget?`Alokasi kategori: ${rupiah(categoryBudgetTotal())} dari monthly budget ${rupiah(data.budget)}. Sisa yang belum dialokasikan: ${rupiah(monthlyBudgetRemaining())}. Monthly budget tetap menjadi batas keseluruhan pengeluaran.`:'Atur monthly budget untuk melihat sisa alokasi kategori. Kategori baru akan otomatis tercatat, lalu batasnya dapat diatur kapan saja.';
document.getElementById('budgetHistory').innerHTML=(data.budgetHistory||[]).length?data.budgetHistory.slice(0,30).map(h=>`<div class="item"><b>${esc(h.detail||h.action)}</b><div class="notice">${new Date(h.at).toLocaleString()} • ${esc(h.entity||'Budget')} • ${esc(h.action||'change')}</div>${h.before||h.after?`<div class="muted" style="font-size:11px">${h.before?`Sebelum: ${esc(JSON.stringify(h.before))}`:''}${h.after?` • Sesudah: ${esc(JSON.stringify(h.after))}`:''}</div>`:''}</div>`).join(''):'<div class="empty">Belum ada riwayat perubahan anggaran.</div>';
document.getElementById('recurringList').innerHTML=data.recurring.map(r=>`<div class="item row"><div><b>${esc(r.name)}</b><div class="notice">${esc(r.category)} • ${r.day} tiap bulan • ${r.active?'Aktif':'Nonaktif'}</div></div><div style="text-align:right"><b>${rupiah(r.amount)}</b><div class="actions"><button class="btn small secondary" onclick="editRecurring('${r.id}')">Ubah</button><button class="btn small secondary" onclick="toggleRecurring('${r.id}')">${r.active?'Jeda':'Aktifkan'}</button><button class="btn small danger" onclick="deleteRecurring('${r.id}')">Hapus</button></div></div></div>`).join('')||'<div class="empty">Belum ada jadwal tagihan/rutin.</div>';document.getElementById('debtList').innerHTML=data.debts.map(d=>{let pays=data.tx.filter(t=>t.debtId===d.id).sort(txSortDesc);return `<div class="item"><div class="row"><b>${esc(d.name)}</b><span class="tag">Sisa ${rupiah(d.remaining)}</span></div><div class="notice">Awal ${rupiah(d.total)} • Cicilan ${rupiah(d.installment)} / bulan • Jatuh tempo tanggal ${d.due||'-'}</div><div class="actions"><button class="btn small secondary" onclick="editDebt('${d.id}')">Ubah</button><button class="btn small" onclick="payDebt('${d.id}')">Catat pembayaran</button><button class="btn small danger" onclick="deleteDebt('${d.id}')">Hapus</button></div><div class="notice" style="margin-top:9px"><b>Riwayat pembayaran (${pays.length})</b></div>${pays.length?pays.map(t=>`<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><div><b>${t.date}${t.time?' • '+esc(t.time):''}</b><div class="muted" style="font-size:11px">Sumber: ${esc(data.accounts.find(a=>a.id===t.account)?.name||'Akun dihapus')}</div></div><b class="negative">−${rupiah(t.amount)}</b></div>`).join(''):'<div class="muted" style="font-size:11px">Belum ada pembayaran.</div>'}</div>`}).join('')||'<div class="empty">Belum ada utang/cicilan tercatat.</div>';document.getElementById('assetList').innerHTML=data.assets.map(a=>`<div class="item"><div class="row"><div><b>${esc(a.name)}</b><div class="muted">${a.kind==='asset'?'Aset':'Kewajiban'}</div></div><b>${rupiah(a.amount)}</b></div><div class="actions" style="justify-content:flex-end;margin-top:8px"><button class="btn small secondary" onclick="editAsset('${a.id}')">Ubah</button><button class="btn small danger" onclick="removeAsset('${a.id}')">Hapus</button></div></div>`).join('')||'<div class="empty">Belum ada aset atau kewajiban lain.</div>';}
function renderInsights(){let t=totals(),by={};data.tx.filter(x=>x.type==='expense'&&x.date.startsWith(month())).forEach(x=>by[x.category]=(by[x.category]||0)+Number(x.amount));let top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],savings=t.inc-t.out,alerts=[];if(t.inc===0&&t.out>0)alerts.push('Belum ada pemasukan tercatat bulan ini.');if(t.inc>0)alerts.push(`Rasio tabungan bulan ini: ${(savings/t.inc*100).toFixed(1)}% dari pemasukan.`);if(top)alerts.push(`Kategori pengeluaran terbesar: ${top[0]} (${rupiah(top[1])}).`);data.categoryBudgets.forEach(b=>{let used=by[b.category]||0;if(used>=b.amount)alerts.push(`Anggaran ${b.category} sudah terlampaui.`);else if(used>=b.amount*.8)alerts.push(`Anggaran ${b.category} sudah terpakai lebih dari 80%.`)});document.getElementById('insights').innerHTML=(alerts.length?alerts:['Catat transaksi untuk mendapatkan analisis otomatis.']).map(x=>`<div class="item">• ${esc(x)}</div>`).join('')+`<div class="row" style="margin-top:9px"><span>Arus kas bulan ini</span><b class="${savings>=0?'positive':'negative'}">${rupiah(savings)}</b></div>`;let vals=[];for(let i=5;i>=0;i--){let d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);let m=d.toISOString().slice(0,7),v=data.tx.filter(x=>x.type==='expense'&&x.date.startsWith(m)).reduce((s,x)=>s+Number(x.amount),0);vals.push({m,v})}let max=Math.max(1,...vals.map(x=>x.v));document.getElementById('trendChart').innerHTML=vals.map(x=>`<div class="chartcol"><div class="chartbar" style="height:${Math.max(3,x.v/max*90)}px"></div>${x.m.slice(5)}</div>`).join('')}

function budgetLog(action,entity,detail,before=null,after=null){
 if(!Array.isArray(data.budgetHistory))data.budgetHistory=[];
 data.budgetHistory.unshift({id:uid(),at:new Date().toISOString(),action,entity,detail,before,after});
 data.budgetHistory=data.budgetHistory.slice(0,250);
}
function categoryBudgetFor(category){
 return data.categoryBudgets.find(b=>String(b.category||'').trim().toLowerCase()===String(category||'').trim().toLowerCase());
}
function ensureCategoryBudget(category,source='Transaksi'){
 const name=String(category||'Lainnya').trim()||'Lainnya';
 let found=categoryBudgetFor(name);
 if(found)return found;
 const created={id:uid(),category:name,amount:0,autoCreated:true,createdAt:new Date().toISOString()};
 data.categoryBudgets.push(created);
 budgetLog('auto-create','category',`Kategori "${name}" otomatis ditambahkan dari ${source}. Batas anggaran belum ditetapkan.`,null,{category:name,amount:0});
 return created;
}
function categoryBudgetTotal(){return data.categoryBudgets.reduce((s,b)=>s+Math.max(0,Number(b.amount)||0),0)}
function monthlyBudgetRemaining(){return Math.max(0,(Number(data.budget)||0)-categoryBudgetTotal())}
function showBudgetImpact(item,oldTx=null){
 const monthKey=month();
 const monthTotal=data.tx.filter(t=>t.type==='expense'&&t.date.startsWith(monthKey)&&t.id!==oldTx?.id).reduce((s,t)=>s+Number(t.amount||0),0);
 const projectedMonth=monthTotal+(item.type==='expense'&&item.date.startsWith(monthKey)?Number(item.amount||0):0);
 const cat=categoryBudgetFor(item.category);
 const catUsed=data.tx.filter(t=>t.type==='expense'&&t.date.startsWith(monthKey)&&t.category===item.category&&t.id!==oldTx?.id).reduce((s,t)=>s+Number(t.amount||0),0);
 const projectedCat=catUsed+(item.type==='expense'&&item.date.startsWith(monthKey)?Number(item.amount||0):0);
 const cap=Number(data.budget)||0,catLimit=Number(cat?.amount)||0,lines=[];
 if(item.type==='expense'&&cap>0&&projectedMonth>cap)lines.push(`Pengeluaran bulan ini akan menjadi ${rupiah(projectedMonth)}, melewati monthly budget ${rupiah(cap)}.`);
 if(item.type==='expense'&&cat&&catLimit>0&&projectedCat>catLimit)lines.push(`Kategori "${item.category}" akan melewati batas ${rupiah(catLimit)}.`);
 return lines;
}
function openForm(t){document.getElementById('txForm').reset();document.getElementById('txId').value=t?.id||'';document.getElementById('formTitle').textContent=t?'Edit transaksi':'Tambah transaksi';document.getElementById('txType').value=t?.type||'expense';document.getElementById('txAmount').value=t?formatNominal(t.amount):'';document.getElementById('txNote').value=t?.note||'';document.getElementById('txDate').value=t?.date||today();document.getElementById('txTime').value=t?.time||new Date().toTimeString().slice(0,5);document.getElementById('txAccount').innerHTML=data.accounts.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('');document.getElementById('txAccount').value=t?.account||data.accounts[0]?.id;fillCats(t?.category);txDialog.showModal()}function fillCats(selected){let cats=txType.value==='income'?['Gaji','Bonus','Usaha','Investasi','Hadiah','Lainnya']:['Makanan','Transportasi','Tagihan','Belanja','Kesehatan','Hiburan','Pendidikan','Rumah tangga','Cicilan','Perawatan diri','Lainnya'];txCategory.innerHTML=cats.map(c=>`<option>${c}</option>`).join('');if(selected&&!cats.includes(selected))txCategory.add(new Option(selected,selected));if(selected)txCategory.value=selected}txType.addEventListener('change',()=>fillCats());txForm.addEventListener('submit',e=>{
 e.preventDefault();
 let id=txId.value,amount=parseNominal(txAmount.value),oldExisting=id?data.tx.find(x=>x.id===id):null,item={id:id||uid(),type:txType.value,amount,note:txNote.value.trim(),date:txDate.value,time:txTime.value||'00:00',account:txAccount.value,category:txCategory.value,createdAt:oldExisting?.createdAt||new Date().toISOString()};
 if(!(amount>0))return alert('Nominal transaksi harus lebih dari 0.');
 const oldTx=id?data.tx.find(x=>x.id===id):null;
 if(item.type==='expense'){
   const warnings=showBudgetImpact(item,oldTx);
   if(warnings.length&&!confirm(warnings.join('\n\n')+'\n\nSimpan transaksi tetap? Anggaran bulanan dan kategori tidak akan diubah otomatis.'))return;
   if(!categoryBudgetFor(item.category))ensureCategoryBudget(item.category,'input transaksi');
 }
 if(id)data.tx=data.tx.map(x=>x.id===id?item:x);else data.tx.push(item);
 txDialog.close();save();
});function editTx(id){openForm(data.tx.find(t=>t.id===id))}function deleteTx(id){if(confirm('Hapus transaksi ini?')){data.tx=data.tx.filter(t=>t.id!==id);save()}}
function addAccount(){let name=prompt('Nama akun baru:');if(!name)return;let opening=parseNominal(prompt('Saldo awal akun (Rp):','0'));data.accounts.push({id:uid(),name:name.trim(),opening:isFinite(opening)?opening:0});save()}function editAccount(id){let a=data.accounts.find(x=>x.id===id);if(!a)return;let name=prompt('Ubah nama akun:',a.name);if(name===null)return;if(!name.trim())return alert('Nama akun tidak boleh kosong.');let openingText=prompt('Ubah nominal saldo awal akun (Rp):',String(Number(a.opening)||0));if(openingText===null)return;let normalized=openingText.replace(/[^0-9-]/g,'');let opening=Number(normalized);if(!Number.isFinite(opening)||opening<0)return alert('Nominal saldo awal tidak valid. Masukkan angka 0 atau lebih.');a.name=name.trim();a.opening=opening;save();alert('Nama dan saldo awal akun berhasil diperbarui. Saldo akhir akan dihitung ulang dari transaksi dan transfer yang tercatat.')}function deleteAccount(id){let a=data.accounts.find(x=>x.id===id);if(data.accounts.length<=1)return alert('Minimal harus ada satu akun.');if(data.tx.some(t=>t.account===id)||(data.transfers||[]).some(t=>t.from===id||t.to===id))return alert('Akun masih memiliki transaksi/transfer. Pindahkan atau hapus riwayat terkait terlebih dahulu.');if(accountBalance(id)!==0)return alert('Saldo akun harus Rp0 sebelum dihapus.');if(confirm(`Hapus akun ${a.name}?`)){data.accounts=data.accounts.filter(x=>x.id!==id);save()}}
function transferMoney(){if(data.accounts.length<2)return alert('Tambahkan minimal dua akun.');let menu=data.accounts.map((a,i)=>(i+1)+'. '+a.name+' — saldo '+rupiah(accountBalance(a.id))).join('\n');let fi=Number(prompt('Pilih nomor akun sumber:\n'+menu,'1'))-1;if(!Number.isInteger(fi)||!data.accounts[fi])return;let ti=Number(prompt('Pilih nomor akun tujuan:\n'+menu,data.accounts.findIndex((a,i)=>i!==fi)+1))-1;if(!Number.isInteger(ti)||!data.accounts[ti]||ti===fi)return alert('Akun tujuan tidak valid.');let amount=parseNominal(prompt('Nominal transfer (Rp):','100.000'));if(!(amount>0)||amount>accountBalance(data.accounts[fi].id))return alert('Nominal tidak valid atau saldo tidak cukup.');let date=prompt('Tanggal transfer (YYYY-MM-DD):',today());if(!date)return;data.transfers.push({id:uid(),from:data.accounts[fi].id,to:data.accounts[ti].id,amount,date});save();alert('Transfer internal tercatat. Tidak dihitung sebagai pemasukan/pengeluaran.')}
function goalAccountPrompt(currentId=null){if(!data.accounts.length)return null;let menu=data.accounts.map((a,i)=>`${i+1}. ${a.name} — ${rupiah(accountBalance(a.id))}`).join('\n');let current=Math.max(0,data.accounts.findIndex(a=>a.id===currentId));let n=Number(prompt('Pilih akun tempat tabungan goal ini disimpan:\n'+menu,String(current+1)));return Number.isInteger(n)&&n>=1&&n<=data.accounts.length?data.accounts[n-1].id:null}
function addGoal(){let name=prompt('Nama tujuan tabungan:');if(!name)return;let target=parseNominal(prompt('Target dana (Rp):','1.000.000'));if(!(target>0))return alert('Target harus lebih dari 0.');let accountId=goalAccountPrompt();if(!accountId)return;let saved=parseNominal(prompt('Dana terkumpul saat ini (Rp):','0'));if(saved<0)return alert('Nominal dana tidak valid.');let g={id:uid(),name:name.trim(),target,saved:0,accountId};if(/umroh/i.test(g.name))g.assetProfile={assetType:'fixed_deposit',institution:'BPR',principal:0,currentValue:0,interest:0,tax:0,fees:0,penalty:0,netWithdrawalValue:0,maturityDate:'',rate:null,updatedAt:null,snapshots:[],reconciliations:[]};data.goals.push(g);if(saved>0){g.saved=saved;data.goalHistory.push({id:uid(),goalId:g.id,goalName:g.name,kind:'add',amount:saved,accountId,at:new Date().toISOString(),note:'Saldo awal saat goal dibuat'});}save()}
function createEmergency(){let n=parseNominal(prompt('Target dana darurat (Rp):','10.000.000'));if(!(n>0))return;let accountId=goalAccountPrompt();if(!accountId)return;let g={id:uid(),name:'Dana Darurat',target:n,saved:0,accountId,emergency:true,assetProfile:{assetType:'fixed_deposit',institution:'Bank Jago',principal:0,currentValue:0,interest:0,tax:0,fees:0,penalty:0,netWithdrawalValue:0,maturityDate:'',rate:null,updatedAt:null,snapshots:[],reconciliations:[]}};data.goals.push(g);save()}
function editGoal(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let name=prompt('Nama tujuan:',g.name);if(name===null)return;if(!name.trim())return alert('Nama tujuan tidak boleh kosong.');let target=parseNominal(prompt('Target dana (Rp):',formatNominal(g.target)));if(!(target>0))return alert('Target harus lebih dari 0.');let accountId=goalAccountPrompt(g.accountId);if(!accountId)return;g.name=name.trim();g.target=target;g.accountId=accountId;save();alert('Tujuan berhasil diperbarui.')}
function contribute(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let accountId=goalAccountPrompt(g.accountId);if(!accountId)return;let n=parseNominal(prompt('Nominal tambahan tabungan (Rp):','100.000'));if(!(n>0))return;let note=prompt('Catatan (opsional):','');g.saved=(Number(g.saved)||0)+n;g.accountId=accountId;if(!Array.isArray(data.goalHistory))data.goalHistory=[];data.goalHistory.push({id:uid(),goalId:g.id,goalName:g.name,kind:'add',amount:n,accountId,at:new Date().toISOString(),note:note||''});save()}
// V4.23 Multi-Asset Goal Tracking: valuation snapshots are separate from contribution ledger.
function ensureAssetProfile(g){if(!g.assetProfile)g.assetProfile={assetType:'manual',institution:'',principal:Number(g.saved)||0,currentValue:Number(g.saved)||0,interest:0,tax:0,fees:0,penalty:0,netWithdrawalValue:Number(g.saved)||0,maturityDate:'',rate:null,updatedAt:null,snapshots:[],reconciliations:[]};let p=g.assetProfile;if(!Array.isArray(p.snapshots))p.snapshots=[];if(!Array.isArray(p.reconciliations))p.reconciliations=[];return p}
function editAssetProfile(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let p=ensureAssetProfile(g);let types=['fixed_deposit','savings','market_value','manual'];let menu='1. Deposito\n2. Tabungan\n3. Nilai pasar\n4. Manual';let cur=Math.max(0,types.indexOf(p.assetType));let n=Number(prompt('Jenis aset:\n'+menu,String(cur+1)));if(!Number.isInteger(n)||n<1||n>4)return;p.assetType=types[n-1];p.institution=prompt('Nama lembaga/produk:',p.institution|| (g.emergency?'Bank Jago':'BPR'))??p.institution;let principal=parseNominal(prompt('Total modal/setoran (Rp):',formatNominal(p.principal??g.saved??0)));if(!(principal>=0))return alert('Modal tidak valid.');p.principal=principal;let rate=prompt('Suku bunga tahunan (%) (opsional):',p.rate??'');if(rate===null)return;p.rate=rate.trim()===''?null:Number(rate.replace(',','.'));if(p.rate!==null&&!Number.isFinite(p.rate))return alert('Suku bunga tidak valid.');let maturity=prompt('Tanggal jatuh tempo YYYY-MM-DD (kosongkan jika tidak ada):',p.maturityDate||'');if(maturity===null)return;p.maturityDate=maturity.trim();p.updatedAt=new Date().toISOString();save()}
function recordAssetSnapshot(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let p=ensureAssetProfile(g);let current=parseNominal(prompt('Nilai saldo/nominal deposito saat ini (Rp), sesuai laporan lembaga:',formatNominal(p.currentValue||0)));if(!(current>=0))return alert('Nilai tidak valid.');let interest=parseNominal(prompt('Akumulasi bunga/bonus (Rp):',formatNominal(p.interest||0)));if(!(interest>=0))return;let tax=parseNominal(prompt('Pajak bunga (Rp):',formatNominal(p.tax||0)));if(!(tax>=0))return;let fees=parseNominal(prompt('Biaya administrasi/biaya lain (Rp):',formatNominal(p.fees||0)));if(!(fees>=0))return;let penalty=parseNominal(prompt('Estimasi penalti pencairan awal (Rp):',formatNominal(p.penalty||0)));if(!(penalty>=0))return;let net=Math.max(0,current-tax-fees-penalty);let before=p.currentValue;p.currentValue=current;p.interest=interest;p.tax=tax;p.fees=fees;p.penalty=penalty;p.netWithdrawalValue=net;p.updatedAt=new Date().toISOString();p.snapshots.unshift({id:uid(),at:p.updatedAt,source:'manual',currentValue:current,interest,tax,fees,penalty,netWithdrawalValue:net,before});p.snapshots=p.snapshots.slice(0,250);save()}
function reconcileGoal(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let p=ensureAssetProfile(g);let provider=parseNominal(prompt('Saldo/nilai menurut lembaga (Rp):',formatNominal(p.currentValue||0)));if(!(provider>=0))return;let app=Number(p.currentValue)||0,diff=provider-app;let note=prompt('Catatan rekonsiliasi (opsional):','');if(note===null)return;p.reconciliations.unshift({id:uid(),at:new Date().toISOString(),appValue:app,providerValue:provider,difference:diff,note});p.reconciliations=p.reconciliations.slice(0,100);if(confirm('Selisih '+rupiah(diff)+'. Terapkan nilai lembaga sebagai nilai terbaru?')){p.currentValue=provider;p.netWithdrawalValue=Math.max(0,provider-(Number(p.tax)||0)-(Number(p.fees)||0)-(Number(p.penalty)||0));p.updatedAt=new Date().toISOString();p.snapshots.unshift({id:uid(),at:p.updatedAt,source:'reconciliation',currentValue:provider,netWithdrawalValue:p.netWithdrawalValue});}save()}
function importGoalStatement(id){let g=data.goals.find(x=>x.id===id);if(!g)return;let p=ensureAssetProfile(g);let input=document.createElement('input');input.type='file';input.accept='.csv,text/csv';input.onchange=()=>{let f=input.files?.[0];if(!f)return;let reader=new FileReader();reader.onload=()=>{try{let lines=String(reader.result).split(/\r?\n/).filter(Boolean);if(lines.length<2)throw Error('CSV kosong');let headers=lines[0].split(',').map(x=>x.trim().toLowerCase());let ix=headers.findIndex(x=>['saldo','balance','nilai','currentvalue','nilai_saldo'].includes(x));if(ix<0)throw Error('Kolom saldo tidak ditemukan. Gunakan header: tanggal,saldo');let row=lines[lines.length-1].split(',');let raw=(row[ix]||'').replace(/[".\s]/g,'').replace(',','.');let val=Number(raw);if(!Number.isFinite(val)||val<0)throw Error('Nilai saldo pada baris terakhir tidak valid');let before=p.currentValue;p.currentValue=val;p.netWithdrawalValue=Math.max(0,val-(Number(p.tax)||0)-(Number(p.fees)||0)-(Number(p.penalty)||0));p.updatedAt=new Date().toISOString();p.snapshots.unshift({id:uid(),at:p.updatedAt,source:'csv',currentValue:val,netWithdrawalValue:p.netWithdrawalValue,before,fileName:f.name});p.snapshots=p.snapshots.slice(0,250);save();alert('Snapshot CSV berhasil diimpor. Periksa kembali nilainya dengan laporan asli.')}catch(e){alert('Impor gagal: '+e.message)}};reader.readAsText(f)};input.click()}
function enableGoldTracking(id){let g=data.goals.find(x=>x.id===id);if(!g)return;if(!confirm('Aktifkan pencatatan Tabungan Emas Pegadaian untuk goal “'+g.name+'”?'))return;g.goldTracking={grams:0,costBasis:0,buybackPrice:0,priceUpdatedAt:null,priceSource:'Belum diisi',history:[]};goldLog(g,'Aktivasi tracking emas',{note:'Tracking Tabungan Emas Pegadaian diaktifkan'});save()}
function goldLog(g,action,detail){if(!g.goldTracking)g.goldTracking={grams:0,costBasis:0,buybackPrice:0,history:[]};if(!Array.isArray(g.goldTracking.history))g.goldTracking.history=[];g.goldTracking.history.unshift({id:uid(),at:new Date().toISOString(),action,...detail});g.goldTracking.history=g.goldTracking.history.slice(0,300)}
function goldPurchase(id){let g=data.goals.find(x=>x.id===id),z=g?.goldTracking;if(!z)return;let grams=Number(String(prompt('Jumlah emas yang dibeli (gram):','0,01')||'').replace(',','.'));if(!(grams>0))return alert('Gramasi tidak valid.');let cost=parseNominal(prompt('Total uang pembelian (Rp):','100.000'));if(!(cost>0))return alert('Nominal pembelian tidak valid.');let date=prompt('Tanggal transaksi (YYYY-MM-DD):',today());if(!date)return;let before={grams:z.grams,costBasis:z.costBasis};z.grams=Number(z.grams||0)+grams;z.costBasis=Number(z.costBasis||0)+cost;goldLog(g,'Pembelian',{grams,cost,date,before,after:{grams:z.grams,costBasis:z.costBasis},note:'Pembelian dicatat manual berdasarkan transaksi Tring'});save()}
function goldSale(id){let g=data.goals.find(x=>x.id===id),z=g?.goldTracking;if(!z)return;let grams=Number(String(prompt('Jumlah emas yang dijual (gram):','0,01')||'').replace(',','.'));if(!(grams>0)||grams>Number(z.grams||0))return alert('Gramasi penjualan tidak valid atau melebihi saldo.');let proceeds=parseNominal(prompt('Hasil penjualan bersih (Rp), sesuai Tring:','0'));if(!(proceeds>=0))return;let avg=Number(z.grams)>0?Number(z.costBasis||0)/Number(z.grams):0,before={grams:z.grams,costBasis:z.costBasis},basis=avg*grams;z.grams=Math.max(0,Number(z.grams)-grams);z.costBasis=Math.max(0,Number(z.costBasis||0)-basis);goldLog(g,'Penjualan',{grams,proceeds,costRemoved:basis,realizedProfit:proceeds-basis,before,after:{grams:z.grams,costBasis:z.costBasis},note:'Hasil penjualan dicatat sesuai nilai bersih yang tampil di Tring'});save()}
function goldSnapshot(id){let g=data.goals.find(x=>x.id===id),z=g?.goldTracking;if(!z)return;let grams=Number(String(prompt('Masukkan saldo gram terbaru persis seperti di Tring:',String(z.grams||0).replace('.',','))||'').replace(',','.'));if(!(grams>=0))return alert('Saldo gram tidak valid.');let costText=prompt('Total modal pembelian kumulatif (Rp). Biarkan angka saat ini jika belum ingin mengubah:',formatNominal(z.costBasis||0));if(costText===null)return;let cost=parseNominal(costText);if(!(cost>=0))return alert('Total modal tidak valid.');let before={grams:z.grams,costBasis:z.costBasis};z.grams=grams;z.costBasis=cost;goldLog(g,'Sinkronisasi saldo Tring',{before,after:{grams,costBasis:cost},note:'Saldo gram dan modal direkonsiliasi dari snapshot Tring'});save()}
const GOLD_AUTO_INTERVAL=60*60*1000,GOLD_FEED_KEY='mfl_v422_gold_feed_url';
function goldFeedUrl(){return localStorage.getItem(GOLD_FEED_KEY)||''}
function goldAutoStatusText(g){let cfg=goldFeedUrl(),last=g?.autoPriceCheckedAt,err=g?.autoPriceError;if(!cfg)return 'Pemeriksaan otomatis belum dikonfigurasi. Atur URL Worker Pegadaian terlebih dahulu; input manual tetap tersedia.';if(err)return 'Pemeriksaan otomatis terakhir gagal: '+esc(err)+' • Harga terakhir tetap dipakai.';return 'Pemeriksaan otomatis setiap 60 menit saat aplikasi aktif. '+(last?'Pemeriksaan terakhir: '+new Date(last).toLocaleString():'Belum pernah diperiksa')}
function configureGoldFeed(){let cur=goldFeedUrl(),u=prompt('Masukkan URL HTTPS Cloudflare Worker yang mengembalikan JSON harga Tabungan Emas Pegadaian. Kosongkan untuk menonaktifkan:',cur);if(u===null)return;u=u.trim();if(u&&!/^https:\/\//i.test(u))return alert('URL harus diawali https://');if(u)localStorage.setItem(GOLD_FEED_KEY,u);else localStorage.removeItem(GOLD_FEED_KEY);data.goals.forEach(g=>{if(g.goldTracking)g.goldTracking.autoPriceError='';});save();if(u){let g=data.goals.find(x=>x.goldTracking);if(g)goldFetchPrice(g.id,true)}}
function goldUpdatePrice(id){let g=data.goals.find(x=>x.id===id),z=g?.goldTracking;if(!z)return;let price=parseNominal(prompt('Masukkan harga jual kembali Tabungan Emas Pegadaian per gram (Rp) dari Tring:',formatNominal(z.buybackPrice||0)));if(!(price>0))return alert('Harga buyback harus lebih dari 0.');let before=z.buybackPrice||0;z.buybackPrice=price;z.priceUpdatedAt=new Date().toISOString();z.priceSource='Input manual dari Tring/Pegadaian';z.autoPriceError='';goldLog(g,'Pembaruan harga buyback manual',{before,after:price,pricePerGram:price,note:'Harga dimasukkan manual dari Tring/Pegadaian'});save()}
async function goldFetchPrice(id,force=false){let g=data.goals.find(x=>x.id===id),z=g?.goldTracking,url=goldFeedUrl();if(!g||!z)return;if(!url){if(force)alert('Sumber otomatis belum diatur. Tekan Set sumber otomatis dan masukkan URL Worker.');return}if(z.autoPriceFetching)return;z.autoPriceFetching=true;try{let res=await fetch(url,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'});if(!res.ok)throw new Error('Sumber harga merespons HTTP '+res.status);let d=await res.json();let price=Number(d.buybackPrice??d.sellPrice??d.sell??0);if(!(price>0)||!Number.isFinite(price))throw new Error('Data tidak memuat buybackPrice yang valid.');let source=String(d.source||'Pegadaian').slice(0,100);let updated=d.updatedAt?new Date(d.updatedAt):new Date();if(Number.isNaN(updated.getTime()))updated=new Date();let before=Number(z.buybackPrice)||0;z.buybackPrice=price;z.priceUpdatedAt=updated.toISOString();z.priceSource='Otomatis: '+source;z.autoPriceCheckedAt=new Date().toISOString();z.autoPriceError='';goldLog(g,'Pembaruan harga otomatis',{before,after:price,pricePerGram:price,note:'Harga diterima dari sumber otomatis '+source});}catch(e){z.autoPriceCheckedAt=new Date().toISOString();z.autoPriceError=String(e?.message||e).slice(0,180)}finally{z.autoPriceFetching=false;save()}}
function goldAutoCheckAll(force=false){let now=Date.now();data.goals.filter(g=>g.goldTracking).forEach(g=>{let last=Date.parse(g.goldTracking.autoPriceCheckedAt||'')||0;if(force||now-last>=GOLD_AUTO_INTERVAL)goldFetchPrice(g.id,force)})}
function goldAutoScheduler(){goldAutoCheckAll(false);setInterval(()=>{if(document.visibilityState==='visible')goldAutoCheckAll(false)},GOLD_AUTO_INTERVAL);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')goldAutoCheckAll(false)});window.addEventListener('focus',()=>goldAutoCheckAll(false))}
function removeGoal(id){let g=data.goals.find(x=>x.id===id);if(!g)return;if(confirm('Hapus tujuan ini? Riwayatnya tetap disimpan sebagai arsip.')){data.goals=data.goals.filter(x=>x.id!==id);save()}}
function setBudget(){
 let old=Number(data.budget)||0,n=parseNominal(prompt('Batas pengeluaran bulanan (Rp):',formatNominal(old)));
 if(!(n>=0))return;
 const allocated=categoryBudgetTotal();
 if(n>0&&allocated>n){
   const ratio=n/allocated;
   if(!confirm(`Total batas kategori saat ini ${rupiah(allocated)} melebihi monthly budget baru ${rupiah(n)}.\n\nSesuaikan semua batas kategori secara proporsional agar totalnya sama dengan monthly budget baru?`))return;
   const before=data.categoryBudgets.map(b=>({category:b.category,amount:Number(b.amount)||0}));
   let assigned=0;
   data.categoryBudgets.forEach((b,i)=>{let next=i===data.categoryBudgets.length-1?Math.max(0,n-assigned):Math.floor((Number(b.amount)||0)*ratio);b.amount=next;assigned+=next;});
   budgetLog('auto-adjust','category-allocation','Batas kategori disesuaikan proporsional mengikuti monthly budget.',before,data.categoryBudgets.map(b=>({category:b.category,amount:b.amount})));
 }
 data.budget=n;
 budgetLog('update','monthly-budget','Monthly budget diperbarui.',{amount:old},{amount:n});
 save();
}
function setCategoryBudget(){
 let category=prompt('Nama kategori (harus sama dengan kategori transaksi):');if(!category)return;
 category=category.trim();if(!category)return;
 let existing=categoryBudgetFor(category);
 let amount=parseNominal(prompt('Batas anggaran kategori (Rp):',formatNominal(existing?.amount||0)));
 if(!(amount>0))return alert('Batas anggaran harus lebih dari 0.');
 const totalWithout=categoryBudgetTotal()-(Number(existing?.amount)||0);
 const cap=Number(data.budget)||0;
 if(cap>0&&totalWithout+amount>cap&&!confirm(`Total alokasi kategori akan menjadi ${rupiah(totalWithout+amount)}, melebihi monthly budget ${rupiah(cap)}. Tetap simpan?`))return;
 if(existing){let before={category:existing.category,amount:existing.amount};existing.amount=amount;existing.autoCreated=false;budgetLog('update','category-budget',`Batas kategori "${category}" diubah.`,before,{category,amount});}
 else{let item={id:uid(),category,amount,autoCreated:false,createdAt:new Date().toISOString()};data.categoryBudgets.push(item);budgetLog('create','category-budget',`Anggaran kategori "${category}" dibuat.`,null,{category,amount});}
 save();
}
function editCategoryBudget(id){
 let b=data.categoryBudgets.find(x=>x.id===id);if(!b)return;
 let category=prompt('Ubah kategori:',b.category);if(category===null)return;
 let amount=parseNominal(prompt('Ubah batas anggaran (Rp):',formatNominal(b.amount)));
 if(!category.trim()||amount<0)return alert('Kategori dan nominal harus valid.');
 const totalWithout=categoryBudgetTotal()-(Number(b.amount)||0),cap=Number(data.budget)||0;
 if(cap>0&&totalWithout+amount>cap&&!confirm(`Total alokasi kategori akan menjadi ${rupiah(totalWithout+amount)}, melebihi monthly budget ${rupiah(cap)}. Tetap simpan?`))return;
 const before={category:b.category,amount:b.amount};
 b.category=category.trim();b.amount=amount;b.autoCreated=false;
 budgetLog('update','category-budget',`Detail anggaran kategori diperbarui.`,before,{category:b.category,amount:b.amount});
 save();
}
function removeCategoryBudget(id){
 let b=data.categoryBudgets.find(x=>x.id===id);if(!b)return;
 if(!confirm(`Hapus anggaran kategori "${b.category}"? Riwayat transaksi tidak akan dihapus.`))return;
 budgetLog('delete','category-budget',`Anggaran kategori "${b.category}" dihapus.`,{category:b.category,amount:b.amount},null);
 data.categoryBudgets=data.categoryBudgets.filter(x=>x.id!==id);save();
}
function addRecurring(){let name=prompt('Nama tagihan/transaksi rutin:');if(!name)return;let amount=parseNominal(prompt('Nominal (Rp):','100.000')),category=prompt('Kategori:','Tagihan'),day=Number(prompt('Tanggal jatuh tempo setiap bulan (1-31):','1'));if(amount>0&&day>=1&&day<=31){data.recurring.push({id:uid(),name,amount,category,day,active:true});save()}}function editRecurring(id){let r=data.recurring.find(x=>x.id===id);if(!r)return;let name=prompt('Nama jadwal:',r.name);if(name===null)return;let amount=parseNominal(prompt('Nominal baru (Rp):',formatNominal(r.amount)));if(!name.trim()||amount<=0)return alert('Nama dan nominal harus valid.');r.name=name.trim();r.amount=amount;save()}
function toggleRecurring(id){let r=data.recurring.find(x=>x.id===id);r.active=!r.active;save()}function deleteRecurring(id){if(confirm('Hapus jadwal ini?')){data.recurring=data.recurring.filter(x=>x.id!==id);save()}}
function addDebt(){let name=prompt('Nama utang/cicilan:');if(!name)return;let total=parseNominal(prompt('Total utang awal (Rp):','1.000.000')),remaining=parseNominal(prompt('Sisa utang saat ini (Rp):',formatNominal(total))),installment=parseNominal(prompt('Cicilan per bulan (Rp):','100.000')),due=Number(prompt('Tanggal jatuh tempo (1-31):','1'));if(total>0&&remaining>=0&&remaining<=total&&installment>0)data.debts.push({id:uid(),name,total,remaining,installment,due});save()}function editDebt(id){let d=data.debts.find(x=>x.id===id);if(!d)return;let name=prompt('Nama utang/cicilan:',d.name);if(name===null)return;let total=parseNominal(prompt('Total utang awal (Rp):',formatNominal(d.total)));let remaining=parseNominal(prompt('Sisa utang saat ini (Rp):',formatNominal(d.remaining)));let installment=parseNominal(prompt('Cicilan per bulan (Rp):',formatNominal(d.installment)));if(!name.trim()||total<=0||remaining<0||remaining>total||installment<=0)return alert('Periksa kembali nominal utang.');d.name=name.trim();d.total=total;d.remaining=remaining;d.installment=installment;save()}
function payDebt(id){let d=data.debts.find(x=>x.id===id);if(!d)return;let n=parseNominal(prompt('Nominal pembayaran (Rp):',formatNominal(d.installment)));if(!(n>0)||n>d.remaining)return alert('Nominal pembayaran tidak valid atau melebihi sisa utang.');let menu=data.accounts.map((a,i)=>(i+1)+'. '+a.name+' — saldo '+rupiah(accountBalance(a.id))).join('\n');let choice=Number(prompt('Pembayaran diambil dari akun mana?\n'+menu,'1'))-1;if(!Number.isInteger(choice)||!data.accounts[choice])return;let date=prompt('Tanggal pembayaran (YYYY-MM-DD):',today());if(!date)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return alert('Format tanggal harus YYYY-MM-DD.');let time=prompt('Waktu pembayaran (HH:MM):',new Date().toTimeString().slice(0,5));if(!time)return;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return alert('Format waktu harus HH:MM.');let note=prompt('Catatan pembayaran (opsional):','');if(note===null)return;let txId=uid();d.remaining-=n;data.tx.push({id:txId,type:'expense',amount:n,note:'Pembayaran '+d.name+(note.trim()?' — '+note.trim():''),date,time,account:data.accounts[choice].id,category:'Cicilan',debtId:d.id,createdAt:new Date().toISOString()});save();alert('Pembayaran tersimpan di riwayat utang dan riwayat transaksi sebagai pengeluaran. Sumber dana: '+data.accounts[choice].name+'.')}function deleteDebt(id){if(confirm('Hapus catatan utang ini?')){data.debts=data.debts.filter(x=>x.id!==id);save()}}
function addAsset(){let kind=prompt('Ketik "aset" atau "utang":','aset');if(!kind)return;let name=prompt('Nama item:');if(!name)return;let amount=parseNominal(prompt('Nilai (Rp):','0'));if(amount>0)data.assets.push({id:uid(),kind:kind.toLowerCase().startsWith('u')?'debt':'asset',name,amount});save()}function editAsset(id){let a=data.assets.find(x=>x.id===id);if(!a)return;let name=prompt('Nama item:',a.name);if(name===null)return;let amount=parseNominal(prompt('Nilai baru (Rp):',formatNominal(a.amount)));if(!name.trim()||amount<=0)return alert('Nama dan nominal harus valid.');a.name=name.trim();a.amount=amount;save()}
function removeAsset(id){if(confirm('Hapus item ini?')){data.assets=data.assets.filter(a=>a.id!==id);save()}}
function backup(){let blob=new Blob([JSON.stringify({app:'My Financial Life',version:'4.23.1',exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-financial-life-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}function restore(e){let f=e.target.files[0];if(!f)return;backup();let r=new FileReader();r.onload=()=>{try{let raw=JSON.parse(r.result),d=raw.data||raw;if(!Array.isArray(d.accounts)||!Array.isArray(d.tx))throw Error('Format backup tidak dikenali');if(!confirm('Pulihkan backup? Data yang sekarang akan diganti. Backup kondisi saat ini sudah diunduh.'))return;data={...defaults(),...d,categoryBudgets:d.categoryBudgets||[],recurring:d.recurring||[],debts:d.debts||[],transfers:d.transfers||[],budgetHistory:d.budgetHistory||[],goalHistory:d.goalHistory||[]};save();alert('Pemulihan selesai.')}catch(err){alert('File backup tidak valid atau rusak.')}};r.readAsText(f);e.target.value=''}function resetData(){if(confirm('Semua akun, transaksi, tujuan, anggaran, tagihan, dan utang akan dihapus. Ekspor backup dahulu. Lanjutkan?')){if(confirm('Konfirmasi terakhir: hapus seluruh data?')){data=defaults();save()}}}
function showPinEntry(){const el=document.getElementById('pinEntry');el.classList.remove('hide');document.getElementById('unlockPin').focus();document.getElementById('lockError').textContent=''}
// PIN hashing uses Web Crypto; device biometric uses a platform authenticator credential as a local unlock gate.
const secGet=()=>{try{return JSON.parse(localStorage.getItem(SEC)||'{}')}catch(e){return {}}};async function hashPin(pin,salt){let enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);let bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},key,256);return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('')}async function setupPin(){let p=prompt('Buat PIN 6–8 digit angka:');if(!/^\d{6,8}$/.test(p||''))return alert('PIN harus 6–8 digit angka.');let p2=prompt('Ulangi PIN:');if(p!==p2)return alert('PIN tidak sama.');let salt=uid();localStorage.setItem(SEC,JSON.stringify({...secGet(),salt,hash:await hashPin(p,salt)}));alert('PIN berhasil diatur. Aplikasi akan terkunci saat dibuka kembali.');renderSecurity()}function removePin(){if(!secGet().hash)return alert('PIN belum diatur.');if(!confirm('Nonaktifkan kunci PIN?'))return;localStorage.removeItem(SEC);renderSecurity()}function renderSecurity(){let s=secGet();document.getElementById('securityStatus').textContent=s.hash?'PIN aktif'+(s.bio?' • Biometrik telah didaftarkan':' • Biometrik belum diatur'):'PIN belum diaktifkan';document.getElementById('bioUnlock').classList.toggle('hide',!s.bio)}async function toggleBiometric(){if(!window.PublicKeyCredential||!navigator.credentials)return alert('Browser/perangkat ini tidak mendukung WebAuthn biometrik.');try{let challenge=crypto.getRandomValues(new Uint8Array(32)),id=crypto.getRandomValues(new Uint8Array(16));let cred=await navigator.credentials.create({publicKey:{challenge,rp:{name:'My Financial Life'},user:{id,name:'local-user',displayName:'My Financial Life'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000,attestation:'none'}});if(cred){let s=secGet();s.bio=Array.from(new Uint8Array(cred.rawId));localStorage.setItem(SEC,JSON.stringify(s));alert('Biometrik perangkat berhasil didaftarkan.');renderSecurity()}}catch(e){alert('Pendaftaran biometrik gagal/dibatalkan. Pastikan kunci layar atau sidik jari sudah aktif.') }}async function biometricUnlock(){let s=secGet();if(!s.bio)return;try{await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:new Uint8Array(s.bio)}],userVerification:'required',timeout:60000}});document.getElementById('lockScreen').classList.remove('show')}catch(e){document.getElementById('lockError').textContent='Verifikasi biometrik gagal.'}}async function unlock(){let p=document.getElementById('unlockPin').value,s=secGet();if(await hashPin(p,s.salt)===s.hash){document.getElementById('lockScreen').classList.remove('show');document.getElementById('unlockPin').value='';document.getElementById('lockError').textContent=''}else document.getElementById('lockError').textContent='PIN salah.'}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});document.getElementById('filterMonth').value=month();render();syncEyeIcons();applyLanguage();if(secGet().hash)document.getElementById('lockScreen').classList.add('show');goldAutoScheduler();
