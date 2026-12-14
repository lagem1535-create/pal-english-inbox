// bank-auto.mjs 가 쓰는 "문법 확장" 만들기: 동사 변화 · 단수/복수 · 비교급/최상급 · 품사 퀴즈
//   각 함수는 문장(s)에서 문제를 한 개 만들어 돌려주고(못 만들면 null), auto:true 면 "검수 없이 통과(v=2)" 해도 되는 안전한 문제예요.
//   정답은 문장에 원래 들어 있던 말이라 틀릴 수 없고, 오답 보기는 표에 적어 둔 "틀린 형태"나 다른 형태예요.
export const VERBS = [ // [원형, 과거, 과거분사, -ing, 3인칭 단수]
  ['go', 'went', 'gone', 'going', 'goes'], ['come', 'came', 'come', 'coming', 'comes'], ['see', 'saw', 'seen', 'seeing', 'sees'],
  ['take', 'took', 'taken', 'taking', 'takes'], ['give', 'gave', 'given', 'giving', 'gives'], ['eat', 'ate', 'eaten', 'eating', 'eats'],
  ['write', 'wrote', 'written', 'writing', 'writes'], ['speak', 'spoke', 'spoken', 'speaking', 'speaks'], ['break', 'broke', 'broken', 'breaking', 'breaks'],
  ['choose', 'chose', 'chosen', 'choosing', 'chooses'], ['drive', 'drove', 'driven', 'driving', 'drives'], ['fall', 'fell', 'fallen', 'falling', 'falls'],
  ['forget', 'forgot', 'forgotten', 'forgetting', 'forgets'], ['know', 'knew', 'known', 'knowing', 'knows'], ['grow', 'grew', 'grown', 'growing', 'grows'],
  ['fly', 'flew', 'flown', 'flying', 'flies'], ['begin', 'began', 'begun', 'beginning', 'begins'], ['drink', 'drank', 'drunk', 'drinking', 'drinks'],
  ['sing', 'sang', 'sung', 'singing', 'sings'], ['swim', 'swam', 'swum', 'swimming', 'swims'], ['run', 'ran', 'run', 'running', 'runs'],
  ['buy', 'bought', 'bought', 'buying', 'buys'], ['bring', 'brought', 'brought', 'bringing', 'brings'], ['think', 'thought', 'thought', 'thinking', 'thinks'],
  ['teach', 'taught', 'taught', 'teaching', 'teaches'], ['catch', 'caught', 'caught', 'catching', 'catches'], ['make', 'made', 'made', 'making', 'makes'],
  ['say', 'said', 'said', 'saying', 'says'], ['tell', 'told', 'told', 'telling', 'tells'], ['find', 'found', 'found', 'finding', 'finds'],
  ['leave', 'left', 'left', 'leaving', 'leaves'], ['meet', 'met', 'met', 'meeting', 'meets'], ['keep', 'kept', 'kept', 'keeping', 'keeps'],
  ['feel', 'felt', 'felt', 'feeling', 'feels'], ['sleep', 'slept', 'slept', 'sleeping', 'sleeps'], ['build', 'built', 'built', 'building', 'builds'],
  ['send', 'sent', 'sent', 'sending', 'sends'], ['spend', 'spent', 'spent', 'spending', 'spends'], ['sit', 'sat', 'sat', 'sitting', 'sits'],
  ['stand', 'stood', 'stood', 'standing', 'stands'], ['win', 'won', 'won', 'winning', 'wins'], ['lose', 'lost', 'lost', 'losing', 'loses'],
  ['pay', 'paid', 'paid', 'paying', 'pays'], ['hear', 'heard', 'heard', 'hearing', 'hears'], ['do', 'did', 'done', 'doing', 'does'],
  ['get', 'got', 'got', 'getting', 'gets'], ['wear', 'wore', 'worn', 'wearing', 'wears'], ['understand', 'understood', 'understood', 'understanding', 'understands']
];
export const PLURALS = [ // [단수, 복수, 틀린 복수 형태들]
  ['man', 'men', ['mans', 'mens']], ['woman', 'women', ['womans', 'womens']], ['child', 'children', ['childs', 'childrens']], ['foot', 'feet', ['foots', 'feets']],
  ['tooth', 'teeth', ['tooths', 'teeths']], ['mouse', 'mice', ['mouses', 'mices']], ['knife', 'knives', ['knifes', 'knivess']], ['leaf', 'leaves', ['leafs', 'leavess']],
  ['life', 'lives', ['lifes', 'livess']], ['wife', 'wives', ['wifes', 'wivess']], ['city', 'cities', ['citys', 'cityes']], ['country', 'countries', ['countrys', 'countryes']],
  ['family', 'families', ['familys', 'familyes']], ['baby', 'babies', ['babys', 'babyes']], ['story', 'stories', ['storys', 'storyes']], ['box', 'boxes', ['boxs', 'boxies']],
  ['bus', 'buses', ['buss', 'busses']], ['dish', 'dishes', ['dishs', 'dishies']], ['watch', 'watches', ['watchs', 'watchies']], ['class', 'classes', ['classs', 'classies']],
  ['party', 'parties', ['partys', 'partyes']], ['lady', 'ladies', ['ladys', 'ladyes']], ['sheep', 'sheep', []], ['fish', 'fish', []]
];
export const COMPARE = [ // [원급, 비교급, 최상급]
  ['good', 'better', 'best'], ['bad', 'worse', 'worst'], ['big', 'bigger', 'biggest'], ['small', 'smaller', 'smallest'], ['old', 'older', 'oldest'],
  ['young', 'younger', 'youngest'], ['tall', 'taller', 'tallest'], ['long', 'longer', 'longest'], ['fast', 'faster', 'fastest'], ['high', 'higher', 'highest'],
  ['happy', 'happier', 'happiest'], ['easy', 'easier', 'easiest'], ['hot', 'hotter', 'hottest'], ['cold', 'colder', 'coldest'], ['strong', 'stronger', 'strongest'],
  ['large', 'larger', 'largest'], ['early', 'earlier', 'earliest'], ['busy', 'busier', 'busiest'], ['heavy', 'heavier', 'heaviest'], ['cheap', 'cheaper', 'cheapest']
];
const POS_NOTE = {
  전치사: '명사나 대명사 앞에서 장소·시간·방향 등을 나타내는 말이 전치사예요.', 대명사: '이름 대신 쓰는 말(나, 너, 그, 그녀, 우리, 그들 등)이 대명사예요.',
  접속사: '단어·구·문장을 이어 주는 말이 접속사예요.', 관사: '명사 앞에 붙는 a, an, the 가 관사예요.', 조동사: '동사를 도와 가능·의무·추측 등의 뜻을 더하는 말이 조동사예요.',
  명사: '사람·사물·장소 등의 이름을 나타내는 말이 명사예요.', 동사: '동작이나 상태를 나타내는 말이 동사예요.', 형용사: '명사를 꾸미거나 상태를 설명하는 말이 형용사예요.', 부사: '동사·형용사·다른 부사를 꾸며 주는 말이 부사예요.'
};
const POS_ALL = Object.keys(POS_NOTE);
// 단어 → 품사. auto: 헷갈릴 일이 거의 없는 닫힌 품사는 검수 없이 통과
export const POS_WORDS = (() => {
  const m = new Map(); const add = (pos, auto, list) => list.split(' ').forEach((w) => m.set(w, { pos, auto }));
  add('전치사', true, 'in on at with from by about into under between through during across');
  add('대명사', true, 'he she they we him them us you it me mine hers');
  add('접속사', true, 'and but or because although if');
  add('관사', true, 'a an the');
  add('조동사', false, 'can could will would should must might');
  add('명사', false, 'teacher student doctor friend school house city country mother father brother sister family money music morning night year problem question story window door table dinner breakfast lunch library hospital station restaurant weather summer winter birthday language computer picture garden');
  add('형용사', false, 'happy sad angry tired hungry beautiful important difficult ready busy sick famous interesting careful afraid lucky funny quiet dangerous expensive popular');
  add('부사', false, 'quickly slowly carefully always never often usually sometimes already soon again together suddenly finally easily quietly');
  add('동사', false, 'eat write speak teach need want know think believe understand remember forget enjoy learn listen decide explain');
  return m;
})();

