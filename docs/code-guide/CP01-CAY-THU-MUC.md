# CP01 — Cây thư mục có giải thích

Checkout `C:/Users/lenovo/syntaqma`; bản CP01-S01 tại 2026-11-06T03:20:19.907Z. Mọi tệp trong phạm vi xuất hiện đúng một lần trong cây và [danh bạ](CP01-DANH-BA-TEP.md). Thư mục phụ thuộc/đầu ra/riêng tư được ghi điểm dừng để cây dễ đọc. Tên folder không chứng minh có tính năng chạy.

```text
syntaqma/
  .git/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
  apps/
    api/
      .agents/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      .claude/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      .windsurf/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      database/
        content/
          ai-writing-evaluation-v1.json [CP01-F025]
          paragraph-writing-v1.json [CP01-F026]
          writing-1-unit-1.json [CP01-F027]
        migrations/
          001_initial.sql [CP01-F037]
          002_unit_content.sql [CP01-F038]
          003_writing_workspace.sql [CP01-F039]
          004_teacher_feedback.sql [CP01-F040]
          005_lesson_authoring.sql [CP01-F041]
          006_writing_authoring.sql [CP01-F042]
          007_practice_space.sql [CP01-F043]
          008_work_assignments.sql [CP01-F044]
          009_learning_activity.sql [CP01-F045]
          010_staff_learning_access.sql [CP01-F046]
          011_ai_feedback.sql [CP01-F047]
        acceptance-context.mjs [CP01-F009]
        acceptance-scenario.mjs [CP01-F010]
        acceptance.integration.mjs [CP01-F011]
        administration.integration.mjs [CP01-F012]
        ai-check.mjs [CP01-F013]
        ai-check.test.mjs [CP01-F014]
        ai-evaluate.mjs [CP01-F015]
        ai-evaluate.test.mjs [CP01-F016]
        ai-feedback.integration.mjs [CP01-F017]
        assignment-fixture.mjs [CP01-F018]
        assignments-migration.integration.mjs [CP01-F019]
        auth.integration.mjs [CP01-F020]
        authoring.integration.mjs [CP01-F021]
        bootstrap-admin.mjs [CP01-F022]
        cli.mjs [CP01-F023]
        connection.mjs [CP01-F024]
        demo.mjs [CP01-F028]
        feedback.integration.mjs [CP01-F029]
        foundation.test.mjs [CP01-F030]
        import-unit.mjs [CP01-F031]
        import-writing-rubric.mjs [CP01-F032]
        integration.mjs [CP01-F033]
        learning.integration.mjs [CP01-F034]
        mail-check.mjs [CP01-F035]
        migrate.mjs [CP01-F036]
        reports.integration.mjs [CP01-F048]
        schema-baseline.json [CP01-F049]
        schema.mjs [CP01-F050]
        seed.mjs [CP01-F051]
        writing-authoring.integration.mjs [CP01-F052]
        writing.integration.mjs [CP01-F053]
      dist/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      node_modules/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      prisma/
        migrations/
          20261023022609_init/ [trống]
      src/
        administration/
          administration.controller.ts [CP01-F056]
          administration.module.ts [CP01-F057]
          administration.service.ts [CP01-F058]
          administration.validation.spec.ts [CP01-F059]
          administration.validation.ts [CP01-F060]
        ai-feedback/
          ai-contract.spec.ts [CP01-F061]
          ai-contract.ts [CP01-F062]
          ai-feedback.controller.ts [CP01-F063]
          ai-feedback.module.ts [CP01-F064]
          ai-feedback.service.ts [CP01-F065]
          ai-prompt.ts [CP01-F066]
          groq-feedback.provider.spec.ts [CP01-F067]
          groq-feedback.provider.ts [CP01-F068]
        assignments/
          assignment.controller.ts [CP01-F073]
          assignment.module.ts [CP01-F074]
          assignment.service.ts [CP01-F075]
          assignment.validation.spec.ts [CP01-F076]
          assignment.validation.ts [CP01-F077]
          job-flow.ts [CP01-F078]
        auth/
          access.guard.ts [CP01-F079]
          auth.config.ts [CP01-F080]
          auth.contracts.ts [CP01-F081]
          auth.controller.ts [CP01-F082]
          auth.module.ts [CP01-F083]
          auth.service.ts [CP01-F084]
          auth.validation.spec.ts [CP01-F085]
          auth.validation.ts [CP01-F086]
          email-verification.service.ts [CP01-F087]
          legacy-scrypt.ts [CP01-F088]
          mail.service.spec.ts [CP01-F089]
          mail.service.ts [CP01-F090]
          password-hasher.service.spec.ts [CP01-F091]
          password-hasher.service.ts [CP01-F092]
          request.guard.ts [CP01-F093]
          session-cookie.spec.ts [CP01-F094]
          session-cookie.ts [CP01-F095]
          session.service.ts [CP01-F096]
        authoring/
          authoring.controller.ts [CP01-F097]
          authoring.module.ts [CP01-F098]
          authoring.service.ts [CP01-F099]
          authoring.validation.spec.ts [CP01-F100]
          authoring.validation.ts [CP01-F101]
          publication.ts [CP01-F102]
        database/
          database.module.ts [CP01-F103]
          database.service.ts [CP01-F104]
        feedback/
          feedback.controller.ts [CP01-F105]
          feedback.module.ts [CP01-F106]
          feedback.service.ts [CP01-F107]
          feedback.validation.ts [CP01-F108]
        generated/ [trống]
        learning/
          catalog.service.spec.ts [CP01-F109]
          catalog.service.ts [CP01-F110]
          grading.spec.ts [CP01-F111]
          grading.ts [CP01-F112]
          learning-activity.ts [CP01-F113]
          learning-space.ts [CP01-F114]
          learning.contracts.ts [CP01-F115]
          learning.controller.ts [CP01-F116]
          learning.module.ts [CP01-F117]
          lesson-flow.spec.ts [CP01-F118]
          lesson-flow.ts [CP01-F119]
          progress.service.ts [CP01-F120]
        reports/
          reports.controller.ts [CP01-F122]
          reports.module.ts [CP01-F123]
          reports.queries.ts [CP01-F124]
          reports.service.ts [CP01-F125]
          reports.validation.spec.ts [CP01-F126]
          reports.validation.ts [CP01-F127]
        writing/
          writing.controller.ts [CP01-F135]
          writing.module.ts [CP01-F136]
          writing.service.ts [CP01-F137]
          writing.validation.ts [CP01-F138]
        writing-authoring/
          contracts.spec.ts [CP01-F128]
          contracts.ts [CP01-F129]
          task-content.ts [CP01-F130]
          task-publication.ts [CP01-F131]
          writing-authoring.controller.ts [CP01-F132]
          writing-authoring.module.ts [CP01-F133]
          writing-authoring.service.ts [CP01-F134]
        app.controller.spec.ts [CP01-F069]
        app.controller.ts [CP01-F070]
        app.module.ts [CP01-F071]
        app.service.ts [CP01-F072]
        main.ts [CP01-F121]
      test/
        app.e2e-spec.ts [CP01-F139]
      .env.example [CP01-F004]
      .gitignore [CP01-F005]
      .oxlintrc.json [CP01-F006]
      .prettierrc [CP01-F007]
      nest-cli.json [CP01-F054]
      package.json [CP01-F055]
      README.md [CP01-F008]
      tsconfig.build.json [CP01-F140]
      tsconfig.json [CP01-F141]
      vitest.config.e2e.ts [CP01-F142]
      vitest.config.ts [CP01-F143]
    web/
      dist/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      node_modules/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
      public/
        favicon.svg [CP01-F149]
        icons.svg [CP01-F150]
      src/
        features/
          account/
            Account.module.css [CP01-F154]
            Account.test.tsx [CP01-F155]
            AccountContext.ts [CP01-F156]
            AccountLayout.tsx [CP01-F157]
            AccountPage.tsx [CP01-F158]
            AccountProvider.tsx [CP01-F159]
            api.ts [CP01-F165]
            AuthPage.tsx [CP01-F160]
            sign-in-destination.ts [CP01-F166]
            SurveyDetails.tsx [CP01-F161]
            VerificationPage.tsx [CP01-F162]
            WorkspaceHeader.module.css [CP01-F163]
            WorkspaceHeader.tsx [CP01-F164]
          administration/
            AccountAccess.tsx [CP01-F167]
            AccountSearch.tsx [CP01-F168]
            Administration.module.css [CP01-F169]
            Administration.test.tsx [CP01-F170]
            AdministrationWorkspace.tsx [CP01-F171]
            api.ts [CP01-F176]
            labels.ts [CP01-F177]
            RoleAssignmentForm.tsx [CP01-F172]
            RoleCatalog.tsx [CP01-F173]
            RoleEndForm.tsx [CP01-F174]
            RoleEvents.tsx [CP01-F175]
          assignments/
            AdministrationHub.tsx [CP01-F178]
            api.ts [CP01-F182]
            Assignment.test.tsx [CP01-F179]
            AssignmentDetail.tsx [CP01-F180]
            AssignmentWorkspace.tsx [CP01-F181]
          authoring/
            ActivityEditor.tsx [CP01-F183]
            api.ts [CP01-F187]
            Authoring.module.css [CP01-F184]
            Authoring.test.tsx [CP01-F185]
            AuthoringWorkspace.tsx [CP01-F186]
          feedback/
            AiFeedback.test.tsx [CP01-F188]
            AiFeedbackPanel.module.css [CP01-F189]
            AiFeedbackPanel.tsx [CP01-F190]
            api.ts [CP01-F195]
            Feedback.test.tsx [CP01-F191]
            PublishedFeedback.tsx [CP01-F192]
            Teacher.module.css [CP01-F193]
            TeacherWorkspace.tsx [CP01-F194]
          home/
            components/
              BrandMark.module.css [CP01-F196]
              BrandMark.tsx [CP01-F197]
              ExplorePrompt.module.css [CP01-F198]
              ExplorePrompt.tsx [CP01-F199]
              ExploreSection.module.css [CP01-F200]
              ExploreSection.tsx [CP01-F201]
              HomeExploration.module.css [CP01-F202]
              HomeExploration.tsx [CP01-F203]
              HomeHero.module.css [CP01-F204]
              HomeHero.tsx [CP01-F205]
              StartMenu.module.css [CP01-F206]
              StartMenu.tsx [CP01-F207]
              StartOrb.module.css [CP01-F208]
              StartOrb.tsx [CP01-F209]
            pages/
              HomePage.tsx [CP01-F210]
          learning/
            ActivityAnswer.tsx [CP01-F211]
            api.ts [CP01-F225]
            CatalogPage.tsx [CP01-F212]
            CourseCatalog.module.css [CP01-F213]
            CourseCatalog.test.tsx [CP01-F214]
            learning-space.ts [CP01-F226]
            Learning.module.css [CP01-F215]
            Learning.test.tsx [CP01-F216]
            LearningLayout.tsx [CP01-F217]
            Lesson.module.css [CP01-F218]
            LessonPage.tsx [CP01-F219]
            LessonTrail.module.css [CP01-F220]
            LessonTrail.test.tsx [CP01-F221]
            LessonTrail.tsx [CP01-F222]
            PracticeEntryPage.tsx [CP01-F223]
            useLessonTransition.ts [CP01-F227]
            WritingTaskPage.tsx [CP01-F224]
          onboarding/
            model/
              survey-options.ts [CP01-F228]
              survey.ts [CP01-F229]
            pages/
              SurveyPage.module.css [CP01-F230]
              SurveyPage.tsx [CP01-F231]
            storage/
              onboardingDraftStore.ts [CP01-F232]
          reports/
            api.ts [CP01-F238]
            Reports.module.css [CP01-F235]
            Reports.test.tsx [CP01-F236]
            ReportSummary.tsx [CP01-F233]
            ReportsWorkspace.tsx [CP01-F237]
            ReportTables.tsx [CP01-F234]
          staff/
            areas.ts [CP01-F248]
            EditorArea.tsx [CP01-F239]
            navigation.test.ts [CP01-F249]
            navigation.ts [CP01-F250]
            Staff.module.css [CP01-F240]
            Staff.test.tsx [CP01-F241]
            StaffLayout.module.css [CP01-F242]
            StaffLayout.test.tsx [CP01-F243]
            StaffLayout.tsx [CP01-F244]
            StaffPage.tsx [CP01-F245]
            StaffWork.module.css [CP01-F246]
            TeacherArea.tsx [CP01-F247]
          writing/
            api.ts [CP01-F262]
            draft-storage.ts [CP01-F263]
            useWritingDraft.ts [CP01-F264]
            writing-status.ts [CP01-F265]
            Writing.module.css [CP01-F255]
            Writing.test.tsx [CP01-F256]
            WritingBrief.tsx [CP01-F257]
            WritingDialog.test.tsx [CP01-F258]
            WritingDialog.tsx [CP01-F259]
            WritingHub.tsx [CP01-F260]
            WritingWorkspace.tsx [CP01-F261]
          writing-authoring/
            api.ts [CP01-F254]
            TaskForm.tsx [CP01-F251]
            WritingAuthoring.test.tsx [CP01-F252]
            WritingAuthoringWorkspace.tsx [CP01-F253]
        shared/
          api/
            request.ts [CP01-F268]
          components/
            Button.module.css [CP01-F269]
            Button.tsx [CP01-F270]
            FormControls.module.css [CP01-F271]
            FormControls.tsx [CP01-F272]
            MetricCard.module.css [CP01-F273]
            MetricCard.tsx [CP01-F274]
            OrbRings.module.css [CP01-F275]
            OrbRings.tsx [CP01-F276]
            PublicationTarget.tsx [CP01-F277]
            UiFoundation.test.tsx [CP01-F278]
          pages/
            NoticePage.module.css [CP01-F280]
            NoticePage.tsx [CP01-F281]
          draft-backup.ts [CP01-F279]
        styles/
          global.css [CP01-F282]
        test/
          setup.ts [CP01-F283]
        App.css [CP01-F151]
        App.test.tsx [CP01-F152]
        App.tsx [CP01-F153]
        index.css [CP01-F266]
        main.tsx [CP01-F267]
      .gitignore [CP01-F144]
      .oxlintrc.json [CP01-F145]
      index.html [CP01-F147]
      package.json [CP01-F148]
      README.md [CP01-F146]
      tsconfig.app.json [CP01-F284]
      tsconfig.json [CP01-F285]
      tsconfig.node.json [CP01-F286]
      vite.config.ts [CP01-F287]
    .gitkeep [CP01-F003]
  artifacts/ [không đi sâu: Log/đầu ra kiểm tra]
  docs/
    code-guide/ [không đi sâu: Bộ tài liệu và bản chụp của đợt đọc mã; không phân tích bản sao như source]
    .gitkeep [CP01-F289]
    account-flow.md [CP01-F290]
    ai-stage-a.md [CP01-F291]
    ai-stage-b.md [CP01-F292]
    ai-stage-c.md [CP01-F293]
    ai-stage-d.md [CP01-F294]
    ai-stage-e.md [CP01-F295]
    course-selector-and-writing-brief.md [CP01-F296]
    demo-guide.md [CP01-F297]
    draft-protection.md [CP01-F298]
    editorial-publication.md [CP01-F299]
    feature-map.md [CP01-F300]
    learning-unit-one.md [CP01-F301]
    lesson-authoring.md [CP01-F302]
    lesson-screen.md [CP01-F303]
    lesson-trail.md [CP01-F304]
    operations-reports.md [CP01-F305]
    release-readiness.md [CP01-F306]
    reports-ui.md [CP01-F307]
    roadmap.md [CP01-F308]
    role-administration.md [CP01-F309]
    role-management.md [CP01-F310]
    smtp-setup.md [CP01-F311]
    sql-foundation.md [CP01-F312]
    staff-draft-review.md [CP01-F313]
    staff-sidebar.md [CP01-F314]
    staff-work-ui.md [CP01-F315]
    teacher-feedback.md [CP01-F316]
    ui-acceptance.md [CP01-F317]
    ui-foundation.md [CP01-F318]
    work-assignments.md [CP01-F319]
    writing-authoring.md [CP01-F320]
    writing-workspace.md [CP01-F321]
  node_modules/ [không đi sâu: Phụ thuộc/đầu ra/công cụ]
  packages/
    .gitkeep [CP01-F323]
  tools/
    verify-demo.mjs [CP01-F324]
  .gitignore [CP01-F001]
  bun.lock [CP01-F288]
  package.json [CP01-F322]
  README.md [CP01-F002]
```

