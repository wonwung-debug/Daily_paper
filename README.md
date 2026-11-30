# DAILY PAPER

타자기 감성의 데일리 투두 영수증 웹앱입니다. GitHub Pages에서 정적 웹사이트로 실행할 수 있습니다.

## 기능
- 오늘 날짜 기반 영수증 미리보기
- 월간 달력에서 날짜 선택
- 날짜별 할 일 추가 / 완료 / 삭제
- 할 일별 체크형(□) 또는 숫자형(01) 표시
- 상단·하단 문구 편집
- 브라우저 LocalStorage 자동 저장
- 휴대폰 배경화면 PNG 저장 (1080 × 1920)
- 58mm 감열지용 PNG 저장 (384px 폭 기준)

## GitHub Pages 배포
1. GitHub에서 새 저장소(repository)를 만듭니다. 예: `daily-paper`
2. 이 폴더 안의 `index.html`, `style.css`, `script.js`, `README.md`를 저장소 최상위(root)에 업로드합니다.
3. 저장소의 **Settings → Pages**로 이동합니다.
4. **Build and deployment**에서 `Deploy from a branch`를 선택합니다.
5. Branch는 `main`, folder는 `/ (root)`로 선택하고 **Save**를 누릅니다.
6. 잠시 후 `https://깃허브아이디.github.io/daily-paper/` 주소로 접속합니다.

## 참고
- 데이터는 현재 사용 중인 브라우저의 LocalStorage에 저장됩니다. 다른 기기·브라우저와 자동 동기화되지는 않습니다.
- 58mm 출력용 384px는 흔한 203dpi 프린터 기준입니다. 실제 프린터의 유효 인쇄 폭에 따라 출력 크기가 달라질 수 있습니다.
- Google Fonts를 불러오지 못하는 환경에서는 Courier New 등 시스템 고정폭 글꼴을 사용합니다.