export function makers({ pick, shuffle, blank, cap }) {
  const build = (s, t, tp, d, forms, correct, note, prompt) => {
    const uniq = []; for (const f of forms) if (!uniq.some((u) => u.toLowerCase() === f.toLowerCase())) uniq.push(f);
    if (!uniq.some((u) => u.toLowerCase() === correct.toLowerCase())) return null;
    const others = shuffle(uniq.filter((u) => u.toLowerCase() !== correct.toLowerCase())).slice(0, 3);
    if (others.length < 2) return null;
    const opts = [correct].concat(others), order = shuffle(opts.map((_, i) => i)), c = order.map((i) => cap(opts[i], t)), a = order.indexOf(0);
    return { lv: s.lv, ty: 'grammar', tp, d, s: (prompt || '빈칸에 알맞은 말은?') + '\n' + blank(s, t), c, a, why: `정답: ${c[a]}\n${note}\n완성된 문장: ${s.text}`, src: 'tatoeba:' + s.id };
  };
  const find = (s, test) => { const hits = s.toks.map((t) => ({ t, e: test(t.lw) })).filter((x) => x.e); return hits.length ? pick(hits) : null; };
  return {
    tense(s) {
      const h = find(s, (w) => VERBS.find((v) => v.includes(w) && v.filter((x) => x === w).length === 1 && v[0] !== v[1]));
      if (!h) return null; const v = VERBS.find((x) => x.includes(h.t.lw)), role = v.indexOf(h.t.lw);
      const note = `동사 ${v[0]} 의 변화: 원형 ${v[0]} · 과거 ${v[1]} · 과거분사 ${v[2]} · -ing ${v[3]} · 3인칭 단수 ${v[4]}. 문장의 주어·시제·앞의 말(have/has/was 등)을 보고 골라요.`;
      return build(s, h.t, 'g-tense', role === 2 && v[1] !== v[2] ? 3 : 2, v, h.t.lw, note);
    },
    plural(s) {
      const h = find(s, (w) => PLURALS.find((p) => p[1] === w)); if (!h) return null;
      const p = PLURALS.find((x) => x[1] === h.t.lw);
      return build(s, h.t, 'g-plural', 2, [p[0], p[1]].concat(p[2]), p[1], `${p[0]} 의 복수형은 ${p[1]} 예요. (불규칙·-y→-ies·-es 규칙을 기억해요)`);
    },
    compare(s) {
      const h = find(s, (w) => COMPARE.find((c) => c[1] === w || c[2] === w)); if (!h) return null;
      const c = COMPARE.find((x) => x[1] === h.t.lw || x[2] === h.t.lw);
      return build(s, h.t, 'g-compare', 2, [c[0], c[1], c[2], 'more ' + c[0]], h.t.lw, `${c[0]} → 비교급 ${c[1]} → 최상급 ${c[2]}. 둘을 비교하면 than 과 비교급, 셋 이상 중 최고면 the 와 최상급을 써요.`);
    },
    pos(s) {
      const h = find(s, (w) => POS_WORDS.has(w) && !(w === 'will')); if (!h) return null;
      const e = POS_WORDS.get(h.t.lw), idx = s.toks.indexOf(h.t);
      if (e.pos === '전치사' && idx === s.toks.length - 1) return null; // 문장 끝 전치사는 부사처럼 쓰일 수 있어요
      const others = shuffle(POS_ALL.filter((p) => p !== e.pos)).slice(0, 3), opts = [e.pos].concat(others), order = shuffle(opts.map((_, i) => i)), c = order.map((i) => opts[i]), a = order.indexOf(0);
      const mark = s.text.slice(0, h.t.i) + '[' + h.t.w + ']' + s.text.slice(h.t.j);
      return { lv: s.lv, ty: 'grammar', tp: 'g-pos', d: s.lv === 'elementary' ? 1 : 2, s: `다음 문장에서 [${h.t.w}]의 품사는?\n${mark}`, c, a, why: `정답: ${c[a]}\n${POS_NOTE[e.pos]}\n문장: ${s.text}`, src: 'tatoeba:' + s.id, auto: e.auto };
    }
  };
}
