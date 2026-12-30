/* ⚡ 마쯔가 시간 막대와 하루 체크리스트 (와이 12/27, 버터 "세로의 긴 바 … 지금 행동해야 되는 것에 라이트닝 효과 … 지금 시점에 마츠가라면 했을 일 … 클릭하면 상세한 행동 지침" · "일일 내가 활동하는 체크리스트")
   글은 모두 그가 쓴 말과 올린 화면에서. 시각은 한국 시각. 보기와 체크만: 주문·소리·알림·봇은 안 건드림. 체크는 이 폰에만 저장
   끄기: index.html에서 이 파일 줄 하나를 지움 */
(function (root) {
  "use strict";
  /* [끝(10:00부터 센 분), 시각 글자, 막대 글자, 제목, 한 줄, 할 것 [이름표, 할 일, 근거], 그가 한 것] */
  var S = [
    { k: "p", to: 0, h: "준비", n: "볼 종목 고르기", t: "10시 전 · 볼 종목 고르기", d: "새로 급락한 것과 며칠 본 것을 열어 봐요",
      c: [["p1", "며칠 본 종목을 열어 봤어요", "“모든 봐둔거 많다” 12/21"], ["p2", "새로 급락한 종목을 찾았어요", "“급락주들 새로 생기면 다시 찾아봄” 12/22"], ["p3", "왜 떨어졌는지 봤어요. 뉴스, 공모, 워런트, 병합 날짜", "위험이 있다고 빼지는 않았어요. 티즈는 상장폐지 통지를 받은 종목이었어요"], ["p4", "일봉에서 저점을 여러 번 닿았는지 봤어요", "10/18 “제 매매 특징”"], ["p5", "물린 사람이 많은 값이 어디인지 봤어요", "10/18 “제 매매 특징”"], ["p6", "공매도 수량과 이자율을 봤어요", "10/18 “제 매매 특징”"], ["p7", "더 살 돈을 남겼어요", "“600불에 1400불 물타기 대비두고” 12/21"]],
      r: ["12/19 화천: 공모 값, 새 주식 수, 워런트 값, 끝나는 날을 하나씩 셈", "12/21 10:07 화천을 사며 “월요일 600달러 시작”"] },
    { k: "a", to: 65, h: "10시", n: "크게 쏘는 것 보기", t: "10:00~11:05 · 크게 쏘는 것 보기", d: "크게 쏜 차례로 적어 두고, 전날 넘긴 것은 팔지 정해요",
      c: [["a1", "전날 넘긴 것을 팔지 정했어요", "12/10 10:00 팜미 +6.1%"], ["a2", "크게 쏜 종목을 차례로 적었어요", "그가 산 아베, NFT, 티즈, 머스탱은 11:01이 가장 높았어요"], ["a3", "이미 오른 것은 조금만 샀어요", "“이미 오른건 소액으로만” 12/26"], ["a4", "아직 안 쏜 것 중에 모은 흔적이 보이는 것을 봤어요", "“시간외서 매집 다돌렸더만” 12/28 프레이트. 그가 무엇을 보고 매집이라 했는지는 몰라요. 앱의 매집 표시로는 오를 종목을 못 가려냈어요"]],
      r: ["12/30 10~11시 GMEX “전량매도”, 본인 말로 90%. 11시에 알려 주려 했는데 그 전에 오름", "12/29 10시 앞뒤 타오핑을 보고 “걍 11시에 보면 되는걸”. 엑스체인지 텍은 “ㅂㅂㅂㅂ 오랫동안 힘들었어”, 판 것으로 보임", "12/17 “카증은 11시에 풀리니 11시에 올게요”", "12/21 10:20 화천 −1.6%에 버림 “매도벽이 어마어마하네”"] },
    { k: "b", to: 120, h: "11시", n: "꺼진 것에 자리 잡기", t: "11:05~12:00 · 꺼진 것에 자리 잡기", d: "크게 쏘고 전날 값 아래로 내려간 것이 버티는지 봐요",
      c: [["b1", "크게 쏘고 전날 값 아래로 내려갔어요", "“크게 쏘고 금방 설거지해서 음전간애들” 12/23"], ["b2", "안 흐르고 15분 넘게 버텨요", "“음전 시세에서 안흐르고 10분이상 버티는” 12/23. 15분은 버터가 정했어요. 더 일찍 들고 있던 적도 있어요(티즈, 아베)"], ["b3", "나쁜 소식 없이 빠졌는지 의심해 봤어요", "“악재가 없는데 패닉셀?” 12/23"], ["b4", "깨지면 나갈 값을 적었어요", "“33깨지면 ㅈㅈ” 12/16"], ["b5", "한 번에 다 넣지 않았어요", "“600불에 1400불 물타기 대비두고” 12/21"], ["b6", "애매하면 바로 나왔어요", "“애매해서 빠져야겠다” 12/28 20/20, “널뛰기라 일단 나감 애매하네” 12/28 707"]],
      r: ["12/30 11:07 뉴스가 뜬 CDT를 들고 있다가 11:20쯤 “전량매도”, “진짜 무서웠어요”. 판 값은 안 보임", "12/29 11:16~11:36 CID 홀드코가 빠지는 동안 두 번 넘게 더 삼. 11:19 “1년최저를 뚫는다고?”, 11:36 “떨어지면 물타면돼”. 버릴 값은 안 적음", "12/28 11:36 COOT를 사서 11:47쯤 “전량익절”", "12/28 11:02 20/20을 사서 11:30쯤 나옴", "12/24 11:24 티즈 평균 0.0880, 전날보다 −15% “음전배팅 본장서 보자”", "12/23 11:48 아베 평균 0.2362 “데이종배 본장에서 만나”"] },
    { k: "c", to: 360, h: "12시", n: "튀면 전부 팔기", t: "12:00~16:00 · 지켜보다 튀면 전부 팔기", d: "든 것을 지켜보다 튀면 팔았어요. 12/28과 12/9~21에는 이때도 짧게 사고팔았어요",
      c: [["c1", "튀었을 때 전부 팔았어요", "“20-30% 수익구간에서 전량 정리” 10/18. 실제로 이긴 것은 절반이 +5~14%에서 팔렸어요"], ["c2", "매도벽이 두껍거나 단타가 붙으면 나왔어요", "“단타붙음 걍 나간다” 12/21"], ["c3", "버릴 값이 깨지면 버렸어요", "“저점 깨지면 전 포지션 정리” 11/9"], ["c4", "더 샀다면 평균 근처나 아래에서만 샀어요", "“불타기는 안해요 아래 오거나 평단근처에만” 11/7"], ["c6", "5분봉에 거래가 붙는지 봤어요", "“5분봉 수급 짱짱하면 전고 뛰어넘겠네” 12/28 타오핑"], ["c5", "꼬이는 날은 멈췄어요", "“오늘 자꾸 꼬여서 스톱할랜다” 12/21"]],
      r: ["12/28 노스스타 “일봉 최저 깨짐 손절”. 13:20쯤으로 어림", "12/28 13:05~13:30 타오핑을 사서 15:15쯤 “전량익절”, 어림 +14~21%", "12/28 15:25 707을 오르는 중에 사서 16:00쯤 나옴, 어림 −4~−10%", "12/24 12:49 티즈 “0.15 전량익절”, 약 +70%", "12/24 13:18 허브 “0.13 전량익절”, 약 +29%", "12/21 11:50 GMEX +4.3% “단타붙음 걍 나간다”"] },
    { k: "d", to: 480, h: "16시", n: "넘길 것 남기기", t: "16:00~18:00 · 데이장 접고 넘길 것 남기기", d: "안 튀고 안 흐른 것만 남기고 나머지는 정리해요",
      c: [["d1", "넘길 것과 팔 것을 나눴어요", "“너로 종배한다 본장서 보자” 12/23 16:15 NFT"], ["d2", "넘길 것마다 버릴 값을 다시 적었어요", "“저점 깨지면 나갈예정” 11/18"], ["d3", "망가진 것은 정리했어요", "“망가져서 걍 빨리 정리했구” 12/23 아베"], ["d4", "크게 쏘고 꺼진 뒤 오래 버틴 것 하나를 골랐어요", "“벌만큼 벌었구 얘로 스윙감” 12/28 박스라잇"]],
      r: ["12/28 16:04 박스라잇. +203%까지 쏘고 내려와 0.11~0.12에서 세 시간쯤 버틴 뒤", "12/15 16:38 아까 판 종목을 되사서 3분 뒤 +9.2%", "17~18시에는 거의 안 삼. 12/9~21에 다섯 번뿐"] },
    { k: "e", to: 600, h: "18시", n: "안 흐르면 기다리기", t: "18:00~20:00 · 안 흐르면 기다리기", d: "새것을 급히 사지 않고, 든 것이 안 흐르는지 봐요",
      c: [["e1", "든 것이 안 흐르는지 봤어요", "“안흐른다는거 자체가 80%는 성공한듯” 12/24 18:19 머스탱"], ["e2", "크게 쏘면 바로 팔았어요", "“프리장때 크게 쏘는거 확인후 시장가로 차익실현” 10/18"], ["e3", "그 뒤 거래 많은 종목 중 저점인 것을 둘러봤어요", "10/18 “제 매매 특징”"]],
      r: ["12/15 18:20 가장 큰돈을 넣은 CDT가 6분 뒤 −18.3%", "12/9~21에 이 시간에 처음 보는 종목을 산 적은 없음"] },
    { k: "f", to: 810, h: "20시", n: "나눠 모으고 걸어 두기", t: "20:00~23:30 · 나눠 모으고 주문 걸어 두기", d: "살 값의 폭을 정해 나눠 담고, 뉴스로 쏘는 것은 짧게 봐요",
      c: [["f1", "모을 값의 폭을 적었어요", "“0.21 - 0.23까지” 11/7"], ["f2", "주문을 걸어 두고 쫓지 않았어요", "“조건주문 두고 딴거 보러감” 12/15"], ["f3", "뉴스로 산 것이 틀리면 버렸어요", "“-10%에 걍 버린다” 12/22 디코이"], ["f4", "차트가 망가지면 미련 두지 않고 다음 것을 찾았어요", "“차트 망가지니까 희망도 사라졌네 … 다른거 스윙잡을거 찾아야겠다” 12/28 박스라잇"], ["f5", "최저가에서 지키는지 보고, 유통주식과 공매도도 봤어요", "“최저라인이랑 일치하고 지켜봐야겠다” 12/28 엑스체인지 텍"]],
      r: ["12/29 22~23시 캘런 JMB에 들어갔다가 개미가 몰리자 바로 나옴", "12/28 박스라잇을 20:10쯤 0.154까지 오를 때 팔았다는 글이 없음. 21:30쯤 산 무렵 값으로 돌아옴", "12/28 22:11 엑스체인지 텍의 유통주식, 공매도, 대차이자율을 정리해 올림. 샀다는 글은 없음", "12/15 20:37~22:36 뉴젠을 다섯 번 나눠 모음", "12/22 22:55 파월 맥스 평균 1.67, 화면 값 1.92"] },
    { k: "g", to: 1200, h: "본장", n: "튀면 팔고 끝", t: "23:30~06:00 · 기다린 것이 튀면 팔고 끝", d: "튀면 전부 팔고 끝내요. 들고 자지 않아요",
      c: [["g1", "기다린 것이 튀어 전부 팔았어요", "“전량익절” 12/25 01:06 머스탱, 약 +47%"], ["g2", "잘 벌었으면 그만뒀어요", "“돈좀 잘벌었다 싶은 생각들면 그만하기” 12/26"], ["g3", "피곤하면 멈췄고, 들고 자지 않았어요", "“피곤하면 매매 중단 수면매매하지 않기” 12/26"]],
      r: ["12/30 06:34 CID 홀드코가 0.22에 닿아 다 팔림. 평균 0.1132에서 약 +94%. 00:06에 주문을 걸고 “안봐야겠다”", "12/25 01:06 머스탱을 팔고 “매매는 여기서 끝낼게요”", "01:30부터 아침까지는 기록이 거의 없음"] }
  ];
  /* 마쯔가 타임라인 = 매일 체크리스트 (버터 12/28 01:38 "마츠가의 타임라인을 정리해서 내가 체크리스트 확인할 수 있도록 만들라는 거잖아")
     [10:00부터 센 분, 시각, 그가 그 시각에 한 것, 체크할 것]. 12/23~25의 음전배팅 이틀과 12/28 하루(버터 12/29 00:47 "타임라인하고 체크리스트 수정해줘")가 뼈대, 12/29 두 줄(아이, 버터 12/29 "오늘 마쯔가 행동도 타임라인에 넣어줘". 11:41 캡처까지, 시각은 "몇 분 전"에서 셈, 값은 그의 화면), 12/29 밤~12/30 다섯 줄(아이, 버터 12/30 "응 타임라인에 넣어줘". 12:11 캡처까지, 06:34는 로빈후드 1분봉이 0.22에 처음 닿은 때), 빈 시간은 다른 날. 12/28 값은 로빈후드와 야후의 그 시각 값이고 그의 체결 값이 아님. 시각은 화면이나 글에 찍힌 것. 체크는 위 칸들과 같이 씀 */
  var TL = [
    [-240, "10시 전", "12/21 “모든 봐둔거 많다”", ["p1", "p3"]],
    [0, "10:00", "12/10 전날 넘긴 팜미를 +6.1%에 팔았어요", ["a1"]],
    [41, "10:41", "12/28 프레이트가 쏘기 전에 0.70쯤에서 샀어요. 10분 뒤 쏘자 11:00쯤 “전량매도”, 그때 1.04~1.38", ["a4"]],
    [61, "11:01", "12/23 아베와 NFT, 12/24 티즈와 머스탱이 가장 높이 쏜 시각이에요", ["a2", "a3"]],
    [67, "11:07", "12/30 GMEX를 “가자” 하고 전부 판 뒤(본인 말로 90%), 뉴스가 뜬 CDT를 평균 0.644쯤에 들고 있었어요. 그때 0.6532. “계속 기다렸는데”", []],
    [76, "11:16", "12/29 CID 홀드코가 전날 값 아래로 꺼지자 더 샀어요. “물다탔으니 기다려봐야지”. 그때 0.1574, 그의 평균 0.152쯤", []],
    [80, "11:20", "12/30 CDT를 전부 팔았어요(시각은 어림). “진짜 무서웠어요 다른거 또 보고 공유할게요”. 판 값은 안 보여요", []],
    [84, "11:24", "12/24 전날보다 15% 아래인 티즈를 들고 있었어요. “음전배팅 본장서 보자”", ["b1", "b2"]],
    [90, "11:30", "12/28 20/20을 28분 만에 놓았어요. “애매해서 빠져야겠다”. 바로 COOT로 옮겨 11:47쯤 “전량익절”", ["b6"]],
    [91, "11:31", "12/29 CID 홀드코가 더 빠지자 또 샀어요. “걍 풀로 긁는다 평단 맞춰야지 불안해서 못살겠네”. 11:35에 0.1451, 평균 0.139쯤. 11:41까지 판 글은 없어요", []],
    [108, "11:48", "12/23 아베를 들고 있었어요. “데이종배 본장에서 만나”", ["b4", "b5"]],
    [169, "12:49", "12/24 티즈를 약 +70%에 전부 팔았어요. 13:18에는 허브를 약 +29%에 전부 팔았어요", ["c1"]],
    [200, "13:20", "12/28 노스스타 “일봉 최저 깨짐 손절”(시각은 어림). 그 무렵 전날보다 25% 넘게 빠진 타오핑을 샀어요", ["c3"]],
    [247, "14:07", "12/24 안 튄 머스탱은 그대로 들고 있었어요. “정규장에서 보장”", ["c4"]],
    [315, "15:15", "12/28 “5분봉 수급”을 보던 타오핑을 전부 팔았어요. 어림 +14~21%", ["c6"]],
    [332, "15:32", "12/23 아베가 +40%였어요. 16:15에 “망가져서 걍 빨리 정리했구”", ["d3"]],
    [364, "16:04", "12/28 박스라잇을 0.113~0.115쯤에서 골랐어요. “벌만큼 벌었구 얘로 스윙감”. 세 시간쯤 버틴 뒤였어요", ["d4"]],
    [375, "16:15", "12/23 NFT를 넘기기로 했어요. “너로 종배한다 본장서 보자”", ["d1", "d2"]],
    [499, "18:19", "12/24 머스탱을 계속 기다렸어요. “안흐른다는거 자체가 80%는 성공한듯”", ["e1"]],
    [690, "21:30", "12/28 박스라잇이 0.154까지 갔다가 산 무렵 값으로 돌아왔어요. “조졌네 차트 망가지니까”", ["f4"]],
    [708, "21:48", "12/22 뉴스 보고 탄 디코이가 밀렸어요. “-10%에 걍 버린다”", ["f3"]],
    [724, "22:04", "12/28 엑스체인지 텍. “최저라인이랑 일치하고 지켜봐야겠다 얘로 스윙잡아야지”. 샀다는 글은 없어요", ["f5"]],
    [750, "22~23시", "12/29 캘런 JMB에 “오 가겠다 진입”. 한 시간 안에 “어헉구 개미몰이 왔네 나가야지”. 산 값과 판 값은 안 보여요", []],
    [846, "00:06", "12/30 CID 홀드코 평균 0.1132, 그때 0.1191. “시세 괜찮아보여서 시감걸구 안봐야겠다”. 전날 밤 10시 50분에 이미 “0.22 곧”이라고 적었어요", []],
    [906, "01:06", "12/25 머스탱을 약 +47%에 전부 팔았어요. “전량익절”", ["g1"]],
    [907, "이어서", "12/25 “매매는 여기서 끝낼게요”", ["g2", "g3"]],
    [1234, "06:34", "12/30 CID 홀드코가 애프터에서 0.22에 닿았어요. 아침에 “0.22에 다팔렸네요”, “하루내내 기다림 성공”. 평균에서 약 +94%. 파산 신청을 한 종목이에요", []]
  ];
  /* 베타: 여덟 칸을 네 구간으로 합침 (버터 12/29 14:17 "시간별로 본 내용을 보면 지저분해 … 구간들을 좀 합칠 수 있는 시간대 구간이 있으면 그렇게 해 봐"). 체크 이름표는 위 S와 같음
     w = 힘 줄 곳. 근거: 그의 말 ("자주이용하는 꿀팁" 12/23, "요즘 제가 하는 방식" 12/25)과 12/9~21에 글로 올린 산 것 141번 중 80번이 ②. o = 후보를 고를 때 쓰는 옛 칸 */
  var S4 = [
    { k: "A", to: 65, o: 1, f: 2, h: "~11시", n: "고르기", w: "준비", t: "① 11:05까지 · 크게 쏜 것 고르기", d: "크게 쏜 차례로 적어 둬요. 이미 오른 것은 조금만 사요", ks: ["a2", "p3"], m: ["a1", "a3", "a4", "p1", "p2", "p4", "p5", "p6", "p7"], from: ["p", "a"] },
    { k: "B", to: 360, o: 3, f: 5, h: "11시~", n: "잡고 튀면 팔기", w: "가장 중요", t: "② 11:05~16:00 · 꺼진 것 잡고, 튀면 전부 팔기", d: "하루 힘의 대부분을 여기에 써요. 고른 것이 꺼져서 버티면 한두 개만 잡고, 튀면 전부 팔아요", ks: ["b1", "b2", "b4", "c3", "c1", "b6"], m: ["b3", "b5", "c2", "c4", "c6", "c5"], from: ["b", "c"] },
    { k: "C", to: 810, o: 5, f: 1.4, h: "16시~", n: "남긴 것만", w: "쉬엄", t: "③ 16:00~23:30 · 남긴 것만 기다리기", d: "새로 찾아다니지 않고, 안 흐르는 것만 들고 있어요. 그가 가장 크게 진 것도 이 시간에 새로 산 것이었어요 (12/15 18:20 CDT −18.3%)", ks: ["d1", "e2"], m: ["d2", "d3", "d4", "e1", "e3", "f1", "f2", "f3", "f4", "f5"], from: ["d", "e", "f"] },
    { k: "D", to: 1200, o: 7, f: 1.8, h: "본장", n: "팔고 끝", w: "중요", t: "④ 23:30~01:30 · 튀면 팔고 끝", d: "기다린 것이 튀면 전부 팔고 끝내요. 들고 자지 않아요", ks: ["g1", "g2"], m: ["g3"], from: ["g"] }
  ].map(function (x) { var c = {}; S.forEach(function (y) { y.c.forEach(function (q) { c[q[0]] = q; }); }); x.c = x.ks.concat(x.m).map(function (k) { return c[k]; }); x.r = S.reduce(function (a, y) { return x.from.indexOf(y.k) < 0 ? a : a.concat(y.r); }, []); return x; });
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  /* t(시각) → {i 지금 칸, day 체크를 모으는 날(06:00에 바뀜), off 장이 쉬는 날} */
  function at(t, E, Q) {
    Q = Q || S;
    var k = new Date(t + 324e5), m = k.getUTCHours() * 60 + k.getUTCMinutes(), d = new Date(t + 324e5 - 216e5), off = !!E && E.zone(t).k === "off", i, x = m >= 600 ? m - 600 : m < 360 ? m + 840 : -1;
    if (off || x < 0) i = 0; else for (i = Q === S ? 1 : 0; i < Q.length - 1 && x >= Q[i].to; i++);
    return { i: i, off: off, x: off ? -240 : x, day: d.toISOString().slice(0, 10) };
  }
  var X = { S: S, S4: S4, TL: TL, at: at, all: TL.reduce(function (a, r) { return a.concat(r[3]); }, []) }; root.BXDAY = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";
  if (typeof document === "undefined" || !document.body || window.__mzday) return; window.__mzday = 1;
  var D = window.BXDAY, B4 = /\/bix2\/(index\.html)?$/.test(location.pathname), S = B4 ? D.S4 : D.S, ALL = B4 ? S.reduce(function (a, x) { return a.concat(x.ks); }, []) : D.all, OLD = false, KEY = "bx:mzday", OFF = "bx:mzbar", BETA = /\/bix2\/(index\.html)?$/.test(location.pathname), ST = {}, bar, pop = null, MORE = false, sel = 0, sig = "";
  try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  if (!ST || typeof ST !== "object" || Array.isArray(ST)) ST = {};
  function save() { try { Object.keys(ST).sort().slice(0, -40).forEach(function (k) { delete ST[k]; }); localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function hid() { try { return localStorage.getItem(OFF) === "0"; } catch (e) { return false; } }
  function now() { return D.at(Date.now(), window.BXE, S); }
  function got(d) { var o = ST[d] || {}; return ALL.filter(function (k) { return o[k]; }).length; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var css = document.createElement("style");
  css.textContent = "body.mzr{padding-left:36px}body.mzr>header{margin-left:-36px}body.mzr>main{padding-left:5px;padding-right:6px}body.mzr .bx-pl{gap:3px!important}body.mzr .bx-pl>div{padding:4px 5px!important}#mzb{position:fixed;left:0;width:35px;z-index:4;display:none;flex-direction:column;gap:3px;padding:5px 2px;background:#0B1628;border-right:1px solid #24344F;font-family:-apple-system,'Noto Sans KR',Roboto,sans-serif}body.mzr #mzb{display:flex}" +
    "#mzb button{white-space:nowrap;letter-spacing:-.3px;flex:1 1 0;min-height:0;width:100%;border:1px solid #24344F;border-radius:9px;background:#13233D;color:#8C9BB4;font:700 11px/1.1 -apple-system,'Noto Sans KR',Roboto,sans-serif;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center;position:relative}#mzb button.dn{color:#5E6E89;background:#0E1A2E}" +
    "#mzb button.on{flex:0 0 auto;padding:7px 0;border:1.5px solid #F5C451;background:#3A2E0E;color:#FFF3CF;flex-direction:column;gap:4px;animation:mzg 2.6s infinite}#mzb button.on i{position:absolute;inset:-40% 0;background:linear-gradient(180deg,transparent 42%,rgba(255,240,190,.75) 50%,transparent 58%);transform:translateY(-60%);animation:mzs 2.6s infinite}#mzb button.on svg{width:20px;height:24px;flex:none;animation:mzf 2.6s infinite;position:relative}#mzb button.on span{writing-mode:vertical-rl;text-orientation:upright;font-size:14px;font-weight:800;letter-spacing:-1px;word-spacing:-5px;line-height:1.2;white-space:nowrap;position:relative}#mzb button.on small{font-size:10.5px;color:#F5C451;position:relative}" +
    "#mzb button.ck{flex:none;height:44px;flex-direction:column;border-color:#34D399;color:#34D399;font-size:11.5px;gap:2px}#mzb button.xx{flex:none;height:26px;border:0;background:none;color:#8C9BB4;font-size:15px}#mzo{position:fixed;left:0;top:46%;z-index:4;width:24px;height:64px;border:1.5px solid #F5C451;border-left:0;border-radius:0 12px 12px 0;background:#3A2E0E;padding:0;display:none}#mzo svg{width:14px;height:18px}" +
    "@keyframes mzg{0%,100%{box-shadow:0 0 5px rgba(245,196,81,.35)}8%{box-shadow:0 0 20px 3px rgba(255,226,130,.95)}14%{box-shadow:0 0 6px rgba(245,196,81,.4)}20%{box-shadow:0 0 16px 2px rgba(255,226,130,.8)}40%{box-shadow:0 0 7px rgba(245,196,81,.4)}}@keyframes mzs{0%{transform:translateY(-60%)}30%,100%{transform:translateY(60%)}}@keyframes mzf{0%,12%,24%,100%{opacity:1}6%,18%{opacity:.25}}@media(prefers-reduced-motion:reduce){#mzb *{animation:none!important}#mzb button.on i{display:none}}" +
    "body.mzr:has(.xlc.xlc-fs) #mzb,body.mzr:has(#bxlock) #mzb,body:has(.xlc.xlc-fs) #mzo,body:has(#bxlock) #mzo{display:none!important}" +
    "#mzp .in{max-height:86%;overflow-y:auto;padding:14px 14px 18px;overscroll-behavior:contain}#mzp h3{margin:0;font-size:18px;line-height:1.35}#mzp .tp{display:flex;align-items:center;gap:8px;margin-bottom:8px}#mzp .tp b{flex:1;font-size:14px;color:#A9B5C9}#mzp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#0B1628;color:#fff;font-size:15px}" +
    "#mzp .mzl{display:flex;gap:5px;overflow-x:auto;margin:0 -14px 12px;padding:0 14px;scrollbar-width:none}#mzp .mzl button{flex:none;min-height:42px;padding:0 13px;border-radius:21px;border:1px solid #2B3D5C;background:#13233D;color:#A9B5C9;font:700 13.5px/1 -apple-system,'Noto Sans KR',Roboto,sans-serif}#mzp .mzl button.on{background:#fff;color:#0B1628}#mzp .mzl button.nw{border-color:#F5C451}#mzp .mzl button.nw:not(.on){color:#F5C451}" +
    "#mzp .dd{color:#E8EEF8;margin:4px 0 12px;font-size:15px}#mzp label{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-top:1px solid #24344F;min-height:48px;cursor:pointer}#mzp input{flex:none;width:24px;height:24px;margin:0;accent-color:#34D399}#mzp label span{font-size:15.5px;line-height:1.4;color:#fff}#mzp label small{display:block;font-size:12.5px;color:#A9B5C9;margin-top:2px}#mzp label.ok span{color:#8C9BB4}#mzp h4{margin:16px 0 4px;font-size:14px;color:#F5C451}#mzp .rr{margin:0;padding-left:18px;color:#C9D3E3;font-size:14px;line-height:1.55}" +
    "#mzp .tl{position:relative;padding-left:62px;border-left:0}#mzp .tl+.tl{border-top:1px solid #24344F}#mzp .tl{padding-top:10px;padding-bottom:6px}#mzp .tl>b{position:absolute;left:0;top:11px;width:56px;font-size:14px;color:#A9B5C9;font-variant-numeric:tabular-nums}#mzp .tl>p{margin:0;font-size:13.5px;line-height:1.45;color:#A9B5C9}#mzp .tl label{border-top:0;padding:8px 0;min-height:44px;align-items:center}#mzp .tl.nw{background:#3A2E0E;margin:0 -14px;padding-left:76px;padding-right:14px;border-top:1px solid #F5C451;border-bottom:1px solid #F5C451}#mzp .tl.nw>b{left:14px;color:#FFE27A}#mzp .tl.nw>b small{display:block;font-size:12px;color:#F5C451}#mzp .tl.nw>p{color:#F2E3BC}" +
    "#mzp .cd{margin:8px 0 6px;padding:10px;border:1px solid #F5C451;border-radius:12px;background:#0B1628}#mzp .cd h4{margin:2px 0 4px}#mzp .cd .go+h4{margin-top:12px}#mzp .cd p{margin:4px 0;font-size:13px;line-height:1.45;color:#A9B5C9}#mzp .pr{padding:7px 0;border-top:1px solid #24344F;font-size:14px;color:#E8EEF8}#mzp .pr b{font-size:15.5px;color:#fff}#mzp .pr small{display:block;font-size:12.5px;color:#A9B5C9}#mzp .go .hd{border-color:#F5C451}#mzp .tl .cd{margin:16px 0 6px -62px}" +
    "#mzp .go{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#mzp .go button{min-height:44px;padding:4px 12px;border:1px solid #3B4C69;border-radius:10px;background:#0B1628;color:#fff;font:700 14px/1.3 -apple-system,'Noto Sans KR',Roboto,sans-serif;text-align:left}#mzp .go small{display:block;font-weight:400;font-size:12px;color:#A9B5C9}#mzp .go .d{color:#6CA6FF}#mzp .go .u{color:#FF6B6B}#mzp .ft{margin-top:14px;font-size:12.5px;color:#8C9BB4}";
  if (B4) css.textContent += "#mzp .go{background:none;border:0;padding:0;box-shadow:none;width:auto;height:auto;min-height:0;justify-content:flex-start}#mzp .f4{border:1px solid #24344F;border-radius:14px;padding:10px 12px;margin-top:8px;background:#0E1A2E}#mzp .f4.top{border-color:#F5C451}#mzp .f4.nw{background:#3A2E0E;border:2px solid #F5C451}#mzp .f4 .h b{display:block;font-size:15.5px;line-height:1.35;color:#fff}#mzp .f4 .h em{font-style:normal;font-size:12.5px;font-weight:700;color:#A9B5C9}#mzp .f4.top .h em,#mzp .f4.nw .h em{color:#F5C451}#mzp .f4>p{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:#A9B5C9}#mzp .f4.nw>p{color:#F2E3BC}#mzp .f4 label{min-height:44px;margin:0;padding:6px 0;align-items:center}";
  document.head.appendChild(css);
  var BOLT = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M12 1L3 14h6l-2 9 10-14h-6z" fill="#FFE27A" stroke="#F5C451" stroke-width="1"/></svg>';
  /* 시간에 맞는 후보를 앱이 모아 둠 (버터 12/28 01:46 "종목을 모아 놓는 것까지는 네가 할 수 있는 거잖아. 후보를 골라 놓는 거")
     장 전: 아이 위클리에서 5거래일 안에 급등한 것 · 장 중: 레이더에 뜬 것 중 +80% 넘게 쏜 것을 꺼져서 버티는 것 / 아직 위인 것으로 나눔. 분과 저점은 마쯔가 눈(mzeye.js)과 같은 셈 */
  function live() {
    var A = ((window.__xD && window.__xD.items) || []).map(function (x) { var p = +x.pc, h = Math.max(+x.hi || 0, +x.rh || 0), l = +x.rh; return p > 0 && h > p && l > 0 ? { s: x.s, h: h / p - 1, g: l / p - 1, red: l < p, held: -1 } : null; }).filter(Boolean).sort(function (a, b) { return b.h - a.h; });
    A.slice(0, 12).forEach(function (o) { var v = null; try { v = window.__mzEye && __mzEye.view(o.s); } catch (e) {} if (v) { o.h = Math.max(o.h, v.up); o.g = v.g; o.red = v.red; o.held = v.held; o.L = v.L; } }); return A.sort(function (a, b) { return b.h - a.h; });
  }
  function px(p) { return !(p > 0) ? "" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function chip(x) { return '<button type="button" data-mz="s" data-s="' + esc(x.s) + '"' + (x.red && x.held >= 15 ? ' class="hd"' : "") + ">" + esc(x.s) + " <span class='u'>" + pct(x.h) + "</span><small>지금 <span class='" + (x.g < 0 ? "d" : "u") + "'>" + pct(x.g) + "</span>" + (x.red && x.held >= 0 ? " · " + x.held + "분째 버팀" + (x.L ? "<br>버틴 저점 " + px(x.L) : "") : "") + "</small></button>"; }
  function cand(i, n) {
    if (B4) i = i < 1 && (n.off || n.x < 0) ? 0 : S[i].o;
    if (n.off || n.x < 0) {
      var P = i < 1 && window.BXSG && BXSG.prep && BXSG.prep(); if (i > 0) return "<div class='cd'><h4>후보</h4><p>장이 열리면 이 시간에 맞는 종목을 여기에 모아 둘게요</p></div>"; if (!P) return "";
      return "<div class='cd'><h4>장 열기 전 후보 " + P.L.length + "종목</h4><p>" + P.d + "까지 5거래일 안에 급등한 것이에요. 지금 얼마나 빠졌는지는 장이 열려야 보여요</p>" + P.L.slice(0, MORE ? 99 : 6).map(function (x) { return '<div class="pr"><b>' + esc(x.s) + "</b> " + esc(x.c) + " · 급등 " + x.z + "<small>" + esc(x.w || "위험 서류는 직접 확인해요") + "</small>" + (window.BXNW && BXNW.line(x.s) ? "<small style='color:#F5C451'>📰 " + esc(BXNW.line(x.s)) + "</small>" : "") + "</div>"; }).join("") + (P.L.length > 6 ? '<div class="go"><button type="button" data-mz="m">' + (MORE ? "접기" : "나머지 " + (P.L.length - 6) + "종목 더 보기") + "</button></div>" : "") + "</div>";
    }
    var A = live(), B = A.filter(function (x) { return x.h >= .8; }), R = B.filter(function (x) { return x.red; }).sort(function (a, b) { return b.held - a.held; }), U = B.filter(function (x) { return !x.red; }), late = i >= 4, h = "";
    if (i > 1 || R.length) h += "<h4>" + (late ? "꺼져서 버티는 것 (노란 칸은 15분 넘음)" : "크게 쏘고 꺼진 것 (노란 칸은 15분 넘음)") + "</h4>" + (R.length ? "<div class='go'>" + R.slice(0, 8).map(chip).join("") + "</div>" : "<p>지금은 없어요. +80% 넘게 쏘고 전날 값 아래로 내려오면 여기에 떠요</p>");
    if (U.length) h += "<h4>크게 쏘고 아직 위인 것</h4><div class='go'>" + U.slice(0, 6).map(chip).join("") + "</div>";
    if (!B.length) h += (h ? "" : "<h4>크게 쏜 것</h4>") + (A.length ? "<p>아직 +80% 넘게 쏜 종목이 없어요. 지금 많이 쏜 차례예요</p><div class='go'>" + A.slice(0, 5).map(chip).join("") + "</div>" : "<p>아직 레이더에 뜬 종목이 없어요</p>");
    return "<div class='cd'>" + h + "<p>레이더에 뜬 종목만 골랐어요. 누르면 차트로 가요</p></div>";
  }
  function pct(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(0) + "%"; }
  function find(k) { return S.reduce(function (a, x) { return a || x.c.filter(function (q) { return q[0] === k; })[0]; }, null); }
  /* 그의 시각 순서대로: 그가 한 것 → 내 체크. 지금 줄은 번개로 밝힘 */
  function line(n, o) {
    var w = n.off || n.x < 0 ? 0 : -1; D.TL.forEach(function (r, i) { if (!n.off && n.x >= r[0]) w = i; }); if (!n.off && w < 0) w = 0;
    return "<h3>마쯔가 타임라인으로 체크하기</h3><p class='dd'>작은 글씨는 그가 그 시각에 한 것이에요. 나도 했으면 체크해요</p>" + D.TL.map(function (r, i) { return '<div class="tl' + (i === w ? " nw" : "") + '"><b>' + r[1] + (i === w ? "<small>⚡ " + (n.off || n.x < 0 ? "준비" : "지금") + "</small>" : "") + "</b><p>" + esc(r[2]) + "</p>" + (i === w ? cand(n.i, n) : "") + r[3].map(function (k) { var q = find(k); return '<label class="' + (o[k] ? "ok" : "") + '"><input type="checkbox" data-c="' + k + '"' + (o[k] ? " checked" : "") + "><span>" + esc(q[1]) + "</span></label>"; }).join("") + "</div>"; }).join("");
  }
  /* 네 구간: 지금 구간은 크게 펼치고 나머지는 한 줄 */
  function four(n, o) {
    function box(k) { var q = find(k); return '<label class="' + (o[k] ? "ok" : "") + '"><input type="checkbox" data-c="' + k + '"' + (o[k] ? " checked" : "") + "><span>" + esc(q[1]) + "</span></label>"; }
    return "<h3>오늘 하루 네 구간</h3><p class='dd'>지금 구간 하나에만 집중해요</p>" + S.map(function (x, i) { var on = i === n.i, c = x.ks.filter(function (k) { return o[k]; }).length; return '<div class="f4' + (on ? " nw" : "") + (x.w === "가장 중요" ? " top" : "") + '"><div class="h"><b>' + esc(x.t) + "</b><em>" + (on ? "⚡ 지금 · " : "") + x.w + (on ? "" : " · " + c + "/" + x.ks.length) + "</em></div><p>" + esc(x.d) + "</p>" + (on ? x.ks.map(box).join("") + cand(i, n) : "") + "</div>"; }).join("") + '<div class="go"><button type="button" data-mz="o">' + (OLD ? "시각별 기록 접기" : "마쯔가가 시각별로 한 것 모두 보기") + "</button></div>" + (OLD ? line(n, o) : "");
  }
  function body() {
    var n = now(), s = S[Math.max(0, sel)], o = ST[n.day] || {}, c = got(n.day), h = '<div class="tp"><b>오늘 체크 ' + c + "/" + ALL.length + '</b><button type="button" data-mz="x" aria-label="닫기">✕</button></div><div class="mzl"><button type="button" data-mz="t" data-i="-1" class="' + (sel < 0 ? "on" : "") + '">⚡ 타임라인</button>' + S.map(function (x, i) { var a = x.c.filter(function (q) { return o[q[0]]; }).length; return '<button type="button" data-mz="t" data-i="' + i + '" class="' + (i === sel ? "on " : "") + (i === n.i ? "nw" : "") + '">' + (i === n.i ? "⚡ " : "") + x.h + (a ? " " + a + "/" + x.c.length : "") + "</button>"; }).join("") + "</div>";
    if (sel < 0) h += B4 ? four(n, o) : line(n, o); else h += "<h3>" + esc(s.t) + "</h3><p class='dd'>" + esc(s.d) + "</p>" + cand(sel, n) + s.c.map(function (q) { return '<label class="' + (o[q[0]] ? "ok" : "") + '"><input type="checkbox" data-c="' + q[0] + '"' + (o[q[0]] ? " checked" : "") + "><span>" + esc(q[1]) + "<small>" + esc(q[2]) + "</small></span></label>"; }).join("");
    if (window.BXSG && BXSG.ok() && sel < 2) h += '<div class="go"><button type="button" data-mz="g">📈 이번 주 급등 이력 보기</button></div>'; if (sel >= 0) h += "<h4>마쯔가가 실제로 한 것</h4><ul class='rr'>" + s.r.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>";
    var P = Object.keys(ST).filter(function (d) { return d < n.day && got(d); }).sort().slice(-5).reverse();
    return h + (P.length ? '<p class="ft">지난 체크: ' + P.map(function (d) { return +d.slice(5, 7) + "/" + +d.slice(8) + " " + got(d) + "/" + ALL.length; }).join(" · ") + "</p>" : "") + '<p class="ft">사라는 신호가 아니에요. 그가 글로 올린 매매만 본 것이라 이대로 하면 버는지는 아직 몰라요. 체크는 아침 6시에 새로 시작해요</p>';
  }
  function draw() { if (!pop) return; var b = pop.querySelector(".in"), y = b.scrollTop, x = (b.querySelector(".mzl") || {}).scrollLeft || 0; b.innerHTML = body(); b.scrollTop = y; var l = b.querySelector(".mzl"); l.scrollLeft = x; var a = l.querySelector(".on"); if (a && (a.offsetLeft < l.scrollLeft || a.offsetLeft + a.offsetWidth > l.scrollLeft + l.clientWidth)) l.scrollLeft = a.offsetLeft - 40; }
  function near() { if (B4) { var z = pop && pop.querySelector('.in .f4.nw'), y = pop && pop.querySelector('.in'); if (z && sel < 0) y.scrollTop = Math.max(0, z.offsetTop - y.offsetTop - 130); return; } var b = pop && pop.querySelector(".in"), w = b && sel < 0 && b.querySelector(".tl.nw"); if (w) b.scrollTop = Math.max(0, w.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 120); }
  function open(i) {
    if (pop && pop.isConnected) return; sel = i; pop = document.createElement("div"); pop.className = "bxpop"; pop.id = "mzp"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "마쯔가라면 지금 할 일"); pop.innerHTML = '<div class="in"></div>';
    pop.addEventListener("click", function (e) {
      e.stopPropagation(); var b = e.target.closest("[data-mz]"); if (e.target === pop || b && b.dataset.mz === "x") { pop.remove(); return; } if (!b) return;
      if (b.dataset.mz === "t") { sel = +b.dataset.i; pop.querySelector(".in").scrollTop = 0; draw(); near(); }
      if (b.dataset.mz === "o") { OLD = !OLD; draw(); } if (b.dataset.mz === "m") { MORE = !MORE; draw(); } if (b.dataset.mz === "g") { pop.remove(); setTimeout(BXSG.open, 60); } if (b.dataset.mz === "s") { var s = b.dataset.s; pop.remove(); setTimeout(function () { if (BETA && window.BX && BX.act.say) { BX.act.say({ dataset: { s: s } }); } else if (window.bixGoMain) window.bixGoMain(s); }, 60); }
    });
    pop.addEventListener("change", function (e) { var k = e.target.dataset.c, d = now().day; if (!k) return; var o = ST[d] || (ST[d] = {}); if (e.target.checked) o[k] = Date.now(); else delete o[k]; save(); draw(); paint(); });
    document.body.appendChild(pop); draw(); near();
  }
  bar = document.createElement("div"); bar.id = "mzb"; bar.setAttribute("role", "navigation"); bar.setAttribute("aria-label", "마쯔가의 하루");
  bar.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("button"); if (!b) return; if (b.dataset.b === "x") { try { localStorage.setItem(OFF, "0"); } catch (z) {} paint(); return; } open(b.dataset.b === "c" ? -1 : +b.dataset.b); });
  var tab = document.createElement("button"); tab.id = "mzo"; tab.type = "button"; tab.setAttribute("aria-label", "마쯔가 막대 펴기"); tab.innerHTML = BOLT; tab.addEventListener("click", function (e) { e.stopPropagation(); try { localStorage.removeItem(OFF); } catch (z) {} paint(); });
  document.body.appendChild(bar); document.body.appendChild(tab);
  function here() { if (BETA) return true; var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"); return !!v && v.dataset.v === "alert" && !(x && x.style.display !== "none"); }
  function paint() {
    var on = here(), h = hid(), n = now(), c = got(n.day), g = n.i + "|" + c + "|" + n.day; document.body.classList.toggle("mzr", on && !h); tab.style.display = on && h ? "block" : "none"; if (!on || h) return;
    var H = document.querySelector("header"), N = document.getElementById("nav"), t = Math.max(0, H ? H.getBoundingClientRect().bottom : 0), b = N ? innerHeight - N.getBoundingClientRect().top : 56; bar.style.top = Math.round(t) + "px"; bar.style.bottom = Math.max(0, Math.round(b)) + "px";
    if (g === sig) return; sig = g;
    bar.innerHTML = S.map(function (s, i) { return i === n.i ? '<button type="button" class="on" data-b="' + i + '" aria-label="지금: ' + esc(s.t) + '"><i></i>' + BOLT + "<span>" + esc(s.n) + "</span><small>" + s.h + "</small></button>" : '<button type="button" class="' + (i < n.i ? "dn" : "") + '" data-b="' + i + '"' + (B4 ? ' style="flex-grow:' + s.f + ';white-space:normal;word-break:keep-all"' : "") + ' aria-label="' + esc(s.t) + '">' + s.h + "</button>"; }).join("") + '<button type="button" class="ck" data-b="c" aria-label="오늘 체크리스트">☑<span>' + c + "/" + ALL.length + '</span></button><button type="button" class="xx" data-b="x" aria-label="막대 접기">‹</button>';
  }
  paint(); setInterval(function () { if (!document.hidden) paint(); }, 1000); setInterval(function () { if (pop && pop.isConnected && !document.hidden) draw(); }, 15000); addEventListener("scroll", paint, { passive: true }); addEventListener("resize", paint);
  window.__mzOpen = open; window.__mzPaint = paint;
  /* 타점 탭의 "지금 할 일" 칸(tpnow.js)이 같은 체크를 씀: 부르면 지금 구간과 체크, 이름표를 주면 체크하거나 풂 */
  window.__mzTodo = function (k, v) {
    var t = D.at(Date.now(), window.BXE, D.S4), d = t.day, o = ST[d] || {}, x = D.S4[t.i];
    if (k) { o = ST[d] || (ST[d] = {}); if (v) o[k] = Date.now(); else delete o[k]; save(); paint(); if (pop && pop.isConnected) draw(); }
    return { rest: t.off || t.x < 0, t: x.t, w: x.w, d: x.d, L: x.ks.map(function (q) { return { k: q, n: find(q)[1], ok: !!o[q] }; }) };
  };
})();
