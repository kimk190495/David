# 새싹 유치부 모바일 주보

GitHub에는 프로그램을 올립니다. Vercel은 웹앱을 배포하고, Supabase는 매주 입력하는 내용을 저장합니다. 게시 후에는 관리자 화면에서 수정하면 됩니다. ChatGPT 계정은 필요하지 않습니다.

## 1. GitHub에 올리기

1. ZIP을 풀고 [GitHub 새 저장소](https://github.com/new)에서 이름을 saessak-bulletin으로 지정합니다. Private을 권장합니다.
2. 저장소의 **uploading an existing file** 또는 **Add file → Upload files**를 선택합니다.
3. 압축을 푼 폴더 안에서 **web 폴더 자체와 나머지 파일**을 함께 끌어다 놓고 Commit changes를 누릅니다. ZIP 자체나 상위 폴더를 올리지 마세요.
4. 첫 화면에 web, setup.sql, build.mjs, vercel.json, README.md, test.mjs가 나란히 있으면 맞습니다. 숨김 파일 .gitignore는 로컬 Git을 쓸 때 유용합니다. web 안의 파일을 낱개로 최상위에 풀지 마세요.

## 2. Supabase 준비

1. [Supabase](https://supabase.com/dashboard)에서 새 프로젝트를 만듭니다. 가능하면 서울 지역을 선택합니다. 데이터베이스 비밀번호는 안전하게 별도 보관합니다.
2. SQL Editor → New query에서 setup.sql 전체를 복사해 Run을 누릅니다. 이 파일은 전용 새 프로젝트용입니다. 기존 데이터베이스와 섞지 마세요.
3. Authentication → Users → Add user → Create new user에서 본인의 이메일과 긴 고유 비밀번호로 첫 계정을 만듭니다. 직접 확인한 본인 이메일만 자동 확인합니다. 가입을 직접 관리한다면 Authentication 설정에서 신규 공개 가입을 끕니다.
4. SQL Editor에서 **아래 이메일을 방금 만든 본인 이메일로 바꿔** 실행합니다. 결과에 admin 한 행이 보여야 합니다. 0행이면 이메일을 다시 확인합니다.

```sql
insert into public.kids_roles(user_id,role)
select id,'admin' from auth.users
where lower(email)=lower('your-email@example.com')
on conflict(user_id) do update set role=excluded.role
returning user_id,role;
```

5. 프로젝트의 Connect 또는 Settings에서 Project URL과 API Keys의 Publishable key를 확인합니다. 주소는 https://프로젝트ID.supabase.co 형태이고 키는 sb_publishable_ 로 시작합니다. 이 두 값은 브라우저에 공개됩니다. Secret key, service_role, DB 비밀번호는 이 앱과 GitHub에 넣지 않습니다.

## 3. Vercel에서 공개 주소 만들기

1. [Vercel](https://vercel.com/new)에서 GitHub 계정을 연결한 뒤 위 저장소를 Import합니다.
2. Framework Preset은 Other, Root Directory는 저장소 최상위로 둡니다. 빌드 명령과 출력 폴더는 vercel.json에 있습니다. 별도 패키지 설치는 없습니다.
3. Environment Variables에 아래 두 줄의 이름과 값을 각각 입력합니다. 따옴표는 넣지 않습니다.

| Name | Value |
| --- | --- |
| SUPABASE_URL | 프로젝트 URL |
| SUPABASE_PUBLISHABLE_KEY | sb_publishable_ 로 시작하는 공개 키 |

4. Deploy를 누릅니다. 설정을 바꾸면 다시 배포합니다. 완료 후 Production 도메인을 열고 첫 화면의 로그인 버튼으로 관리자 계정에 접속합니다.
5. 처음에는 빈 주보입니다. **주보 편집 → 45과 예시 불러오기**로 시험합니다. 실제 내용과 공개 범위를 확인한 다음 **주보 저장 및 게시**를 누릅니다. 모든 주차는 저장 즉시 공개됩니다. 미래 날짜도 마찬가지입니다.
6. 휴대폰 시크릿 창에서 Production 주소로 주보가 보이고 사진과 명단이 가려지는지 확인합니다. Vercel 로그인이 뜨면 Preview 주소가 아닌지 확인하고 프로젝트의 Deployment Protection 설정을 점검합니다. 확인 후 카카오톡에 고정 주소를 공유합니다.

## 4. 매주 사용하기

- 월요일부터 주일까지 한국 시간 기준 해당 일요일이 기본입니다. 날짜 양옆의 버튼으로 이동합니다. 새 주차에서 지난주 복사를 누르면 예배순서, 섬김이, 말씀, 공지, 명단이 복사됩니다. 사진은 현재 선택한 주차의 것을 유지합니다. 복사 후 담당자와 공지를 갱신합니다.
- 예배순서, 예배 섬김이, 외울 말씀, 핵심 단어 제목을 눌러 입력란을 펼칩니다. 한글과 영어는 한 행씩 추가합니다. 45과는 견본이며 담당자를 일반 호칭으로 바꿨습니다.
- 로그인 없이 공개되는 정보는 설교, 공지, 예배순서, 섬김이, 암송 자료입니다. 섬김이는 공개 가능한 호칭으로 입력하고 공지에 아동 이름, 연락처, 사진 주소를 적지 마세요.
- 아이폰은 Safari 공유 메뉴, 안드로이드는 Chrome 메뉴에서 홈 화면에 추가할 수 있습니다. 온라인 전용입니다.
- 다른 기기에서 변경된 내용은 새로고침하면 보입니다. 동시 수정 충돌 시 편집 내용을 따로 복사하고 새로고침하세요. 기존 ChatGPT 사이트의 브라우저 저장 자료는 자동 이전되지 않습니다.

## 5. 가족 계정과 사진

로그인은 Supabase에서 발급한 계정만 사용합니다. 별도 가입 화면은 없습니다. 교회에서 확인한 가족 계정을 Users에 만든 뒤 위 SQL에서 admin을 member로, 이메일을 해당 계정으로 바꿔 실행합니다. 본인 계정의 권한을 실수로 낮추지 않도록 주의하세요. 비밀번호를 여러 가족이 공유하지 마세요.

- member는 모든 반의 명단과 모든 주차의 사진을 봅니다. 반별 권한 구분은 없습니다. admin만 작성합니다. 전체 가정 공유 범위에 동의한 자료만 등록하세요. 테스트는 가명으로 합니다.
- 권한 회수는 SQL Editor에서 아래 이메일을 바꿔 실행합니다. 이미 내려받은 파일이나 열린 화면까지 회수할 수는 없습니다.

```sql
delete from public.kids_roles where user_id in (
 select id from auth.users where lower(email)=lower('member@example.com')
) and role='member';
```

- 사진은 긴 변 최대 1500px JPEG, 압축 후 장당 2MB 이하, 주당 최대 20장입니다. 비공개 kids-gallery 버킷의 공개 설정을 바꾸지 마세요. 업로드 후 저장이 실패하면 연결되지 않은 파일이 남을 수 있습니다. Storage에서 확인하세요.
- 반 명단과 사진을 삭제하려면 주차를 선택하고 편집 화면에서 해당 항목 삭제 후 저장합니다. 공개 주보 전체를 삭제하는 버튼은 없습니다.
- 세션은 탭 단위로 보관합니다. 공용 기기에서는 로그아웃하세요. 가족 계정, 권한, 보관 기간은 교회가 직접 관리합니다.

## 6. 개발 확인

Node.js 22 이상에서 node test.mjs로 모의 API 화면 검사를 실행합니다. 환경변수를 설정한 셸에서 node build.mjs를 실행하면 dist 폴더가 생성됩니다. 로컬에서는 dist만 HTTP로 제공하세요. 파일을 직접 더블클릭해서 실행할 수 없습니다. 배포 전후에 비회원·회원·관리자 계정을 각각 시험하고, 관리자 저장과 사진 추가·삭제, 회원 자격 회수를 검증하세요.

[Supabase 키](https://supabase.com/docs/guides/api/api-keys) · [스토리지 정책](https://supabase.com/docs/guides/storage/security/access-control) · [Vercel 설정](https://vercel.com/docs/project-configuration/vercel-json)
