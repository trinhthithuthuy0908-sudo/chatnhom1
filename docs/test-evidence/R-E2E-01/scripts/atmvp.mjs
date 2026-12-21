// AT-01..AT-06 (docs/11-test-cases.md mục 3.1.7) – 3 cửa sổ Chrome độc lập, chạy local
import { launch, win, shot, login, sleep, clk, URL } from './lib.mjs';
import { writeFileSync } from 'node:fs';

const b = await launch();
const W1 = await win(b, 'W1'), W2 = await win(b, 'W2'), W3 = await win(b, 'W3');
const txt = async (p) => await p.locator('body').innerText();
const res = [];
const ok = (s, c, n = '') => { res.push({ buoc: s, kq: c ? 'ĐẠT' : 'LỖI', ghichu: n }); console.log(c ? 'ĐẠT' : 'LỖI', s, n); };
async function step(name, fn) {
  try { await fn(); }
  catch (e) {
    ok(name, false, e.message.split('\n')[0]);
    for (const p of [W1, W2, W3]) { await shot(p, 'mvp-err-' + name); console.log(`--- ${p.name}:\n` + (await txt(p)).slice(0, 900)); }
    await b.close(); writeFileSync('mvp-result.json', JSON.stringify(res, null, 1)); process.exit(1);
  }
}
const dlg = (p) => p.getByRole('dialog');
const stamp = new Date().toISOString().slice(8, 16).replace(/[-T:]/g, '').slice(0, 6);
const N1 = { u: `test.a${stamp}`, d: 'Kiểm Thử A' }, N2 = { u: `test.b${stamp}`, d: 'Kiểm Thử B' };
const DVN = 'Tiếng Việt có dấu: ắ ằ ẳ ẵ ặ ơ ư đ Đ Ỗ Ữ Ỹ';
const composer = (p) => p.getByPlaceholder(/Nhập tin nhắn/);
async function send(p, s) { await composer(p).fill(s); await composer(p).press('Enter'); }
const sidebarSearch = (p) => p.getByPlaceholder('Tìm đồng nghiệp…').first();

async function register(p, n) {
  await p.goto(URL); await p.waitForTimeout(800);
  await p.getByRole('link', { name: /Đăng ký/ }).first().click({ timeout: 5000 }).catch(async () => { await p.getByText(/Đăng ký$/).last().click({ timeout: 5000 }); });
  await p.waitForTimeout(800);
  await p.getByRole('textbox', { name: 'Tên đăng nhập' }).fill(n.u);
  await p.locator('input[type=password]').first().fill('Matkhau123');
  await p.getByRole('textbox', { name: 'Tên hiển thị' }).fill(n.d);
  await p.getByRole('button', { name: 'Đăng ký', exact: true }).click(); await p.waitForTimeout(1000);
  const t = await txt(p);
  ok(`AT-01: ${p.name} "Đăng ký thành công. Vui lòng đăng nhập."`, /Đăng ký thành công\. Vui lòng đăng nhập\./.test(t));
  const pre = await p.getByRole('textbox', { name: 'Tên đăng nhập' }).inputValue();
  await p.locator('input[type=password]').first().fill('Matkhau123');
  await p.getByRole('button', { name: 'Đăng nhập', exact: true }).click(); await p.waitForTimeout(1200);
  const t2 = await txt(p);
  ok(`AT-01: ${p.name} tên đã điền sẵn và vào màn hình chính`, pre === n.u && /Chưa có cuộc trò chuyện nào\. Hãy tìm đồng nghiệp để bắt đầu\./.test(t2), `tên điền sẵn: ${pre}`);
  await shot(p, 'mvp-at01');
}

await step('AT-01', async () => { await register(W1, N1); await register(W2, N2); });

const lat = [];
await step('AT-02', async () => {
  await sidebarSearch(W1).fill(N2.u); await W1.waitForTimeout(900);
  await W1.getByRole('button', { name: new RegExp(N2.d) }).first().click(); await W1.waitForTimeout(800);
  await send(W1, DVN);
  await W2.getByText(N1.d, { exact: true }).first().waitFor({ timeout: 5000 });
  ok('AT-02: Cửa sổ 2 thấy dòng "Kiểm Thử A" mà không tải lại trang', true);
  await W2.getByText(N1.d, { exact: true }).first().click(); await W2.waitForTimeout(800);
  ok('AT-02: tin D-VN hiện đúng từng ký tự ở Cửa sổ 2', (await txt(W2)).includes(DVN));
  await send(W2, 'Đã nhận, cảm ơn anh!');
  await W1.getByText('Đã nhận, cảm ơn anh!').last().waitFor({ timeout: 5000 });
  ok('AT-02: trả lời hiện ở Cửa sổ 1', true);
  for (let i = 1; i <= 5; i++) {
    const s = `Đo 0${i}`;
    const t0 = Date.now();
    await send(W1, s);
    await W2.getByText(s, { exact: true }).last().waitFor({ timeout: 5000 });
    lat.push(Date.now() - t0);
    await sleep(5000);
  }
  ok('AT-02: 5 tin "Đo 01" → "Đo 05" đều đến dưới 2 giây', lat.every((x) => x < 2000), lat.map((x) => x + ' ms').join(', '));
  await shot(W1, 'mvp-at02'); await shot(W2, 'mvp-at02');
});

