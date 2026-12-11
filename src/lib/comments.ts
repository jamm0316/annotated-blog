// @MX:NOTE: giscus 댓글 설정. 댓글은 이 저장소의 GitHub Discussions 에 글마다 토론 하나로 쌓인다
// @MX:SPEC: .claude/docs/domains/comments.md

// 저장소·분류 id 는 비밀이 아니다(giscus 가 방문자 브라우저에 그대로 싣는다).
// 값은 GitHub GraphQL(repository.id, discussionCategories)이나 https://giscus.app 설정 화면에서 얻는다.
// @MX:WARN: categoryId 가 빈 문자열이면 댓글 칸을 그리지 않는다
// @MX:REASON: 저장소에 Discussions 를 켜고 giscus 앱을 설치하기 전에는 giscus 가 오류 화면만 띄운다
export const GISCUS: { repo: string; repoId: string; category: string; categoryId: string } = {
  repo: 'jamm0316/annotated-blog',
  repoId: 'R_kgDOVUbGFA',
  /** 관리자와 giscus 만 새 토론을 열 수 있는 Announcements 형식 분류. 방문자가 글과 상관없는 토론을 열지 못한다 */
  category: 'Announcements',
  categoryId: '',
};

export const commentsEnabled = GISCUS.categoryId !== '';
