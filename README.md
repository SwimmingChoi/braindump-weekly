# 브레인덤프 위클리

**[👉 브레인덤프 위클리 바로가기](https://swimmingchoi.github.io/braindump-weekly/)**

할 일을 쏟아내고(브레인 덤프), 걸리는 시간별로 나눈 뒤, 주간 캘린더의 빈 시간에 넣는 플래너예요.
아이폰·아이패드 홈 화면에 추가하면 앱처럼 열리고, **인터넷이 없어도** 쓸 수 있어요.

![데스크톱 화면](docs/desktop.png)

<p>
<img src="docs/phone-list.png" width="32%" alt="휴대폰 할 일 탭">
<img src="docs/phone-calendar.png" width="32%" alt="휴대폰 캘린더 탭">
<img src="docs/phone-routine.png" width="32%" alt="휴대폰 루틴 탭">
</p>

<sub>화면의 할 일과 일정은 예시 데이터예요.</sub>

- 설치·가입 없이 할 일 정리, 직접 넣는 일정, 루틴은 바로 쓸 수 있어요.
- 할 일과 설정은 **내 기기 안에만** 저장돼요. 만든 사람을 포함해 누구에게도 전송되지 않아요.
- 캘린더 연결(Apple · Google · Outlook 등)과 기기 간 동기화만 **각자의 Cloudflare Worker**(무료)가 필요해요. 아래 안내를 따라 하면 돼요.
- 아래의 Cloudflare 중계 서버를 연결하면 **아이폰 · 아이패드끼리 자동으로 동기화**돼요. 오프라인에서 고친 내용은 온라인이 되면 올라가고, 두 기기에서 따로 고친 내용은 항목별로 합쳐져요.
- 캘린더 일정은 **온라인일 때만** 동기화돼요. 오프라인이거나 동기화가 실패하면 마지막으로 받은 일정을 보여 주고, 할 일 정리와 배치는 그대로 할 수 있어요.

## 홈 화면에 추가하기 (아이폰 · 아이패드)

1. Safari로 [앱](https://swimmingchoi.github.io/braindump-weekly/)을 열어요.
2. 공유 버튼 → **홈 화면에 추가**를 눌러요.
3. 홈 화면의 **브레인덤프** 아이콘으로 열면 주소창 없이 앱처럼 떠요. 한 번 열고 나면 오프라인에서도 열려요.

> 홈 화면 앱과 Safari 탭은 저장 공간이 따로예요. 동기화를 켜지 않았다면 한쪽에서만 쓰세요.

## 캘린더 연결 + 기기 간 동기화

브라우저는 대부분의 캘린더 파일(.ics)을 직접 받을 수 없어서, 무료 Cloudflare Worker 하나를 중계 서버로 써요. 같은 Worker가 기기 간 동기화용 저장소(KV)도 맡아요. 처음 한 번만 설정하면 돼요.

**요금:** Cloudflare 무료 플랜 안에서 써요. 무료 한도는 Worker 요청 하루 10만 번, KV 읽기 하루 10만 번 · 쓰기 하루 1,000번 · 저장 1GB예요. 앱은 바뀐 게 있을 때만 몇 초씩 모아서 쓰고, 바뀐 게 없으면 쓰기를 건너뛰어서 개인이 쓰기엔 한도에 닿지 않아요. 한도를 넘어도 요금이 나가지 않고 그날만 동기화가 멈춰요. 카드 등록도 필요 없어요.

### 1. 캘린더 링크(.ics) 만들기

`.ics` 링크를 주는 캘린더라면 무엇이든 돼요. 가져올 캘린더마다 반복해요.

**Apple (아이폰)**
1. **캘린더** 앱 → 아래 **캘린더** → 캘린더 이름 옆 **ⓘ**
2. **공개 캘린더**를 켜고 **링크 공유… → 복사**
3. `webcal://p…-caldav.icloud.com/published/2/…` 같은 주소가 복사돼요.

**Google 캘린더** (컴퓨터 웹에서)
1. calendar.google.com → 왼쪽 캘린더 이름 옆 **⋮ → 설정 및 공유**
2. 아래쪽 **캘린더 통합 → iCal 형식의 비공개 주소**를 복사해요. (`https://calendar.google.com/calendar/ical/…/private-…/basic.ics`)

**Outlook / Microsoft 365** (웹에서)
1. **설정 → 캘린더 → 공유 캘린더 → 캘린더 게시**
2. 캘린더와 **모든 세부 정보 보기**를 고르고 **게시** → **ICS** 링크를 복사해요.

> 이 링크들은 주소를 아는 사람이면 누구나 일정을 볼 수 있어요. 다른 곳에 올리지 마세요. 필요 없어지면 공유를 끄거나(Apple · Outlook) 비공개 주소를 재설정(Google)하면 예전 링크가 막혀요.

### 2. 중계 서버 만들기 (Cloudflare, 무료 · 휴대폰으로도 가능)

먼저 이 저장소를 내 GitHub 계정으로 **Fork**해요. Cloudflare가 내 저장소의 `worker` 폴더를 가져가 배포하게 연결할 거예요.

Fork한 저장소에서 [`worker/wrangler.jsonc`](worker/wrangler.jsonc)의 `ALLOW_ORIGIN`을 앱을 여는 주소로 바꿔요.
- 위의 앱 주소를 그대로 쓴다면 `https://swimmingchoi.github.io` 그대로 두면 돼요.
- Fork한 저장소에서 GitHub Pages를 켜서 내 주소로 쓴다면 `https://<내 GitHub 아이디>.github.io`로 바꿔요.

1. https://dash.cloudflare.com 에 가입하고 로그인해요. 회사망에서 막히면 휴대폰 데이터로 접속해요.
2. **Workers & Pages → Create → Create Worker**(Hello World)로 이름을 `braindump-cal`로 만들고 **Deploy**해요. 이미 만들었다면 건너뛰어요.
3. `braindump-cal` → **Settings → Build → Connect**에서 GitHub를 허용하고 이렇게 넣어요.
   - 저장소: Fork한 `<내 아이디>/braindump-weekly`, 브랜치 `main`
   - **Root directory**: `/worker`
   - **Build command**: 비워 두기 · **Deploy command**: `npx wrangler deploy`
4. 첫 배포가 끝나면 동기화 저장소(KV)가 자동으로 만들어져 `PLANNER`로 연결되고, `ALLOW_ORIGIN`도 [`worker/wrangler.jsonc`](worker/wrangler.jsonc)대로 들어가요.
5. **Settings → Variables and Secrets**에서 `TOKEN`(Secret)을 추가해요. 아무 비밀번호나 정하고 따로 적어 둬요.
6. Worker 주소(예: `https://braindump-cal.○○.workers.dev`)를 복사해 둬요.

### 3. 앱에 입력하기

앱 → 캘린더 탭 → **캘린더 설정**

- 캘린더마다 이름과 1번에서 복사한 링크를 넣고, 회사 캘린더는 **근무 캘린더**에 체크해요.
- **중계 서버 주소**와 **비밀번호**(`TOKEN`)를 넣고 **저장하고 동기화**를 눌러요.
- 캘린더 색은 차분한 팔레트에서 추가한 순서대로 자동으로 정해져요. 바꾸고 싶으면 캘린더 설정의 색 목록에서 골라요.

앱은 열 때, 다시 온라인이 될 때, 그리고 15분마다 일정을 새로 받아요.

**다른 기기 추가:** 아이패드에서 설정을 마쳤다면, 아이폰에서는 **중계 서버 주소와 비밀번호만** 넣고 저장하면 돼요. 할 일, 직접 넣은 일정, 캘린더 링크와 색이 자동으로 따라와요. 화면 오른쪽 위에 `동기화됨 ○○:○○`이 보이면 연결된 거예요.

## 개인정보와 보안

- `TOKEN`(비밀번호)은 나만 알고 있어야 해요. 같은 Worker와 TOKEN을 쓰면 데이터가 섞이고 서로의 할 일이 보여요. Worker는 꼭 각자 만들어요.
- 캘린더 공개 링크와 TOKEN은 기기 안과 내 Worker에만 저장돼요.
- 기기 저장 공간은 브라우저가 지울 수도 있어요. 동기화를 안 쓴다면 캘린더 설정의 **백업 내보내기**로 가끔 백업해 두세요.

## 안내

개인 프로젝트를 공개한 거라 문의나 기능 요청에 답하지 못할 수 있어요. 자유롭게 Fork해서 고쳐 써도 돼요.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체 (화면, 저장, .ics 읽기와 반복 일정 계산) |
| `sw.js` | 오프라인에서도 열리게 하는 서비스 워커 |
| `manifest.webmanifest`, `*.png` | 홈 화면 앱 이름과 아이콘 |
| `docs/` | README 스크린샷 |
| `worker/worker.js` | Cloudflare Worker: 캘린더(.ics) 중계 + 기기 간 동기화 저장소 |

## 라이선스

[MIT](LICENSE)
