# comments

글 페이지 아래 댓글 칸. [giscus](https://giscus.app) 로 이 저장소(`jamm0316/annotated-blog`)의 GitHub Discussions 에 글마다 토론 하나를 쌓는다.

## 코드 위치

- `src/lib/comments.ts`: 저장소·분류 설정 `GISCUS`, 켜짐 여부 `commentsEnabled`
- `src/components/Comments.tsx`: giscus 스크립트를 싣고 테마를 맞추는 클라이언트 컴포넌트
- `public/giscus/dark.css`·`light.css`: iframe 안 색. 기본 giscus 테마를 `@import` 하고 사이트 토큰 값을 덮는다
- `src/app/posts/[slug]/page.tsx`: `commentsEnabled` 일 때 `<Comments slug>` 를 본문 칸 아래에 둔다
- `src/app/globals.css` 의 `.post-comments*`

## 1. 컨텍스트 내부

### 설계 결정

- **자체 DB 대신 giscus 를 쓴다.** 로그인 없는 익명 댓글은 스팸 거르기·삭제 도구·개인정보 보관을 사이트가 떠안는다. giscus 는 GitHub 계정으로만 쓰고, 지우기·잠그기·차단은 GitHub Discussions 화면에서 한다. 독자가 개발자라 GitHub 계정이 있다고 본다. 비용이 없고 키·비밀 값이 없다.
- **토론은 slug 로 찾는다**(`data-mapping="specific"`, `data-term=slug`, `data-strict="1"`). 주소·제목으로 찾으면 도메인이 바뀌거나 제목을 고칠 때 토론이 갈라진다. slug 는 한번 정하면 바꾸지 않는다(AGENTS.md).
- **분류는 Announcements 형식**(`category: 'Announcements'`). 관리자와 giscus 만 새 토론을 열 수 있어, 방문자가 Discussions 에 글과 상관없는 토론을 열지 못한다.
- **글 반응(👍 등)은 끈다**(`data-reactions-enabled="0"`). 글에 대한 반응은 좋아요 버튼(stats 도메인)이 맡는다.
- **글 페이지에만 둔다.** 박물관 두루마리(`PostArticle` 을 같이 씀)에는 넣지 않는다. `PostArticle` 이 아니라 `page.tsx` 에 두는 까닭이다.
- **화면 가까이 와야 불러온다**(`data-loading="lazy"`). 본문을 읽는 동안 iframe 을 받지 않는다.
- **테마**: 처음에는 `<html data-theme>` 로 고르고, 테마 버튼이 그 속성을 바꾸면 `MutationObserver` 가 보고 iframe 에 `postMessage({ giscus: { setConfig: { theme } } })` 를 보낸다. 테마 CSS 주소는 `location.origin` 기준이라 미리보기·로컬도 자기 파일을 쓴다. iframe 은 사이트 CSS 변수를 읽지 못해 색 값을 `public/giscus/*.css` 에 옮겨 적었다. globals.css 의 토큰을 바꾸면 여기도 고친다.
- **`categoryId` 가 비면 댓글 칸을 그리지 않는다.** 저장소에 Discussions 를 켜고 giscus 앱을 설치한 뒤 분류 id 를 채운다.

## 2. 외부 노출(Published Language)

```ts
// src/lib/comments.ts
export const GISCUS: { repo: string; repoId: string; category: string; categoryId: string }
export const commentsEnabled: boolean

// src/components/Comments.tsx ('use client')
export function Comments({ slug }: { slug: string }): JSX.Element
```

- 외부 스크립트: `https://giscus.app/client.js`. iframe 클래스 `giscus-frame`.
- 저장 위치: GitHub Discussions, 토론 제목 = slug.

## 3. Context Map

| 방향 | 상대 | 방식 |
| --- | --- | --- |
| posts → comments | `posts/[slug]/page.tsx` 가 `<Comments slug>` 를 놓는다 | import |
| comments → shell | `ThemeToggle` 이 바꾸는 `<html data-theme>` 를 지켜본다 | DOM 속성 |
| comments → 외부 | giscus.app, GitHub Discussions | iframe |

최종 갱신: 2026-12-11
