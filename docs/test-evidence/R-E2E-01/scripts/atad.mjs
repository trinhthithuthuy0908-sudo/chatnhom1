// AT-AD (docs/11-test-cases.md mục 3.9.8) – 3 cửa sổ Chrome độc lập, ANON_MESSAGE_TTL_SECONDS=60
import { launch, win, shot, login, sleep, clk } from './lib.mjs';
import { writeFileSync } from 'node:fs';

const b = await launch();
const A = await win(b, 'A'), B = await win(b, 'B'), C = await win(b, 'C');
const txt = async (p) => await p.locator('body').innerText();
const res = [];
const ok = (s, c, n = '') => { res.push({ buoc: s, kq: c ? 'ĐẠT' : 'LỖI', ghichu: n }); console.log(c ? 'ĐẠT' : 'LỖI', s, n); };

// Thu mọi phản hồi /api/anon-* và khung WebSocket mà A, C nhận được – để kiểm tên thật của B không lọt ra
const seen = { A: [], C: [] };
for (const [k, p] of [['A', A], ['C', C]]) {
  p.on('response', async (r) => { if (r.url().includes('/api/anon')) { try { seen[k].push(await r.text()); } catch {} } });
  p.on('websocket', (ws) => ws.on('framereceived', (f) => seen[k].push(String(f.payload))));
}

async function step(name, fn) {
  try { await fn(); }
  catch (e) {
    ok(`Bước ${name}`, false, e.message.split('\n')[0]);
    for (const p of [A, B, C]) { await shot(p, 'err-' + name); console.log(`--- ${p.name}:\n` + (await txt(p)).slice(0, 900)); }
    await b.close(); writeFileSync('atad-result.json', JSON.stringify(res, null, 1)); process.exit(1);
  }
}
const dlg = (p) => p.getByRole('dialog');
async function invite(p, q, name) {
  await clk(p, 'Thông tin nhóm');
  await clk(p, 'Mời thành viên');
  await dlg(p).getByRole('searchbox').fill(q);
  await dlg(p).getByRole('button', { name: new RegExp(name) }).click({ timeout: 5000 });
  await p.waitForTimeout(500);
}
async function openGroup(p) { await p.getByText('Hội trà chiều', { exact: true }).first().click(); await p.waitForTimeout(800); }

await login(A, 'an.nguyen'); await login(B, 'binh.tran'); await login(C, 'chi.le');

await step('2', async () => {
  await clk(A, '+ Tạo nhóm ẩn danh');
  await dlg(A).getByRole('textbox').first().fill('Hội trà chiều');
  await clk(A, 'Tạo nhóm', dlg(A));
  const t = await txt(A);
  ok('Bước 2: hộp "Bạn đã tham gia nhóm … với biệt danh …"', /Bạn đã tham gia nhóm «Hội trà chiều» với biệt danh/.test(t), t.match(/Bạn đã tham gia[^\n]*/)?.[0]);
  await clk(A, 'Vào nhóm');
  const t2 = await txt(A);
  ok('Bước 2: thấy "Bạn là …" và dải cảnh báo', /Bạn là/.test(t2) && /Bạn đang ẩn danh/.test(t2), t2.match(/Bạn là[^\n]*/)?.[0]);
  await shot(A, '2');
});

await step('3', async () => {
  await invite(A, 'binh', 'Bình Trần');
  const t = await txt(A);
  ok('Bước 3: "Đã gửi lời mời."', /Đã gửi lời mời\./.test(t));
  await shot(A, '3');
});

let bAlias = '';
await step('4', async () => {
  await B.reload(); await B.waitForTimeout(1000);
  const t0 = await txt(B);
  ok('Bước 4: Cửa sổ 2 thấy "Lời mời (1)"', /Lời mời \(1\)/.test(t0), t0.match(/Lời mời[^\n]*/)?.[0]);
  await B.getByRole('button', { name: /^Lời mời/ }).first().click(); await B.waitForTimeout(600);
  await shot(B, '4a');
  await clk(B, 'Đồng ý', dlg(B));
  const t = await txt(B);
  bAlias = (t.match(/với biệt danh ([^.]+)\./) || [])[1] || '';
  ok('Bước 4: B thấy biệt danh của mình', !!bAlias, bAlias);
  await clk(B, 'Vào nhóm');
  await sleep(800);
  await clk(A, '← Quay lại nhóm');
  const tA = await txt(A);
  ok('Bước 4: Cửa sổ 1 thấy "… đã tham gia nhóm"', new RegExp(`${bAlias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} đã tham gia nhóm`).test(tA) || /đã tham gia nhóm/.test(tA), tA.match(/[^\n]*đã tham gia nhóm[^\n]*/)?.[0]);
  await shot(A, '4b'); await shot(B, '4b');
});

await step('5', async () => {
  await invite(B, 'chi', 'Lê Thị Chi');
  const t = await txt(B);
  ok('Bước 5: "Đã gửi đề xuất tới trưởng nhóm."', /Đã gửi đề xuất tới trưởng nhóm\./.test(t));
  await shot(B, '5a');
  await A.waitForTimeout(800);
  await clk(A, 'Thông tin nhóm');
  const tA = await txt(A);
  ok('Bước 5: Cửa sổ 1 thấy "Yêu cầu chờ duyệt (1)"', /Yêu cầu chờ duyệt \(1\)/.test(tA), tA.match(/Yêu cầu chờ duyệt[^\n]*/)?.[0]);
  await A.getByRole('button', { name: /^Yêu cầu chờ duyệt/ }).first().click(); await A.waitForTimeout(600);
  const tD = await dlg(A).innerText();
  ok('Bước 5: màn hình duyệt không cho biết ai đề xuất', !/Bình|binh/.test(tD) && !(bAlias && tD.includes(bAlias)), tD.replace(/\n/g, ' | ').slice(0, 160));
  await clk(A, 'Duyệt', dlg(A));
  await shot(A, '5b');
  await clk(A, 'Đóng', dlg(A));
  await clk(A, '← Quay lại nhóm');
});