| Thư mục | Trách nhiệm / hiện trạng |
| --- | --- |
| `apps` | Các ứng dụng trong monorepo |
| `apps/api` | Ứng dụng API NestJS |
| `apps/api/database` | Migration, dữ liệu nguồn và công cụ SQL/kiểm thử |
| `apps/api/database/content` | JSON nội dung/rubric/bộ đánh giá |
| `apps/api/database/migrations` | SQL có thứ tự và checksum lịch sử |
| `apps/api/prisma` | Thư mục cấu trúc cũ còn lại; không suy ra Prisma đang được dùng |
| `apps/api/prisma/migrations` | Thư mục di tích cấu trúc Prisma; hiện không có tệp migration |
| `apps/api/prisma/migrations/20261023022609_init` | Thư mục migration Prisma cũ đang trống — đang trống |
| `apps/api/src` | Mã nguồn viết tay |
| `apps/api/src/administration` | Quản trị tài khoản và gán/kết thúc vai trò |
| `apps/api/src/ai-feedback` | Gợi ý AI hiện có cho giáo viên; provider Groq |
| `apps/api/src/assignments` | Phân công công việc, người xử lý và hạn xử lý |
| `apps/api/src/auth` | Xác thực, phiên đăng nhập và quyền API |
| `apps/api/src/authoring` | Soạn, gửi duyệt, duyệt và xuất bản bài học |
| `apps/api/src/database` | Kết nối và transaction SQL dùng bởi API |
| `apps/api/src/feedback` | Giáo viên soạn/công bố phản hồi và dùng gợi ý AI |
| `apps/api/src/generated` | Thư mục đang trống; chưa có mã sinh để phân tích — đang trống |
| `apps/api/src/learning` | Lộ trình Study/Practice, hoạt động, tiến độ và truy cập đề viết |
| `apps/api/src/reports` | KPI nhân sự, công việc và hoạt động học viên |
| `apps/api/src/writing` | Không gian viết, bản nháp, bài nộp và phản hồi đã công bố |
| `apps/api/src/writing-authoring` | Soạn, duyệt, phiên bản và xuất bản đề viết/rubric |
| `apps/api/test` | Kiểm thử HTTP end-to-end |
| `apps/web` | Ứng dụng giao diện React/Vite |
| `apps/web/public` | Asset được Vite phục vụ theo URL |
| `apps/web/src` | Mã nguồn viết tay |
| `apps/web/src/features` | Mã giao diện chia theo nghiệp vụ |
| `apps/web/src/features/account` | Tài khoản, phiên đăng nhập, hồ sơ và email xác minh |
| `apps/web/src/features/administration` | Quản trị tài khoản và gán/kết thúc vai trò |
| `apps/web/src/features/assignments` | Phân công công việc, người xử lý và hạn xử lý |
| `apps/web/src/features/authoring` | Soạn, gửi duyệt, duyệt và xuất bản bài học |
| `apps/web/src/features/feedback` | Giáo viên soạn/công bố phản hồi và dùng gợi ý AI |
| `apps/web/src/features/home` | Trang chủ và phần giới thiệu |
| `apps/web/src/features/home/components` | Thành phần giao diện |
| `apps/web/src/features/home/pages` | Các trang/điểm vào giao diện |
| `apps/web/src/features/learning` | Lộ trình Study/Practice, hoạt động, tiến độ và truy cập đề viết |
| `apps/web/src/features/onboarding` | Khảo sát đầu vào và bản nháp khảo sát |
| `apps/web/src/features/onboarding/model` | Kiểu dữ liệu và lựa chọn khảo sát |
| `apps/web/src/features/onboarding/pages` | Các trang/điểm vào giao diện |
| `apps/web/src/features/onboarding/storage` | Lưu/đọc dữ liệu ở trình duyệt |
| `apps/web/src/features/reports` | KPI nhân sự, công việc và hoạt động học viên |
| `apps/web/src/features/staff` | Khung trang vai trò, sidebar và cửa kiểm tra quyền giao diện |
| `apps/web/src/features/writing` | Không gian viết, bản nháp, bài nộp và phản hồi đã công bố |
| `apps/web/src/features/writing-authoring` | Soạn, duyệt, phiên bản và xuất bản đề viết/rubric |
| `apps/web/src/shared` | Thành phần, API và lưu nháp dùng chung |
| `apps/web/src/shared/api` | Hàm HTTP dùng chung cho giao diện |
| `apps/web/src/shared/components` | Thành phần giao diện |
| `apps/web/src/shared/pages` | Các trang/điểm vào giao diện |
| `apps/web/src/styles` | Nền tảng style và token giao diện |
| `apps/web/src/test` | Môi trường/helper kiểm thử giao diện |
| `docs` | Tài liệu lịch sử và hướng dẫn dự án |
| `packages` | Chỗ dự kiến cho package chung; hiện chỉ marker rỗng |
| `tools` | Công cụ kiểm tra dự án |

## Các điểm dừng có chủ ý

| Nhóm | Lý do |
| --- | --- |
| node_modules / .git | Thư viện và nội bộ Git không phải mã dự án cần học từng tệp |
| dist / out / coverage / cache | Đầu ra sinh từ source; không chỉnh tay để chú thích |
| .env riêng / khóa / dump / log | Cấu hình riêng/dữ liệu nhạy cảm không đọc hoặc nhúng; chỉ .env.example được phép |
| artifacts | Log và kết quả kiểm tra trước đây; không phải source nghiệp vụ |
| docs/code-guide | Chính bộ báo cáo và bản chụp; tránh phân tích bản sao nguồn thành tệp sản phẩm |
| Cấu hình công cụ cá nhân | Không thuộc sản phẩm; ghi trong danh sách loại trừ nếu Git liệt kê |

Có hai CSS chưa thấy nơi import/resource tham chiếu: [apps/web/src/App.css](files/CP01-F151.md) và [apps/web/src/index.css](files/CP01-F266.md). Đây là ứng viên cần kiểm tra thêm, chưa phải kết luận được phép xóa. Các thư mục Prisma/generated đang trống được giữ nguyên.
