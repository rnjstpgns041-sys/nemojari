// 내용 데이터와 버튼 동작
{
  const $ = id => document.getElementById(id);
  const works = [
    ['wall', '냉장고장 칸막이 제거', '상부장은 살리고 냉장고 2대 자리로', '1명이 3시간, 방문한 날 끝', '청주 현장, 중간벽을 잘라낸 냉장고장'],
    ['homebar', '냉장고장 맞춤 제작', '1도어 2~3대, 키친핏, 김치냉장고 자리', '실측 후 3~5일 제작, 설치는 하루', '냉장고 옆에 조명이 들어간 홈바장'],
    ['homebar2', '홈바장·가전장', '냉장고 옆 남는 칸을 커피와 와인 자리로', '쓰시는 가전 크기에 맞춰 제작', '천안 현장, 나뭇결 마감에 조명을 넣은 홈바장'],
    ['closet', '붙박이장 제작·리폼', '새 옷장, TV 자리, 문짝 교체', '옷장 제작은 2명이 4시간', '벽에 꼭 맞춘 흰색 붙박이 옷장'],
    ['shoe', '신발장 리폼', '가운데 오픈장, 중문 들어갈 자리', '오픈장은 1명이 2시간', '평택 현장, 가운데 칸을 오픈장으로 바꾼 신발장'],
    ['robot', '싱크대 하부장 리폼', '식기세척기장, 로봇청소기장', '로봇청소기장은 1명이 3시간', '내포 현장, 하부장 한 칸을 바꾼 로봇청소기장']
  ];
  $('show').innerHTML = works.map((w, i) => `<li class="${i === 1 ? 'on' : ''}"><img src="img/${w[0]}.jpg" alt="${w[4]}"><h3>${w[1]}</h3><p>${w[2]}</p><p class="t">${w[3]}</p><a class="pill" href="#quote" data-w="${w[1]}">상담하기</a></li>`).join('');
  const show = $('show'), cards = [...show.children];
  let at = 0;
  const focusCard = () => { const c = show.scrollLeft + show.clientWidth / 2; at = cards.reduce((b, el, i) => Math.abs(el.offsetLeft + el.offsetWidth / 2 - c) < Math.abs(cards[b].offsetLeft + cards[b].offsetWidth / 2 - c) ? i : b, 0); cards.forEach((el, i) => el.classList.toggle('on', i === at)); };
  const go = i => { const el = cards[Math.max(0, Math.min(cards.length - 1, i))]; show.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - show.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  show.addEventListener('scroll', focusCard, { passive: true });
  const mid = cards[1]; show.scrollLeft = mid.offsetLeft + mid.offsetWidth / 2 - show.clientWidth / 2;
  $('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1);
  show.addEventListener('keydown', e => { if (e.target === show && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); go(at + (e.key === 'ArrowLeft' ? -1 : 1)); } });

  // 가격
  const plans = [['기본형', 110, 'base'], ['로봇청소기장', 110, 'robot'], ['렌지장, 밥솥장, 오븐장', 120, 'range'], ['밥솥장 + 렌지장', 125, 'both'], ['홈바장', 140, 'bar'], ['홈바장 + 렌지장 또는 밥솥장', 150, 'barplus']];
  $('opts').innerHTML = plans.map((p, i) => `<label><input type="radio" name="plan" id="plan-${i}" value="${i}" ${i ? '' : 'checked'}><span>${p[0]}</span><b>${p[1]}만원</b></label>`).join('');
  const planImg = k => `img/p-${k}.webp`;
  $('plan').innerHTML = plans.map((q, i) => `<img data-k="${q[2]}" ${i ? '' : `class="on" src="${planImg(q[2])}"`} alt="">`).join('');
  const loadPlans = () => $('plan').querySelectorAll('img:not([src])').forEach(m => m.src = planImg(m.dataset.k));
  let shown = 110, raf = 0;
  const plan = () => +document.querySelector('[name=plan]:checked').value;
  const loadPlan = async k => {
    const m = $('plan').querySelector(`[data-k=${k}]`); if (!m.src) m.src = planImg(k);
    try { await m.decode(); } catch (e) {}
    if (plans[plan()][2] === k) $('plan').querySelectorAll('img').forEach(o => o.classList.toggle('on', o === m));
  };
  const pick = () => {
    const p = plans[plan()]; loadPlan(p[2]); $('plan').setAttribute('aria-label', p[0] + ' 냉장고장 3D 이미지');
    cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 420;
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); shown = Math.round(from + (p[1] - from) * (1 - (1 - k) ** 3)); $('won').textContent = shown; if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  };
  $('opts').addEventListener('change', pick); pick();

  $('time').innerHTML = [['신발장 오픈장 리폼', 1, 2, 1], ['냉장고장 칸막이·중앙벽 제거', 1, 3, 1], ['신발장 줄이고 중문 자리 만들기', 1, 3, 1], ['싱크대 하부장 로봇청소기장', 1, 3, 1], ['1도어 3대 키친핏 냉장고장', 1, 4, 0], ['붙박이장·옷장 제작', 2, 4, 0], ['붙박이 냉장고장과 홈바 제작', 2, 5, 0], ['안 튀어나오는 냉장고장 리폼', 2, 6, 0]]
    .map(([n, m, h, d]) => `<li><span>${n}</span><div class="bar"><i class="${d ? 'r' : ''}" style="width:${h / 6 * 68}%"></i><span><b>${h}시간</b> ${m}명</span></div></li>`).join('');

  $('cmp').addEventListener('input', e => $('slide').style.setProperty('--x', e.target.value + '%'));

  // 시공 글: 공사 전후를 같은 자리에서 그린 3D 이미지
  const cases = [
    ['224525987388', 'split', '청양, 칸막이 빼고 가전장 넣기', '가운데 칸막이를 빼고 왼쪽 끝에 소형가전 수납장을 세웠어요.'],
    ['224525593228', 'bar', '아산, 냉장고장과 우드 홈바', '빈 벽에 냉장고장과 커피 내리는 자리를 나란히 만들었어요.'],
    ['224475552116', 'oven', '냉장고장 빈 칸을 홈바로', '상부장은 살리고 아래에 상판과 오븐 자리를 넣었어요.'],
    ['224473848386', 'kimchi', '키큰장 자리에 김치냉장고', '긴 문을 떼어 가전을 넣고 위에는 상부장을 달았어요.'],
    ['224498041624', 'vanity', '세종, 화장대를 서랍장으로', '상판은 그대로 두고 여닫이장을 3단 서랍으로 바꿨어요.'],
    ['224391352943', 'shoe', '평택, 신발장 가운데 오픈장', '차 키와 지갑을 바로 올려둘 한 칸을 열었어요.']
  ];
  const wipe = (k, t) => `<div class="wipe"><img src="img/c-${k}-1.webp" alt="${t}, 공사 후 3D 이미지" loading="lazy"><img class="b" src="img/c-${k}-0.webp" alt="" loading="lazy"><i></i><button type="button" aria-label="${t}, 공사 전 모습 보기" aria-pressed="false"><span>공사 전</span><span>공사 후</span></button></div>`;
  const caseCard = c => `<li>${wipe(c[1], c[2])}<a href="https://m.blog.naver.com/doo1846/${c[0]}"><h3>${c[2]}</h3><p>${c[3]}</p></a></li>`;
  $('cases').innerHTML = cases.map(caseCard).join('');

  // 효과: 화면에 들어오면 공사 전에서 후로 바뀌고, 진행 방법은 스크롤을 따라 움직여요
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setWipe = (w, after) => { w.classList.toggle('after', after); w.querySelector('button').setAttribute('aria-pressed', String(!after)); };
  const seen = calm ? null : new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    seen.unobserve(e.target); const w = e.target;
    Promise.all([...w.querySelectorAll('img')].map(m => m.decode().catch(() => {}))).then(() => setTimeout(() => w.dataset.touched || setWipe(w, true), 500 + i * 220));
  }), { threshold: .6 });
  const startWipes = root => root.querySelectorAll('.wipe').forEach(w => {
    w.querySelector('button').onclick = () => { w.dataset.touched = 1; setWipe(w, !w.classList.contains('after')); };
    if (calm) setWipe(w, true); else seen.observe(w);
  });
  startWipes($('cases'));
  const seqs = [...document.querySelectorAll('.seq')].map(el => {
    const n = +el.dataset.n, rest = el.dataset.rest ? +el.dataset.rest : n - 1;
    return { el, n, rest, ims: [], now: -1 };
  });
  const fill = s => { if (s.ims.length) return; for (let i = 0; i < s.n; i++) { const m = new Image(); m.alt = ''; m.src = `img/${s.el.dataset.s}-${i}.webp`; s.ims.push(m); } s.el.append(...s.ims); paint(s, s.now < 0 ? s.rest : s.now); };
  const paint = (s, f) => { if (s.n > 2) f = Math.round(f); s.now = f; const a = Math.floor(f), k = f - a; s.ims.forEach((m, i) => m.style.opacity = i === a ? 1 : i === a + 1 ? k : s.n > 2 && i < a ? 1 : 0); };
  let queued = false;
  const scrub = () => { queued = false; const H = innerHeight; seqs.forEach(s => { const r = s.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) return; const c = (r.top + r.height / 2) / H; paint(s, Math.min(1, Math.max(0, (.86 - c) / .46)) * (s.n - 1)); }); };
  const near = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(e => { near.unobserve(e.target); if (e.target === $('plan')) loadPlans(); else { fill(seqs.find(s => s.el === e.target)); if (!calm) scrub(); } }), { rootMargin: '900px 0px' });
  seqs.forEach(s => near.observe(s.el)); near.observe($('plan'));
  if (!calm) { const q = () => { if (!queued) { queued = true; requestAnimationFrame(scrub); } }; addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); }

  $('chats').innerHTML = [
    ['s5', '구로 신도림', '튀어나오는 냉장고를 안 튀어나오게 시공하고 싶어서 문의드렸습니다. 키친핏 용량이 작아서 살려다가 말았는데 리폼이 가능한가요?', '네, 냉장고 깊이에 맞춰 공간을 다시 설계해서 빌트인처럼 들어가게 만들어 드려요. 2명이 6시간 작업했어요.'],
    ['three', '동탄', '삼성 1도어 냉장고 구입했는데 자리가 없어서 설치를 못 하고 있어요. 1도어 3대 들어가게 공간 만들 수 있을까요?', '구조, 벽체, 상부장 상태에 따라 방법이 달라져서 먼저 현장을 보고 맞춤으로 정해요. 1명이 4시간 걸렸어요.'],
    ['wall', '청주', '냉장고장 가운데 칸막이는 자르고 싶어요. 위에 있는 상부장은 그대로 사용할 수 있을까요?', '네, 연결 구조를 먼저 확인하고 칸막이만 뺐어요. 상부장은 그대로 쓰실 수 있어요. 1명이 3시간 작업했어요.'],
    ['tv', '화성', '오피스텔 붙박이장을 리폼해서 TV를 설치할 수 있는 오픈장을 만들어주세요. 옷 수납공간도 최대한 사용할 수 있으면 좋겠습니다.', '양옆 옷장과 위아래 수납은 남기고, 가운데만 열어서 TV 자리를 만들어 드렸어요.']
  ].map(c => `<li><img src="img/${c[0]}.jpg" alt="${c[1]} 현장 시공 후" loading="lazy"><small>${c[1]} 고객님</small><p class="q">${c[2]}</p><p class="a">${c[3]}</p></li>`).join('');

  const qas = [
    ['칸막이나 가운데 기둥을 빼도 상부장이 처지지 않나요?', '기둥이 상부장을 받치는 역할도 해서, 빼낸 자리는 천장 지지대로 보강해요. 현장에서 빼도 안전하다고 확인된 경우에만 철거해요.'],
    ['가운데 칸막이가 있으면 1도어 냉장고를 못 넣나요?', '1대는 대부분 괜찮아요. 1도어를 2~3대 나란히 넣을 때 칸막이에 걸려서 리폼을 많이 하세요.'],
    ['앞으로 튀어나온 냉장고도 쏙 들어가게 할 수 있나요?', '네. 냉장고 깊이에 맞춰 장 안쪽을 다시 짜서 빌트인처럼 맞춰 드려요.'],
    ['전세·월세집인데 나갈 때 원상복구가 되나요?', '되돌릴 수 있는 선에서 필요한 부분만 리폼해 드려요. 이사 전 원상복구 작업도 해요.'],
    ['기존 장과 색이 달라지지 않을까요?', '같은 필름을 구해서 맞출 수 있어요. 다만 오래된 가구는 햇빛에 바래서 약간 색 차이가 날 수 있어요.'],
    ['작업할 때 먼지나 소음이 심한가요?', '살고 계신 집이면 더 신경 써요. 벽과 바닥은 보양부터 하고 먼지와 소음은 최소한으로 줄여요.'],
    ['맞춤 제작한 장은 이사 갈 때 가져갈 수 있나요?', '네, 옮겨 설치할 수 있어요. 새 집 구조에 따라 조정이 필요하면 비용이 조금 더 들 수 있어요.'],
    ['식기세척기 설치 기사님이 하부장도 고쳐주시지 않나요?', '설치 기사님은 보통 하부장 개조를 하지 않아요. 저희는 자리 만들기부터 연결까지 해 드리고, LG·삼성·밀레·지멘스 모두 규격에 맞춰요.'],
    ['새 냉장고가 오기 전에도 작업할 수 있나요?', '설치할 제품의 모델명이나 규격을 알고 계시면 그 크기를 기준으로 상담할 수 있어요.'],
    ['신발장이나 붙박이장도 일부만 바꿀 수 있나요?', '네. 가구 상태와 내부 구조를 보고 필요한 부분만 바꿔요. 신발장 가운데를 열거나 붙박이장 한가운데에 TV 자리를 만들 수 있어요.'],
    ['시공하고 나서 문제가 생기면 A/S 되나요?', '네, 시공 후 1년 동안 무상으로 A/S 해드려요. 문이 처지거나 단차가 생기는 등 문제가 보이면 사진과 함께 문자 주세요. 확인하고 다시 방문해요.'],
    ['견적은 어떻게 받나요?', '현장 사진 2~3장, 동네, 하고 싶은 일을 문자로 보내주세요. 작업 중에는 전화를 못 받을 때가 많아서 문자가 제일 빨라요.'],
    ['출장 가능한 지역은 어디예요?', '충남·경기·인천을 중심으로 다니고, 충청·경기는 당일 예약도 돼요. 그 외 지역도 전국 어디든 가요.']
  ];
  const qaItem = q => `<details><summary>${q[0]}<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></summary><p>${q[1]}</p></details>`;
  $('qa').innerHTML = qas.map(qaItem).join('');

  // 견적 문자
  $('chips').innerHTML = [...works.map(w => w[1]), '기타 가구 리폼'].map((n, i) => `<label><input type="radio" name="job" id="job-${i}" value="${n}" ${i === 1 ? 'checked' : ''}><span>${n}</span></label>`).join('');
  const write = () => {
    const where = $('where').value.trim(), what = $('what').value.trim();
    const m = `[네모자리 견적 문의]\n작업: ${document.querySelector('[name=job]:checked').value}\n사는 곳: ${where || '(적어주세요)'}\n내용: ${what || '(적어주세요)'}`;
    $('msg').textContent = m; $('sms').href = `sms:01075158204?&body=${encodeURIComponent(m)}`; return m;
  };
  $('form').addEventListener('input', write); $('form').addEventListener('submit', e => e.preventDefault());
  document.addEventListener('click', e => { const a = e.target.closest('a[data-w]'); if (a) { document.querySelectorAll('[name=job]').forEach(j => j.checked = j.value === a.dataset.w); write(); } });
  $('ask').addEventListener('click', () => { const p = plans[plan()]; $('job-1').checked = true; const line = `키친핏 냉장고장 ${p[0]} (${p[1]}만원부터)`, rest = $('what').value.replace(/^키친핏 냉장고장 .*만원부터\)\n?/, ''); $('what').value = line + (rest ? '\n' + rest : ''); write(); });
  $('copy').onclick = async () => { const b = $('copy'); try { await navigator.clipboard.writeText(write()); b.textContent = '복사했어요'; } catch (e) { getSelection().selectAllChildren($('msg')); b.textContent = '글을 선택했어요. 길게 눌러 복사하세요'; } setTimeout(() => b.textContent = '문자 내용 복사하기', 2200); };
  write();

  // 카테고리: 맨 위 메뉴를 누르면 열리는 화면
  const won = names => plans.filter(q => names.includes(q[2])).map(q => [q[0], `${q[1]}만원부터`]);
  const cats = {
    fridge: {
      name: '냉장고장', job: '냉장고장 맞춤 제작', h: '냉장고에 맞춰<br>짜거나, 고치거나', lead: '새 냉장고 자리는 실측해서 맞춤으로 짜고, 쓰던 장은 막히는 곳만 고쳐드려요.', wipe: 'kimchi',
      does: [
        ['wall.jpg', '칸막이·중앙벽 없애기', '상부장은 살리고 가운데 칸막이만 빼서 냉장고 2대 자리를 만들어요. 빼낸 자리는 천장 지지대로 보강해요.', '1명이 3시간, 방문한 날 끝'],
        ['three.jpg', '1도어 3대 키친핏 자리', '구조와 벽체, 상부장 상태를 현장에서 보고 세 대가 나란히 들어가게 맞춰요.', '동탄 현장은 1명이 4시간'],
        ['s5.jpg', '튀어나온 냉장고 넣기', '냉장고 깊이에 맞춰 장 안쪽을 다시 짜서 빌트인처럼 라인을 맞춰요.', '신도림 현장은 2명이 6시간'],
['c-split-1.webp', '칸막이 빼고 가전장 넣기', '청양 현장을 바탕으로 만든 3D 이미지예요. 한쪽 끝에 밥솥과 전자레인지 자리, 서랍을 세웠어요.', '기존 상부장은 그대로 사용']
      ],
      price: won(['base', 'robot', 'range', 'both', 'bar', 'barplus']), pn: '키친핏 냉장고장을 새로 짤 때 가격이에요. 칸막이 제거나 리폼은 사진을 먼저 보고 견적을 드려요.', logs: ['split', 'kimchi', 'bar'], qa: [0, 1, 2, 8]
    },
    homebar: {
      name: '홈바장·가전장', job: '홈바장·가전장', h: '냉장고 옆 남는 칸을<br>커피와 와인 자리로', lead: '쓰시는 가전 크기에 맞춰 칸을 나누고, 나뭇결 마감과 조명을 넣어요.', wipe: 'bar',
      does: [
        ['homebar.jpg', '조명이 들어간 홈바장', '커피머신과 전자레인지, 컵을 한곳에 모아요. 선반 아래와 옆면에 조명을 넣을 수 있어요.', '실측 후 3~5일 제작, 설치는 하루'],
        ['homebar2.jpg', '나뭇결 마감 홈바장', '천안 현장이에요. 위는 나뭇결 홈바, 아래는 문을 단 수납장과 빈 칸으로 나눴어요.', '마감 색은 기존 장에 맞춰 선택'],
        ['p-both.webp', '렌지장과 밥솥장', '전자레인지와 밥솥 자리를 위아래로 나누고, 남는 곳은 문을 달아 수납장으로 써요.', '가전 크기에 맞춰 칸 높이 조절'],
        ['c-oven-1.webp', '빈 칸을 홈바로 리폼', '상부장은 그대로 두고 아래에 상판과 오븐 자리를 넣어요.', '쓰던 장을 살리는 방법']
      ],
      price: won(['range', 'both', 'bar', 'barplus']), pn: '키친핏 냉장고장과 함께 짤 때 가격이에요. 홈바장만 따로 만드는 일은 사진을 보고 견적을 드려요.', logs: ['bar', 'oven', 'split'], qa: [4, 6, 3, 11]
    },
    closet: {
      name: '붙박이장', job: '붙박이장 제작·리폼', h: '벽에 꼭 맞추고<br>가운데는 열어두고', lead: '옷장을 새로 짜거나, 쓰던 붙박이장에 TV 자리를 만들고 문짝을 바꿔요.', wipe: 'closet',
      does: [
        ['closet.jpg', '옷장 새로 짜기', '벽과 천장 치수를 재서 빈틈없이 맞춰요.', '2명이 4시간'],
        ['tv.jpg', '붙박이장 안에 TV 자리', '화성 오피스텔 현장이에요. 양옆 옷장과 위아래 수납은 남기고 가운데만 열었어요.', '수납을 최대한 살리는 리폼'],
        ['c-closet-0.webp', '문짝 교체', '몸통은 그대로 쓰고 문짝만 바꿔요. 오래된 가구는 햇빛에 바래서 색이 약간 다를 수 있어요.', '같은 필름을 구해서 맞춤']
      ],
      pn: '크기와 내부 구성에 따라 달라서, 사진과 벽 치수를 보고 견적을 드려요.', logs: [], qa: [9, 4, 6, 3]
    },
    shoes: {
      name: '신발장', job: '신발장 리폼', h: '차 키와 지갑을<br>바로 올려둘 한 칸', lead: '신발장 가운데를 열어 오픈장을 만들고, 중문이 들어갈 만큼 줄이기도 해요.', wipe: 'shoe',
      does: [
        ['shoe.jpg', '가운데 오픈장', '평택 현장이에요. 긴 문을 위아래로 나누고 가운데 칸을 열었어요.', '1명이 2시간, 방문한 날 끝'],
        ['c-shoe-0.webp', '신발장 줄여 중문 자리 만들기', '중문이 들어갈 폭만큼 신발장을 줄여요.', '1명이 3시간, 방문한 날 끝']
      ],
      pn: '신발장 크기와 문 모양에 따라 달라서, 정면 사진을 보고 견적을 드려요.', logs: ['shoe'], qa: [9, 4, 3, 5]
    },
    sink: {
      name: '싱크대 하부장', job: '싱크대 하부장 리폼', h: '하부장 한 칸을<br>가전 자리로', lead: '싱크대는 그대로 쓰면서 로봇청소기와 식기세척기가 들어갈 칸만 바꿔요.', wipe: 'sink',
      does: [
        ['robot.jpg', '로봇청소기장', '내포 현장이에요. 하부장 한 칸을 비우고 바닥과 콘센트 자리를 맞췄어요.', '1명이 3시간, 방문한 날 끝'],
        ['c-sink-1.webp', '식기세척기장', '자리 만들기부터 연결까지 해드려요. LG, 삼성, 밀레, 지멘스 모두 규격에 맞춰요.', '모델명을 알려주시면 정확해요']
      ],
      pn: '넣을 제품과 하부장 구조에 따라 달라서, 문을 연 사진과 모델명을 보고 견적을 드려요.', logs: [], qa: [7, 8, 5, 10]
    },
    vanity: {
      name: '화장대·서랍장', job: '기타 가구 리폼', h: '안 쓰게 되던 장을<br>손이 가는 서랍으로', lead: '상판은 그대로 두고 안쪽 구조만 바꿔요. 목록에 없는 가구도 사진을 보내 물어보세요.', wipe: 'vanity',
      does: [
        ['c-drawer.webp', '여닫이장을 3단 서랍으로', '세종 현장을 바탕으로 만든 3D 이미지예요. 허리를 굽혀 찾던 물건을 서랍째 꺼내 쓸 수 있어요.', '상판은 그대로 사용'],
        ['p-base.webp', '냉장고장 문짝 달기', '열려 있던 칸에 문을 달아 물건을 가려요. 주방 수납장과 김치냉장고 상부장도 만들어요.', '기존 장과 비슷한 색으로']
      ],
      pn: '가구 상태와 내부 구조에 따라 달라서, 문을 닫은 사진과 연 사진을 보고 견적을 드려요.', logs: ['vanity'], qa: [9, 4, 10, 11]
    }
  };
  const photo = f => f.endsWith('.jpg') ? '현장 사진' : '3D 이미지';
  const tabs = $('tabs'), home = document.querySelector('main'), page = $('cat');
  tabs.innerHTML = `<a href="#stage" data-c="">홈</a>` + Object.entries(cats).map(([k, c]) => `<a href="#cat-${k}" data-c="${k}">${c.name}</a>`).join('');
  const draw = k => {
    const c = cats[k], one = c.logs.length === 1 && cases.find(x => x[1] === c.logs[0]), more = Object.entries(cats).filter(([x]) => x !== k);
    page.innerHTML = `<section class="chead"><div class="in"><div><h1>${c.h}</h1><p class="lead">${c.lead}</p><div class="pills"><a class="pill" href="#quote" data-w="${c.job}">무료견적 받기</a><a class="pill o" href="tel:01075158204">전화하기</a></div></div><div>${wipe(c.wipe, c.name)}<p class="tip">공사 전후를 보여드리는 3D 이미지예요.</p></div></div></section>
      <section class="cdo"><div class="in"><h2>이런 일을 해요</h2><ul class="does">${c.does.map((d, i) => `<li><figure><img src="img/${d[0]}" alt="${d[1]}" loading="lazy"><figcaption>${photo(d[0])}</figcaption></figure><div><h3>${d[1]}</h3><p>${d[2]}</p><p class="t">${d[3]}</p>${i || !one ? '' : `<a class="more" href="https://m.blog.naver.com/doo1846/${one[0]}">블로그에서 이 현장 보기</a>`}</div></li>`).join('')}</ul></div></section>
      <section class="cpay"><div class="in"><div><h2>가격</h2><p class="lead">${c.pn}</p></div>${c.price ? `<dl>${c.price.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl>` : `<ol class="send"><li><b>1</b>전체가 보이는 사진 1~2장</li><li><b>2</b>가까이서 찍은 사진 1장</li><li><b>3</b>동네와 방문 가능한 시간</li></ol>`}</div></section>
      ${c.logs.length > 1 ? `<section class="clog"><div class="in"><h2>블로그에서 자세히 보기</h2><p class="lead">누르면 현장 글로 이동해요. 그림은 현장을 바탕으로 만든 3D 이미지예요.</p><ul class="logs">${c.logs.map(l => caseCard(cases.find(x => x[1] === l))).join('')}</ul></div></section>` : ''}
      <section class="cqa"><div class="in"><h2>많이 물어보세요</h2><div class="list">${c.qa.map(i => qaItem(qas[i])).join('')}</div></div></section>
      <section class="cend"><div class="in"><h2>사진만 보내주세요</h2><p class="lead">될지 안 될지, 몇 시간 걸릴지 먼저 알려드려요.</p><div class="pills"><a class="pill" href="#quote" data-w="${c.job}">무료견적 받기</a><a class="pill o" href="tel:01075158204">전화하기</a></div><nav aria-label="다른 카테고리">${more.map(([x, m]) => `<a href="#cat-${x}">${m.name}</a>`).join('')}</nav></div></section>`;
    startWipes(page);
  };
  let open = '', homeY = 0;
  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  const view = (k, target) => {
    if (k && !cats[k]) k = '';
    const was = open; open = k;
    if (k && !was) homeY = scrollY;
    document.body.classList.toggle('cat', !!k); home.hidden = !!k; page.hidden = !k;
    tabs.querySelectorAll('a').forEach(a => { const on = a.dataset.c === k; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) tabs.scrollTo({ left: a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); });
    document.title = k ? `${cats[k].name} | 네모자리` : title;
    if (k) { if (k !== was) { draw(k); jump(0); } return; }
    page.innerHTML = '';
    if (was) { const el = cards[at]; show.scrollLeft = el.offsetLeft + el.offsetWidth / 2 - show.clientWidth / 2; jump(target ? target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) : homeY); }
  };
  const title = document.title;
  const route = () => { const id = location.hash.slice(1); id.startsWith('cat-') ? view(id.slice(4)) : open && view('', id && id !== 'stage' ? $(id) : null); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
    const id = a.getAttribute('href').slice(1), cat = id.startsWith('cat-');
    if (!cat && !open) return;
    e.preventDefault(); try { history.pushState(null, '', '#' + id); } catch (x) {}
    if (cat) view(id.slice(4)); else { if (id === 'stage') homeY = 0; view('', id === 'stage' ? null : $(id)); }
  });
  addEventListener('popstate', route); addEventListener('hashchange', route);
  view(''); route();

  const menu = document.querySelector('.menu'); menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  const dock = new IntersectionObserver(([e]) => $('dock').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)); dock.observe($('stage'));
}