await step('6', async () => {
  await C.reload(); await C.waitForTimeout(1000);
  await C.getByRole('button', { name: /^Lời mời/ }).first().click(); await C.waitForTimeout(600);
  const tD = await dlg(C).innerText();
  ok('Bước 6: lời mời của C chỉ có tên nhóm, không có người mời', /Hội trà chiều/.test(tD) && !/An Nguyễn|an\.nguyen|Bình|binh/.test(tD), tD.replace(/\n/g, ' | '));
  await shot(C, '6');
  await clk(C, 'Đồng ý', dlg(C));
  await clk(C, 'Vào nhóm');
});

await step('7', async () => {
  for (const p of [A, B, C]) {
    const t = await txt(p);
    if (t.includes('← Quay lại nhóm')) await clk(p, '← Quay lại nhóm');
    else if (!/Bạn là/.test(t)) await openGroup(p);
  }
  const box = B.getByRole('textbox', { name: /Nội dung tin nhắn/ });
  await box.fill('Chào cả nhà 🍀'); await box.press('Enter');
  await sleep(1500);
  for (const p of [A, C]) {
    const t = await txt(p);
    const line = t.split('\n').filter((l) => l.includes(bAlias)).join(' / ');
    ok(`Bước 7: Cửa sổ ${p.name} thấy tin kèm biệt danh, không thấy "Bình"`, t.includes('Chào cả nhà 🍀') && t.includes(bAlias) && !/Bình/.test(t), line.slice(0, 120));
  }
  const tB = await txt(B);
  ok('Bước 7: Cửa sổ 2 thấy "Bạn"', /\bBạn\b/.test(tB.split('Chào cả nhà')[0].slice(-80)) || /Bạn\n/.test(tB), '');
  ok('Bước 7: tin ghi "còn 1 phút"', /còn 1 phút/.test(tB), tB.match(/còn[^\n]*/)?.[0]);
  for (const p of [A, B, C]) await shot(p, '7');
});

await step('8', async () => {
  console.log('… đợi 65 giây');
  await sleep(65000);
  for (const p of [A, B, C]) {
    const t = await txt(p);
    ok(`Bước 8: tin tự biến mất ở Cửa sổ ${p.name}`, !t.includes('Chào cả nhà 🍀'));
    await shot(p, '8');
  }
});

await step('9', async () => {
  await clk(A, 'Thông tin nhóm');
  await clk(A, 'Rời nhóm');
  await dlg(A).getByLabel('Chuyển quyền rồi rời nhóm').check();
  await dlg(A).getByRole('radio', { name: new RegExp(bAlias.replace(/^\S+\s/, '')) }).check();
  await shot(A, '9a');
  await clk(A, 'Chuyển quyền và rời nhóm', dlg(A));
  await sleep(1500);
  const tB = await txt(B), tC = await txt(C);
  ok('Bước 9: Cửa sổ 2 thấy "Bạn đã trở thành trưởng nhóm."', /Bạn đã trở thành trưởng nhóm\./.test(tB));
  ok('Bước 9: Cửa sổ 3 chỉ thấy "Trưởng nhóm đã được chuyển giao"', /Trưởng nhóm đã được chuyển giao/.test(tC) && !/Bình|An Nguyễn/.test(tC), tC.match(/[^\n]*chuyển giao[^\n]*/)?.[0]);
  for (const p of [A, B, C]) await shot(p, '9b');
});

await step('10', async () => {
  await clk(B, 'Thông tin nhóm');
  await clk(B, 'Giải tán nhóm');
  await shot(B, '10a');
  await clk(B, 'Giải tán nhóm', dlg(B));
  await sleep(1500);
  const tC = await txt(C);
  ok('Bước 10: Cửa sổ 3 thấy "Nhóm ẩn danh «Hội trà chiều» đã bị giải tán."', /Nhóm ẩn danh «Hội trà chiều» đã bị giải tán\./.test(tC));
  await sleep(4000);
  const tC2 = await txt(C);
  ok('Bước 10: nhóm biến mất khỏi danh sách của Cửa sổ 3', !/Hội trà chiều/.test(tC2.split('Nhóm ẩn danh')[1] ?? tC2));
  for (const p of [B, C]) await shot(p, '10b');
});

// Kiểm tra thêm (R-AD-14): dữ liệu mạng mà A, C nhận được không chứa tên thật hay tên đăng nhập của B
for (const k of ['A', 'C']) {
  const all = seen[k].join('\n');
  writeFileSync(`leak-${k}.txt`, seen[k].filter((x) => /binh\.tran|Bình Trần/.test(x)).join('\n----\n'));
  ok(`Thêm: dữ liệu API và WebSocket của Cửa sổ ${k} không có "binh.tran" / "Bình Trần"`, !/binh\.tran|Bình Trần/.test(all), `${seen[k].length} gói đã quét`);
}
await b.close();
writeFileSync('atad-result.json', JSON.stringify(res, null, 1));
console.log(`TỔNG: ${res.filter((r) => r.kq === 'ĐẠT').length}/${res.length} ĐẠT`);