await login(W3, 'chi.le');
let C1 = '';
await step('AT-03', async () => {
  C1 = W1.url().split('/c/')[1]?.split(/[/?#]/)[0] ?? '';
  await clk(W1, '+ Tạo nhóm');
  await dlg(W1).getByRole('textbox', { name: 'Tên nhóm' }).fill('Nhóm nghiệm thu');
  const sb = dlg(W1).getByRole('searchbox');
  await sb.fill(N2.u); await W1.waitForTimeout(900);
  await dlg(W1).getByRole('button', { name: new RegExp(N2.d) }).first().click();
  await sb.fill('chi'); await W1.waitForTimeout(900);
  await dlg(W1).getByRole('button', { name: /Lê Thị Chi/ }).first().click();
  ok('AT-03: thấy "Đã chọn: 2 người"', /Đã chọn: 2 người/.test(await dlg(W1).innerText()));
  await dlg(W1).getByRole('button', { name: 'Tạo nhóm', exact: true }).click(); await W1.waitForTimeout(1200);
  ok('AT-03: đầu hội thoại ghi "3 thành viên"', /3 thành viên/.test(await txt(W1)));
  await W2.getByText('Nhóm nghiệm thu', { exact: true }).first().waitFor({ timeout: 5000 });
  ok('AT-03: Cửa sổ 2 thấy nhóm mà không tải lại', true);
  await send(W1, 'Chào cả nhóm');
  await W2.getByText('Nhóm nghiệm thu', { exact: true }).first().click(); await W2.waitForTimeout(800);
  await send(W2, 'Chào anh'); await sleep(1000);
  const t = await txt(W1);
  ok('AT-03: tin nhóm có tên người gửi', t.includes('Chào anh') && t.includes(N2.d));
  await clk(W1, 'Thông tin nhóm');
  await W1.getByRole('button', { name: 'Thêm thành viên', exact: true }).click(); await W1.waitForTimeout(500);
  await W1.getByRole('searchbox', { name: 'Thêm thành viên' }).fill('dung'); await W1.waitForTimeout(900);
  await W1.getByRole('button', { name: /Phạm Đức Dũng/ }).first().click(); await W1.waitForTimeout(1200);
  ok('AT-03: "Thành viên (4)"', /Thành viên \(4\)/.test(await txt(W1)));
  const addMsg = `${N1.d} đã thêm Phạm Đức Dũng vào nhóm`;
  await W2.getByText(addMsg).last().waitFor({ timeout: 5000 });
  ok('AT-03: Cửa sổ 2 thấy tin hệ thống "… đã thêm Phạm Đức Dũng vào nhóm"', true);
  await W1.getByRole('listitem').filter({ hasText: 'Phạm Đức Dũng' }).getByRole('button', { name: /Xóa/ }).click(); await W1.waitForTimeout(500);
  ok('AT-03: hộp "Xóa Phạm Đức Dũng khỏi nhóm?"', /Xóa Phạm Đức Dũng khỏi nhóm\?/.test(await dlg(W1).innerText()));
  await dlg(W1).getByRole('button', { name: 'Xóa', exact: true }).click(); await W1.waitForTimeout(1200);
  ok('AT-03: "Thành viên (3)"', /Thành viên \(3\)/.test(await txt(W1)));
  await W2.getByText(`${N1.d} đã xóa Phạm Đức Dũng khỏi nhóm`).last().waitFor({ timeout: 5000 });
  ok('AT-03: Cửa sổ 2 thấy tin hệ thống "… đã xóa Phạm Đức Dũng khỏi nhóm"', true);
  await shot(W1, 'mvp-at03'); await shot(W2, 'mvp-at03');
});

await step('AT-04', async () => {
  await W1.goto(`${URL}/c/${C1}`); await W1.waitForTimeout(1000);
  for (const s of ['Một', 'Hai', 'Ba']) { await send(W1, s); await sleep(400); }
  await sleep(1500);
  const row = W2.locator('ul.conv-list .conv-row').filter({ has: W2.locator('.conv-name', { hasText: new RegExp(`^${N1.d}$`) }) });
  ok('AT-04: aria-label của dòng báo "3 tin chưa đọc"', /3 tin chưa đọc/.test((await row.getAttribute('aria-label')) ?? ''), await row.getAttribute('aria-label'));
  const rt = await row.innerText();
  const title = await W2.title();
  ok('AT-04: dòng "Kiểm Thử A" có badge 3, trích tin cuối "Ba"', /\b3\b/.test(rt) && /Ba/.test(rt), rt.replace(/\n/g, ' | '));
  ok('AT-04: tiêu đề thẻ "(3) Chat nội bộ"', title === '(3) Chat nội bộ', title);
  await shot(W2, 'mvp-at04a');
  await row.click(); await W2.waitForTimeout(1500);
  const rt2 = await row.innerText();
  ok('AT-04: sau khi đọc, badge về 0 và tiêu đề "Chat nội bộ"', !/\b3\b/.test(rt2.replace(/\d{1,2}:\d{2}/g, '')) && (await W2.title()) === 'Chat nội bộ', `${rt2.replace(/\n/g, ' | ')} ; title=${await W2.title()}`);
  await shot(W2, 'mvp-at04b');
});

await step('AT-05', async () => {
  const count = async () => (await W2.locator('[class*="msg"], [class*="bubble"]').count());
  const before = await txt(W2);
  await W2.locator('.account-button').click(); await W2.waitForTimeout(300); await clk(W2, 'Đăng xuất'); await W2.waitForTimeout(1000);
  ok('AT-05: đăng xuất về trang Đăng nhập', /Chưa có tài khoản\?/.test(await txt(W2)));
  await login(W2, N2.u);
  await W2.getByText(N1.d, { exact: true }).first().click(); await W2.waitForTimeout(1200);
  const after = await txt(W2);
  const need = [DVN, 'Đã nhận, cảm ơn anh!', 'Đo 01', 'Đo 02', 'Đo 03', 'Đo 04', 'Đo 05', 'Một', 'Hai', 'Ba'];
  ok('AT-05: lịch sử 1-1 còn đủ (D-VN đúng dấu, Đo 01–05, Một/Hai/Ba)', need.every((s) => after.includes(s)), need.filter((s) => !after.includes(s)).join(',') || 'đủ 10 tin');
  // Chỉ xét khung tin nhắn (bỏ cột danh sách bên trái, nơi có trích tin cuối "Ba"); tìm lần lượt từng tin sau tin trước
  const pane = after.slice(after.indexOf(DVN));
  let pos = -1; const order = need.map((s) => (pos = pane.indexOf(s, pos + 1)));
  ok('AT-05: đúng thứ tự', order.every((v) => v >= 0), order.join(','));
  await W2.getByText('Nhóm nghiệm thu', { exact: true }).first().click(); await W2.waitForTimeout(1200);
  const g = await txt(W2);
  ok('AT-05: nhóm còn đủ 2 dòng tin hệ thống của AT-03', g.includes('đã thêm Phạm Đức Dũng vào nhóm') && g.includes('đã xóa Phạm Đức Dũng khỏi nhóm') && g.includes('Chào cả nhóm'));
  await shot(W2, 'mvp-at05');
});

await step('AT-06', async () => {
  await W3.context().clearCookies();
  await login(W3, 'em.vo');
  const t1 = await txt(W3);
  ok('AT-06: em.vo không có hội thoại A–B', !t1.includes(N1.d) && !t1.includes(N2.d));
  await W3.goto(`${URL}/c/${C1}`); await W3.waitForTimeout(1500);
  const t2 = await txt(W3);
  ok('AT-06: mở /c/<C1> → "Không tìm thấy hội thoại hoặc bạn không có quyền truy cập."', /Không tìm thấy hội thoại hoặc bạn không có quyền truy cập\./.test(t2), `URL hiện tại: ${W3.url()}`);
  await shot(W3, 'mvp-at06a');
  const tab = await W3.context().newPage();
  await tab.goto(`${URL}/api/conversations/${C1}/messages`); const r1 = await tab.locator('body').innerText();
  await tab.goto(`${URL}/api/conversations/999999/messages`); const r2 = await tab.locator('body').innerText();
  await tab.close();
  ok('AT-06: API trả CONVERSATION_NOT_FOUND, không có nội dung tin', /"code":"CONVERSATION_NOT_FOUND"/.test(r1) && !/Đo 0|Một|Tiếng Việt/.test(r1), r1.slice(0, 120));
  ok('AT-06: phản hồi giống hệt hội thoại 999999', r1 === r2);
  await W3.goto(URL); await W3.waitForTimeout(1000);
  const before = await txt(W3), title0 = await W3.title();
  await send(W1, 'Tin bí mật AT06');
  await sleep(10000);
  const afterT = await txt(W3);
  ok('AT-06: Cửa sổ 3 không nhận được gì trong 10 giây', afterT === before && !afterT.includes('Tin bí mật AT06') && (await W3.title()) === title0);
  await shot(W3, 'mvp-at06b');
});

await b.close();
writeFileSync('mvp-result.json', JSON.stringify(res, null, 1));
console.log(`TỔNG: ${res.filter((r) => r.kq === 'ĐẠT').length}/${res.length} ĐẠT`);
