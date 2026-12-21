# AUDITORÍA FUNCIONAL Y PLAN DE IMPLEMENTACIÓN — TKD SaaS

**Fecha de Auditoría:** 2026-12-01  
**Estado General:** **Ciclo 2 — Fases 1 a 8 Completadas** (Sistema auditado, validado y conectado de extremo a extremo).

---

## 1. RESUMEN EJECUTIVO DEL ESTADO ACTUAL

| Clasificación | Cantidad | Descripción |
| :--- | :---: | :--- |
| **FUNCIONANDO** | 23 | Conectado a backend real con TypeORM y operativo en UI |
| **INCOMPLETA** | 15 | Conectado parcialmente, con botones sin acción, bugs o fallos de seguridad |
| **ESTÁTICA** | 18 | Interfaz visual completa con datos mock/hardcoded sin conexión a API |
| **SIN IMPLEMENTAR** | 7 | Sin endpoints/entidades en backend ni lógica funcional |
| **Total Fases Planificadas** | **10** | Ordenadas por dependencias técnicas y módulos |

---

## 2. INVENTARIO DETALLADO DE FUNCIONALIDADES

### A. Autenticación, Layout y Navegación
- `ClubLoginPage` (`/club/login`): **FUNCIONANDO** (`POST /api/auth/login`)
- `ForgotPasswordPage` (`/forgot-password`): **INCOMPLETA** (`POST /api/auth/forgot-password` funciona, pero el enlace "Volver al inicio de sesión" apunta a `/login` en vez de `/club/login`, y el envío de email real es `TODO` en backend)
- `ResetPasswordPage` (`/reset-password`): **FUNCIONANDO** (`POST /api/auth/reset-password`)
- `TopNavLayout` (barra superior del club): **INCOMPLETA** (muestra "Master Daniel" estático; campana de notificaciones `/api/notifications`, botón calendario y menú de perfil/logout no están conectados)

### B. Dashboards Principales y Ranking Público
- `ClubDashboard` (`/club/dashboard`): **ESTÁTICA** (todos los KPIs `256`, `12`, `92%`, `$3,450.00`, `3`, fecha `13 de Mayo de 2024`, `+ Acceso rápido`, `ActivitySummary`, `NextClassesList`, `BeltDistributionChart`, `RemindersWidget`, `RecentActivityBar` son estáticos)
- `StudentDashboard` (`/student/dashboard`): **ESTÁTICA** (tarjetas `350`, `Amarillo`, `24`, `15 Oct` son hardcoded)
- `RankingPage` (`/ranking`, `/student/ranking`): **ESTÁTICA** (usa `mock` de Juan Perez y Maria Lopez en lugar de `rankingService.getGlobalRanking()`)
- `ClubRanking` (`/club/ranking`): **FUNCIONANDO** (`GET /api/ranking/club`)
- `GET /api/ranking/clubs` (Backend): **INCOMPLETA** (bug SQL en `ranking.service.ts` líneas 96-104 con `param_totalPoints`)

### C. Gestión de Alumnos (`/club/students` y `/club/students/:id`)
- Listado, búsqueda, filtros y paginación (`ClubStudents`, `StudentFiltersBar`, `StudentTable`): **FUNCIONANDO** (`GET /api/students`)
- Crear alumno (`StudentFormModal`): **FUNCIONANDO** (`POST /api/students`)
- Eliminar alumno (`DeleteStudentModal`): **INCOMPLETA** (bug en `students.controller.ts:137`: usa `req.user.id` en lugar de `req.user.userId`)
- Widgets laterales (`StudentSummaryWidget`, `BeltDistributionChart`, `StudentQuickActionsWidget`): **ESTÁTICA / INCOMPLETA**
- Perfil: Asistencias (`StudentAttendanceTab`, `ManualAttendanceModal`): **FUNCIONANDO**
- Perfil: Cinturones (`StudentBeltsTab`, `PromotionFormModal`): **FUNCIONANDO**
- Perfil: Clases (`StudentClassesTab`, `AssignedGroupsWidget`): **FUNCIONANDO**
- Perfil: Eventos (`StudentEventsTab`, `EnrollStudentModal`, `EditParticipationModal`): **FUNCIONANDO**
- Perfil: Membresía (`StudentMembershipTab`, `AssignPlanModal`, `MembershipDocuments`): **FUNCIONANDO**
- Perfil: Exámenes (`StudentExamsTab`, `ExamFormModal`): **FUNCIONANDO**
- Perfil: Pagos (`StudentPaymentsTab`, `PaymentFormModal`): **FUNCIONANDO**
- Perfil: Documentos (`StudentDocumentsTab`, `DocumentsGrid`, `DocsMetricsRow`): **ESTÁTICA** (botón subir y grid sin conectar, aunque `/api/students/:id/documents` existe)
- Perfil: Notas (`StudentNotesTab`, `NoteCard`, `NotesTimeline`, `NotesMetricsRow`): **SIN IMPLEMENTAR** (datos mock, sin tabla ni endpoints en backend)

### D. Asistencia (`/club/attendance`)
- `AttendanceScannerTab` (Escáner QR): **FUNCIONANDO** (`POST /api/attendance`)
- `AttendanceDashboard` (selector de fecha, botón `Exportar`): **INCOMPLETA**
- `AttendanceOverviewTab`, `AttendanceRegisterTab`, `AttendanceHistoryTab`, `AttendanceReportsTab`: **ESTÁTICA / INCOMPLETA** (sin conectar a `/api/attendance`; faltan `PATCH/DELETE` en backend)

### E. Clases y Grupos (`/club/courses`, `/club/courses/:id`, `/club/groups/:id`)
- `ClassesDashboard` + `ClassFormModal` + `ClassesScheduleGrid` + `ScheduleTemplateModal` + `ClassesCalendarView`: **FUNCIONANDO** (`GET/POST/DELETE /api/classes`, CRUD `/api/schedules`)
- `ClassesFilterBar` y botones `Hoy` / `Exportar`: **INCOMPLETA**
- `ClassesGroupsView`: **INCOMPLETA** (contiene datos mock mezclados)
- `ClassDetailDashboard` (6 pestañas: Resumen, Alumnos, Asistencia, Instructor, Horario, Historial): **ESTÁTICA** (faltan `GET /api/classes/:id` y `PATCH /api/classes/:id`)
- `GroupDetailDashboard` (Miembros, Clases Asignadas, Editar Grupo, Comunicado): **ESTÁTICA**

### F. Taekwondo (`/club/taekwondo`, `/club/taekwondo/exams/:id`)
- `TaekwondoBeltsTab` + `BeltFormModal`: **FUNCIONANDO** (`/api/belts`)
- `MembershipsTab` + `MembershipPlanModal`: **FUNCIONANDO** (`/api/taekwondo/membership-plans`)
- `InstructorsTab` + `InstructorFormModal`: **FUNCIONANDO** (`/api/taekwondo/instructors`)
- Botones header (`Configurar sistema`, `Nuevo examen`): **INCOMPLETA**
- `ExamsTab`: **ESTÁTICA** (`mockExams`)
- `ExamDetailDashboard` + `EvaluationModal` + `EvaluationsTab`: **SIN IMPLEMENTAR** (mock; backend solo tiene `GET/POST /taekwondo/exams`, falta detalle, candidatos y calificaciones)
- `TaekwondoPromotionsTab`: **ESTÁTICA** (mock, aunque existe `/api/taekwondo/promotions`)
- `TaekwondoCertificatesTab`: **SIN IMPLEMENTAR** (mock; backend solo tiene `GET /api/certificates/verify/:code`)

### G. Finanzas (`/club/payments`)
- `ClubPayments` / `PaymentsDashboard` botones header (`Exportar Reporte`, `Registrar Transacción`): **INCOMPLETA**
- `OverviewTab`, `IncomesTab`: **ESTÁTICA** (y `paymentsService.getSummary()` llama a `/api/analytics/payments` que no existe)
- `ExpensesTab`: **SIN IMPLEMENTAR** (mock; no existe módulo de gastos en backend)
- `SettingsTab`: **INCOMPLETA**

### H. Eventos (`/club/events`)
- `UpcomingEventsTab`, `PastEventsTab`, `CreateEventModal`, `EventDetailModal`: **FUNCIONANDO** (`/api/events`)
- `EventsDashboard`: **INCOMPLETA** (`clubId` hardcoded al crear evento; botón `Calendario` sin acción)
- `RegistrationsTab`: **ESTÁTICA** (datos mock)
- Backend `events.router.ts`: **INCOMPLETA** (sin `requireRole` ni validación de `clubId` en endpoints)

### I. Tienda del Club (`/club/ecommerce`) y Academia (`/club/academy`)
- `EcommerceDashboard`: `InventoryTab`, `OrdersTab`, `StoreSettingsTab`, botón `Vincular PayPhone`: **ESTÁTICA** (backend sí tiene `/api/products` y `/api/orders`)
- `AcademyDashboard`: `CoursesTab`, `CourseBuilderTab`, `EnrolledStudentsTab`, botón `Crear Nuevo Curso`: **ESTÁTICA** (backend sí tiene `/api/courses` y `/api/enrollments`)

### J. Comunicación (`/club/communication`), Reportes (`/club/reports`) y Configuración (`/club/settings`)
- `CommunicationDashboard` (`NewCampaignTab`, `TemplatesTab`, `HistoryTab`, `Ajustes SMTP`): **SIN IMPLEMENTAR**
- `ReportsDashboard` (`FinancialReportTab`, `RetentionReportTab`, `AcademicReportTab`, `Exportar PDF`): **SIN IMPLEMENTAR**
- `SettingsDashboard`: `ClubProfileTab` (**ESTÁTICA**, aunque existe `GET /api/clubs/my-club` y `PATCH /api/clubs/:id`), `StaffRolesTab` (**SIN IMPLEMENTAR**, `users` stub sin montar), `SubscriptionTab` (**SIN IMPLEMENTAR**, `subscriptions` stub sin montar)

### K. Portal Alumno (`/student/*`)
- `StudentAttendance`: **FUNCIONANDO**
- `StudentPayments`: **FUNCIONANDO**
- `StudentCourses`: **FUNCIONANDO**
- `StudentStore`: **FUNCIONANDO**

---

## 3. FASES PLANIFICADAS

- **Fase 1:** Correcciones Base, Seguridad, Barra Superior y Perfil de Usuario *(COMPLETADA)*
- **Fase 2:** Dashboards Principales y Ranking Público *(COMPLETADA)*
- **Fase 3:** Alumnos — Widgets, Documentos y Notas *(COMPLETADA)*
- **Fase 4:** Asistencia Completa *(COMPLETADA)*
- **Fase 5:** Clases, Grupos y Detalles *(COMPLETADA)*
- **Fase 6:** Taekwondo — Exámenes, Evaluaciones, Promociones y Certificados *(COMPLETADA)*
- **Fase 7:** Finanzas — Resumen, Ingresos, Gastos y Reportes de Pagos *(COMPLETADA)*
- **Fase 8:** Tienda del Club y Academia Online *(COMPLETADA)*
- **Fase 9:** Eventos (Registros/Calendario) y Reportes *(COMPLETADA)*
- **Fase 10:** Comunicación y Configuración del Club *(COMPLETADA)*
- **Fase 11:** Resumen Real en el Perfil del Alumno *(COMPLETADA)*
- **Fase 12:** Configuración Real de Tienda (`StoreSettingsTab`) *(COMPLETADA)*

---

## 4. REGISTRO DE AVANCE
- **Ciclo 2 — Fase 8 (Validación DTO Global, Limpieza de Stubs e Integraciones Externas) — COMPLETADA (2026-12-01):**
  - `backend/src/middlewares/validate.middleware.ts`: middleware reutilizable `validateBody(DtoClass)` con `class-validator` y `class-transformer`.
  - DTOs completados y aplicados: `points.dto.ts`, `events.dto.ts`, `expenses.dto.ts`, `users.dto.ts`, `subscriptions.dto.ts`, `enrollments.dto.ts` (conectados en `expenses.router.ts`, `users.router.ts`, `points.router.ts`, `subscriptions.router.ts`, `enrollments.router.ts`).
  - Servicios backend consolidados (sin stubs): `users.service.ts` y `subscriptions.service.ts`.
  - `backend/src/utils/mailer.ts`, `auth.service.ts` y `communication.controller.ts`: utilidad centralizada `sendEmail` (soporte `RESEND_API_KEY`, `EMAIL_WEBHOOK_URL` y log en desarrollo) integrada en `forgotPassword` y campañas `email`.
  - `backend/src/modules/ecommerce/ecommerce.service.ts`, `ecommerce.controller.ts`, `ecommerce.router.ts`: endpoints `POST /api/ecommerce/payphone/prepare` y `POST /api/ecommerce/payphone/confirm`.
  - `frontend/src/store/` (`club.store.ts`, `courses.store.ts`, `ranking.store.ts`, `student.store.ts`): conectados a sus servicios reales (`settingsService`, `coursesService`, `rankingService`, `studentsService`).
  - **Pruebas Realizadas (Ciclo 2 — Fase 8):** `npx tsc --noEmit` en `frontend` (`0` errores); validación DTO HTTP (`400` en `/expenses`, `/points/add`, `/subscriptions/plan`) y `POST /api/ecommerce/payphone/prepare` (`400` cuando PayPhone no está habilitado).

- **Ciclo 2 — Fase 7 (Taekwondo, Configuración Financiera y Logo del Club) — COMPLETADA (2026-12-01):**
  - `backend/src/entities/club.entity.ts` y `backend/src/modules/clubs/clubs.dto.ts`: agregados campos `monthlyFee`, `enrollmentFee`, `payphoneStoreId`, `payphoneToken` y `email` en `UpdateClubDto`.
  - `backend/src/modules/upload/upload.service.ts` y `backend/src/app.ts`: almacenamiento local en `uploads/` como fallback real cuando no hay credenciales AWS S3 y servicio estático `/uploads`.
  - `frontend/src/services/settings.service.ts`: `updateClub` ampliado y nuevo `uploadFile(file)`.
  - `frontend/src/pages/club/taekwondo/tabs/TaekwondoBeltsTab.tsx`: columna derecha ("Próximos exámenes" y "Actividad reciente") conectada a datos reales (`taekwondoService`).
  - `frontend/src/pages/club/payments/tabs/SettingsTab.tsx`: persistencia real de `monthlyFee`, `enrollmentFee` y credenciales PayPhone del club.
  - `frontend/src/pages/club/settings/tabs/ClubProfileTab.tsx`: subida real de logo del club (`logoUrl`) al hacer clic en el overlay de cámara.
  - **Pruebas Realizadas (Ciclo 2 — Fase 7):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `GET /api/clubs/my-club` y `PATCH /api/clubs/:id` (`monthlyFee`, `enrollmentFee`) verificados en PostgreSQL.

- **Ciclo 2 — Fase 6 (Clases, Calendario y Grupos) — COMPLETADA (2026-12-01):**
  - `backend/src/modules/classes/classes.service.ts`: `getAll` ahora cuenta solo alumnos `ACTIVO` y calcula `attendanceRate` real (últimos 30 días) por clase.
  - `frontend/src/services/classes.service.ts`: agregado `attendanceRate` al tipo `ClassGroup`.
  - `frontend/src/pages/club/classes/components/ClassesTable.tsx`: filas clicables hacia `/club/courses/:id` y columna `Asistencia` con el porcentaje real.
  - `frontend/src/pages/club/classes/views/ClassesCalendarView.tsx`: mes y días dinámicos, navegación `<` / `Hoy` / `>`, vistas reales `Mes` / `Semana` / `Día`, y acciones `Ver` / `Editar`.
  - `frontend/src/pages/club/classes/views/ClassesGroupsView.tsx`: menú contextual interactivo en `FiMoreHorizontal`.
  - **Pruebas Realizadas (Ciclo 2 — Fase 6):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `GET /api/classes` con `attendanceRate` real.

- **Ciclo 2 — Fase 5 (Asistencia Avanzada: Registro por Clase y Reportes) — COMPLETADA (2026-12-01):**
  - `backend/src/modules/attendance/attendance.controller.ts` y `attendance.service.ts`: parámetro `reportType` (`general`, `alumno`, `clase`, `grupo`, `instructor`) en `GET /api/attendance/stats` devolviendo `groupedRows`.
  - `frontend/src/services/attendance.service.ts`: `getStats` acepta `reportType`.
  - `frontend/src/pages/club/attendance/tabs/AttendanceRegisterTab.tsx`: el filtro de clase (`selectedClassId`) carga y filtra los alumnos inscritos en la clase seleccionada.
  - `frontend/src/pages/club/attendance/tabs/AttendanceReportsTab.tsx`: los 5 sub-tabs de reporte (`General`, `Por alumno`, `Por clase`, `Por grupo`, `Por instructor`) consultan y renderizan tablas y CSV diferenciados.
  - **Pruebas Realizadas (Ciclo 2 — Fase 5):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `GET /api/attendance/stats` con `reportType=alumno|clase|instructor`.

- **Ciclo 2 — Fase 4 (Alumnos y Perfil del Alumno) — COMPLETADA (2026-12-01):**
  - `backend/src/modules/students/students.router.ts` y `students.controller.ts`: nuevo endpoint `POST /api/students/import` para importación masiva CSV con reporte de creados y omitidos.
  - `frontend/src/services/students.service.ts` y `attendance.service.ts`: método `importStudents` y soporte de `status` en `getByStudent`.
  - `frontend/src/components/alumnos/StudentTable.tsx`: checkboxes de selección masiva y barra de acciones en lote (`Activar`, `Inactivar`, `Exportar`).
  - `frontend/src/components/alumnos/StudentQuickActionsWidget.tsx` y `frontend/src/pages/club/ClubStudents.tsx`: importación real desde CSV con descarga de plantilla.
  - `frontend/src/components/alumnos/profile/StudentHeaderInfo.tsx` y `frontend/src/pages/club/StudentProfile.tsx`: grupo real del alumno conectado a `studentClasses`.
  - `frontend/src/components/alumnos/profile/attendance/AttendanceFilters.tsx` y `StudentAttendanceTab.tsx`: filtro funcional por estado (`PRESENT`/`ABSENT`/`LATE`), exportación CSV e impresión.
  - **Pruebas Realizadas (Ciclo 2 — Fase 4):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `POST /api/students/import` (`400` con lista vacía) y `GET /api/attendance?status=PRESENT` (`200 OK`).

- **Ciclo 2 — Fase 3 (Dashboard del Club y Barra Superior) — COMPLETADA (2026-12-01):**
  - `backend/src/modules/analytics/analytics.controller.ts` y `analytics.service.ts`: soporte de parámetro `days` en `GET /api/analytics/club` e inclusión de `students` por día en `activitySummary.dailySeries`.
  - `frontend/src/services/analytics.service.ts`: `getClubMetrics(days)` conectado al parámetro `days`.
  - `frontend/src/components/dashboard/MetricCard.tsx`: sparklines SVG calculados dinámicamente con `sparklineData`.
  - `frontend/src/pages/club/ClubDashboard.tsx`: selector real de período (`Últimos 7 días`, `Este mes (30 días)`, `Últimos 90 días`) y paso de series reales a los `MetricCard`.
  - `frontend/src/components/dashboard/NextClassesList.tsx`: menú contextual interactivo en `FiMoreVertical`.
  - `frontend/src/components/layout/TopNavLayout.tsx`: avatar real con `profileImage` o iniciales del usuario en lugar de URL externa fija.
  - **Pruebas Realizadas (Ciclo 2 — Fase 3):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `GET /api/analytics/club?days=7` y `?days=90`.

- **Ciclo 2 — Fase 2 (Integridad Transaccional y Flujo del Alumno) — COMPLETADA (2026-12-01):**
  - `backend/src/modules/orders/orders.controller.ts` y `orders.service.ts`: resolución automática de `studentId` desde `user.userId` para `STUDENT_PARENT` en `POST /api/orders` y `GET /api/orders`, más validación de cantidades enteras positivas (`> 0`).
  - `backend/src/modules/enrollments/enrollments.controller.ts` y `enrollments.service.ts`: resolución automática de `studentId` y filtrado para `STUDENT_PARENT` en `/api/enrollments`, más verificación de pertenencia del estudiante al club.
  - `frontend/src/components/courses/CourseCard.tsx` y `frontend/src/pages/student/StudentCourses.tsx`: conectados los botones `"Ver Curso"` (modal de detalle e inscripción) y `"Comprar"` (`coursesService.createEnrollment`).
  - `backend/src/modules/attendance/attendance.service.ts`: validación de `clubId` en `register` y reversión/ajuste transaccional de puntos en `updateStatus` y `remove`.
  - `backend/src/entities/payment.entity.ts`, `backend/src/modules/payments/payments.controller.ts` y `payments.service.ts`: persistencia de `method` en `markAsPaid` y ejecución de `addPoints` dentro de la misma transacción.
  - **Pruebas Realizadas (Ciclo 2 — Fase 2):** `npx tsc --noEmit` en `frontend` (`0` errores); prueba HTTP `POST /api/orders` con cantidad negativa (`400`); ciclo `POST -> PATCH ABSENT -> DELETE` en `/api/attendance` verificando suma y reversión exacta de puntos.

- **Ciclo 2 — Fase 1 (Seguridad Backend, Multi-Tenancy y Correcciones Críticas) — COMPLETADA (2026-12-01):**
  - `frontend/src/pages/auth/ResetPasswordPage.tsx`: enlaces `/login` corregidos a `/club/login`.
  - `frontend/src/services/ranking.service.ts`: migrado de URL hardcoded a instancia central `api.ts`.
  - `backend/src/entities/user.entity.ts`: declarados `isVerified`, `failedAttempts`, `lockUntil`, `resetPasswordToken`, `resetPasswordExpires`, `createdAt`, `updatedAt`.
  - `backend/src/modules/auth/auth.service.ts`: `register` público fijado a `UserRole.STUDENT_PARENT` y `clubId: null`.
  - `backend/src/modules/students/students.controller.ts`: eliminado import duplicado `StudentStatus`; validación de propiedad en `getById` para `STUDENT_PARENT`; validación `clubId` en `documents` y `classes`.
  - `backend/src/modules/events/events.controller.ts`: validación `verifyEventClub` en `uploadImage` y en todas las rutas de participaciones, más validación de `studentId` del club y ownership.
  - `backend/src/modules/taekwondo/taekwondo.controller.ts`: corregido import de `Exam` y validación `clubId` en `getPromotions`, `createExam` y `assignStudentMembership`.
  - `backend/src/modules/points/points.controller.ts` y `equipment/equipment.controller.ts`: validación `clubId`, `amount` y ownership para `STUDENT_PARENT`.
  - `backend/src/modules/communication/communication.controller.ts`: filtrado de `recipientUserIds` al club del usuario.
  - `backend/src/modules/clubs/clubs.controller.ts` y `analytics/analytics.router.ts`: restringido `GET /api/clubs` al propio club y `GET /api/analytics/admin` con `403`.
  - **Pruebas Realizadas (Ciclo 2 — Fase 1):** `npx tsc --noEmit` en `frontend` (`0` errores); HTTP `GET /api/analytics/admin` (`403`), `GET /api/clubs` (`1` club), `GET /api/ranking/club` (`200`), `GET /api/students/:fake/documents` (`404`).

- **Fases Autorizadas:** Fase 1 a Fase 12
- **Fases Completadas:** Fase 1 a Fase 12 (2026-12-01)
- **Archivos Modificados (Fase 12):**
  - `backend/src/entities/store-settings.entity.ts` (nueva entidad `StoreSettings` con PayPhone, efectivo, categorías y reglas de compra)
  - `backend/src/modules/ecommerce/ecommerce.dto.ts`, `ecommerce.service.ts`, `ecommerce.controller.ts`, `ecommerce.router.ts` (`GET/PATCH /api/ecommerce/settings`)
  - `backend/src/app.ts` (montaje de `/api/ecommerce`)
  - `frontend/src/types/ecommerce.types.ts` (interfaz `StoreSettings`)
  - `frontend/src/services/ecommerce.service.ts` (`getStoreSettings`, `updateStoreSettings`)
  - `frontend/src/pages/club/ecommerce/tabs/StoreSettingsTab.tsx` (conectado a API real para PayPhone, efectivo, añadir/eliminar categorías y reglas de compra)
- **Endpoints Utilizados / Creados (Fase 12):** `GET /api/ecommerce/settings`, `PATCH /api/ecommerce/settings`
- **Pruebas Realizadas (Fase 12):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Prueba HTTP real: ciclo completo `GET -> PATCH -> GET -> restauración PATCH /api/ecommerce/settings` verificado en PostgreSQL (`200 OK`).
- **Archivos Modificados (Fase 11):**
  - `frontend/src/components/alumnos/profile/ProfileMetricsGrid.tsx` (asistencia, pagos, membresía y próximo examen reales)
  - `frontend/src/components/alumnos/profile/BeltProgressStepper.tsx` (cinturón y progreso real del alumno)
  - `frontend/src/components/alumnos/profile/AttendanceChart.tsx` (gráfica circular real de asistencia)
  - `frontend/src/components/alumnos/profile/InstructorNoteCard.tsx` (última nota real + enlace a pestaña Notas)
  - `frontend/src/pages/club/StudentProfile.tsx` (conexión de todos los widgets del resumen con datos del alumno)
- **Pruebas Realizadas (Fase 11):** `npx tsc --noEmit` en `frontend` con 0 errores.
- **Archivos Modificados (Fase 10):**
  - `backend/src/entities/communication.entity.ts` (`CommunicationCampaign`, `MessageTemplate`)
  - `backend/src/modules/communication/communication.router.ts`, `communication.controller.ts` (`/api/communication`)
  - `backend/src/modules/users/users.router.ts`, `users.controller.ts` (`/api/users/staff`)
  - `backend/src/modules/subscriptions/subscriptions.router.ts`, `subscriptions.controller.ts` (`/api/subscriptions`)
  - `backend/src/app.ts` (montaje de `/api/communication`, `/api/users`, `/api/subscriptions`)
  - `frontend/src/services/communication.service.ts` y `settings.service.ts`
  - `frontend/src/pages/club/communication/CommunicationDashboard.tsx`, `tabs/NewCampaignTab.tsx`, `tabs/TemplatesTab.tsx`, `tabs/HistoryTab.tsx`
  - `frontend/src/pages/club/settings/tabs/ClubProfileTab.tsx`, `tabs/StaffRolesTab.tsx`, `tabs/SubscriptionTab.tsx`
- **Endpoints Utilizados / Creados (Fase 10):** `GET/POST /api/communication/campaigns`, `GET/POST/DELETE /api/communication/templates`, `GET/POST/DELETE /api/users/staff`, `GET /api/subscriptions/current`, `PATCH /api/subscriptions/plan`, `GET /api/clubs/my-club`, `PATCH /api/clubs/:id`
- **Pruebas Realizadas (Fase 10):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: ciclo `POST -> GET -> DELETE /api/communication/templates`, `GET /api/communication/campaigns`, `GET /api/users/staff` (1), `GET /api/subscriptions/current` (`ELITE`, 9 alumnos activos), `GET /api/clubs/my-club` (`Taekwondo Demo Club`).
- **Archivos Modificados (Fase 9):**
  - `backend/src/modules/events/events.router.ts`, `events.controller.ts`, `events.service.ts` (`GET /api/events/participations/all`)
  - `backend/src/modules/analytics/analytics.router.ts`, `analytics.controller.ts`, `analytics.service.ts` (`GET /api/analytics/reports`)
  - `frontend/src/services/events.service.ts` (`getClubParticipations`) y `analytics.service.ts` (`getReports`)
  - `frontend/src/pages/club/events/EventsDashboard.tsx` y `tabs/RegistrationsTab.tsx` (pestaña Inscripciones, filtro, pago, eliminación)
  - `frontend/src/pages/club/reports/ReportsDashboard.tsx`, `tabs/FinancialReportTab.tsx`, `tabs/RetentionReportTab.tsx`, `tabs/AcademicReportTab.tsx` (reportes reales y exportación PDF)
- **Endpoints Utilizados / Creados (Fase 9):** `GET /api/events/participations/all`, `GET /api/analytics/reports`
- **Pruebas Realizadas (Fase 9):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/events/participations/all` (`200 OK`, 2 registros), `GET /api/analytics/reports` (`200 OK`, `active=9, belts=3, series=6`).
- **Archivos Modificados (Fase 8):**
  - `frontend/src/services/ecommerce.service.ts` (migrado a `api` y agregados `getOrders`, `markOrderPaid`, `markOrderDelivered`)
  - `frontend/src/services/courses.service.ts` (migrado a `api` y agregados `getEnrollments`, `createEnrollment`, `completeEnrollment`)
  - `frontend/src/pages/club/ecommerce/EcommerceDashboard.tsx`, `tabs/InventoryTab.tsx`, `tabs/OrdersTab.tsx`
  - `frontend/src/pages/club/academy/AcademyDashboard.tsx`, `tabs/CoursesTab.tsx`, `tabs/CourseBuilderTab.tsx`, `tabs/EnrolledStudentsTab.tsx`
- **Endpoints Utilizados (Fase 8):** `GET/POST/PATCH/DELETE /api/products`, `GET /api/orders`, `PATCH /api/orders/:id/pay`, `PATCH /api/orders/:id/deliver`, `GET/POST/PATCH/DELETE /api/courses`, `GET/POST /api/enrollments`, `PATCH /api/enrollments/:id/complete`
- **Pruebas Realizadas (Fase 8):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/products` (10), `GET /api/orders`, `GET /api/courses` (7), `GET /api/enrollments`.
- **Archivos Modificados (Fase 7):**
  - `backend/src/entities/expense.entity.ts` (nueva entidad `Expense`)
  - `backend/src/modules/expenses/expenses.router.ts`, `expenses.controller.ts` y `backend/src/app.ts` (nuevo módulo `/api/expenses`)
  - `backend/src/modules/analytics/analytics.router.ts`, `analytics.controller.ts`, `analytics.service.ts` (`GET /api/analytics/payments`)
  - `frontend/src/services/expenses.service.ts` (nuevo servicio)
  - `frontend/src/pages/club/payments/PaymentsDashboard.tsx` (exportar reporte CSV y modal de registrar cobro)
  - `frontend/src/pages/club/payments/tabs/OverviewTab.tsx` (KPIs reales, gráfica Recharts de 6 meses y alertas pendientes)
  - `frontend/src/pages/club/payments/tabs/IncomesTab.tsx` (listado real de cobros, filtros y marcar pagado)
  - `frontend/src/pages/club/payments/tabs/ExpensesTab.tsx` (CRUD de gastos reales)
- **Endpoints Utilizados / Creados (Fase 7):** `GET /api/analytics/payments`, `GET/POST/DELETE /api/expenses`, `GET/POST /api/payments`, `PATCH /api/payments/:id/pay`
- **Pruebas Realizadas (Fase 7):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/analytics/payments`, `GET /api/payments`, y ciclo completo `POST -> GET -> DELETE /api/expenses`.
- **Archivos Modificados (Fase 6):**
  - `backend/src/modules/taekwondo/taekwondo.router.ts` y `taekwondo.controller.ts` (`GET/PATCH/DELETE /exams/:id` y relaciones de alumno en promociones/exámenes)
  - `backend/src/modules/certificates/certificates.router.ts`, `certificates.controller.ts`, `certificates.service.ts` (`GET /api/certificates`)
  - `frontend/src/services/taekwondo.service.ts` (`getExamById`, `updateExam`, `deleteExam`, `getCertificates`, `verifyCertificate`)
  - `frontend/src/pages/club/taekwondo/TaekwondoDashboard.tsx` (botones header y modal de programar examen)
  - `frontend/src/pages/club/taekwondo/tabs/ExamsTab.tsx`, `EvaluationsTab.tsx`, `TaekwondoPromotionsTab.tsx`, `TaekwondoCertificatesTab.tsx`
  - `frontend/src/pages/club/taekwondo/ExamDetailDashboard.tsx` y `components/EvaluationModal.tsx`
- **Endpoints Utilizados / Creados (Fase 6):** `GET/POST/PATCH/DELETE /api/taekwondo/exams`, `GET/POST /api/taekwondo/promotions`, `GET /api/certificates`
- **Pruebas Realizadas (Fase 6):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /taekwondo/promotions` (4), `GET /certificates` (`200 OK`), y ciclo completo `POST -> GET -> PATCH -> DELETE /taekwondo/exams`.
- **Archivos Modificados (Fase 5):**
  - `backend/src/modules/classes/classes.router.ts`, `classes.controller.ts`, `classes.service.ts` (`GET /api/classes/:id`, `PATCH /api/classes/:id`)
  - `frontend/src/services/classes.service.ts` (`getById`, `update`)
  - `frontend/src/pages/club/classes/ClassesDashboard.tsx`, `ClassesFilterBar.tsx`, `ClassesGroupsView.tsx` (filtros reales, botones Hoy/Exportar/Configuraciones)
  - `frontend/src/pages/club/classes/ClassDetailDashboard.tsx` y sus 6 pestañas (`ClassSummaryTab`, `ClassStudentsTab`, `ClassAttendanceTab`, `ClassInstructorTab`, `ClassScheduleTab`, `ClassHistoryTab`)
  - `frontend/src/pages/club/groups/GroupDetailDashboard.tsx` (datos reales, búsqueda, retiro de alumnos, horario)
- **Endpoints Utilizados / Creados (Fase 5):** `GET /api/classes`, `GET /api/classes/:id`, `PATCH /api/classes/:id`, `POST/DELETE /api/students/:id/classes`, `POST /api/attendance/batch`
- **Pruebas Realizadas (Fase 5):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/classes` (2 clases), `GET /api/classes/:id` (`Adultos`, `enrolled=1`), `PATCH /api/classes/:id` y restauración verificados en BD.
- **Archivos Modificados (Fase 4):**
  - `backend/src/modules/attendance/attendance.router.ts`, `attendance.controller.ts`, `attendance.service.ts` (`GET /stats`, `PATCH /:id`, `DELETE /:id`, filtros en `GET /`)
  - `frontend/src/services/attendance.service.ts` (`getStats`, `updateStatus`, `remove`, filtros)
  - `frontend/src/pages/club/attendance/AttendanceDashboard.tsx` (selector de fecha real y exportación CSV)
  - `frontend/src/pages/club/attendance/tabs/AttendanceOverviewTab.tsx` (KPIs y gráfico reales)
  - `frontend/src/pages/club/attendance/tabs/AttendanceRegisterTab.tsx` (toma de asistencia por lista y guardado en lote)
  - `frontend/src/pages/club/attendance/tabs/AttendanceHistoryTab.tsx` (filtros, cambio de estado y eliminación)
  - `frontend/src/pages/club/attendance/tabs/AttendanceReportsTab.tsx` (estadísticas, impresión y descarga CSV)
- **Endpoints Utilizados / Creados (Fase 4):** `GET /api/attendance/stats`, `GET/POST /api/attendance`, `POST /api/attendance/batch`, `PATCH/DELETE /api/attendance/:id`
- **Pruebas Realizadas (Fase 4):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/attendance/stats` (`200 OK`), `POST -> PATCH -> DELETE /api/attendance` verificados en BD.
- **Archivos Modificados (Fase 3):**
  - `backend/src/entities/student-note.entity.ts` (nueva entidad `StudentNote`)
  - `backend/src/modules/students/students.router.ts` y `students.controller.ts` (`GET /summary` y CRUD `/:id/notes`)
  - `frontend/src/services/students.service.ts` (`getSummary`, `getNotes`, `createNote`, `updateNote`, `deleteNote`)
  - `frontend/src/components/alumnos/StudentSummaryWidget.tsx` y `StudentQuickActionsWidget.tsx`
  - `frontend/src/pages/club/ClubStudents.tsx` y `StudentProfile.tsx`
  - `frontend/src/components/alumnos/profile/documents/` (`StudentDocumentsTab`, `DocsMetricsRow`, `DocumentsGrid`, `DocumentCard`)
  - `frontend/src/components/alumnos/profile/notes/` (`StudentNotesTab`, `NotesMetricsRow`, `NotesTimeline`, `NoteCard`)
- **Endpoints Utilizados / Creados (Fase 3):** `GET /api/students/summary`, `GET/POST/DELETE /api/students/:id/documents`, `GET/POST/PATCH/DELETE /api/students/:id/notes`
- **Pruebas Realizadas (Fase 3):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales: `GET /api/students/summary` (`total=9, active=9`), `GET /api/students/:id/documents` (`200 OK`), y ciclo completo `POST -> GET -> PATCH -> DELETE /api/students/:id/notes`.
- **Archivos Modificados (Fase 2):**
  - `backend/src/modules/analytics/analytics.service.ts` (métricas completas de club y nuevo `getStudentDashboardMetrics`)
  - `backend/src/modules/analytics/analytics.controller.ts` (`getStudentMetrics`)
  - `backend/src/modules/analytics/analytics.router.ts` (`GET /api/analytics/student`)
  - `frontend/src/services/analytics.service.ts` (nuevo servicio para métricas de club y alumno)
  - `frontend/src/pages/club/ClubDashboard.tsx` (conectado a `/api/analytics/club`, fecha actual dinámica y menú `+ Acceso rápido`)
  - `frontend/src/components/dashboard/ActivitySummary.tsx` (KPIs y gráfico de últimos 7 días reales)
  - `frontend/src/components/dashboard/NextClassesList.tsx` (clases activas reales con navegación)
  - `frontend/src/components/dashboard/BeltDistributionChart.tsx` (distribución real por cinturón)
  - `frontend/src/components/dashboard/RemindersWidget.tsx` (recordatorios reales de exámenes, membresías y pagos)
  - `frontend/src/components/dashboard/RecentActivityBar.tsx` (actividad reciente real del club)
  - `frontend/src/pages/student/StudentDashboard.tsx` (conectado a `/api/analytics/student`)
  - `frontend/src/pages/public/RankingPage.tsx` (conectado a `GET /api/ranking/global`)
- **Endpoints Utilizados / Creados (Fase 2):** `GET /api/analytics/club`, `GET /api/analytics/student`, `GET /api/ranking/global`
- **Pruebas Realizadas (Fase 2):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - `GET /api/analytics/club`: `200 OK` (`totalStudents=9`, `classes=2`, `belts=3`, `upcoming=2`, `recent=5`).
  - `GET /api/ranking/global`: `200 OK` (10 registros).
  - `GET /api/analytics/student` con token de `CLUB_OWNER`: `403 Forbidden` (RBAC correcto).
- **Archivos Modificados (Fase 1):**
  - `backend/src/modules/students/students.controller.ts` (corregido `req.user.userId` en `delete`)
  - `backend/src/modules/ranking/ranking.service.ts` (eliminada consulta SQL defectuosa en `getClubsRanking`)
  - `backend/src/modules/schedules/schedules.router.ts` (agregado `requireRole([UserRole.CLUB_OWNER])` en `POST/PUT/DELETE`)
  - `backend/src/modules/events/events.router.ts` (agregado `requireRole([UserRole.CLUB_OWNER])` en mutaciones)
  - `backend/src/modules/events/events.controller.ts` (validación de propiedad `clubId` en `verifyEventClub`)
  - `backend/src/modules/notifications/notifications.service.ts` y `notifications.controller.ts` (validación de `userId` en `markAsRead`)
  - `frontend/src/services/notifications.service.ts` (nuevo servicio para notificaciones)
  - `frontend/src/components/layout/TopNavLayout.tsx` (usuario real, menú perfil/logout, dropdown notificaciones, enlace calendario)
  - `frontend/src/pages/auth/ForgotPasswordPage.tsx` (enlaces corregidos a `/club/login`)
  - `frontend/src/pages/club/events/EventsDashboard.tsx` (`clubId` dinámico desde `useAuthStore`)
- **Endpoints Utilizados / Corregidos:** `POST /api/auth/login`, `GET /api/ranking/clubs`, `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `GET /api/events`, `POST/PUT/DELETE /api/schedules`, `DELETE /api/students/:id`
- **Pruebas Realizadas (Fase 1):**
  - `npx tsc --noEmit` en `frontend`: 0 errores.
  - Pruebas HTTP reales contra `http://localhost:4000/api`: login de `owner@tkddemo.com` exitoso (`Juan Dueño`), `GET /api/ranking/clubs` devolvió `success: true` (1 club), `GET /api/notifications` devolvió `200`, `GET /api/events` devolvió `200` (2 eventos), protección RBAC verificada en `/schedules` y `/events`.
- **Problemas Pendientes:** Dashboards principales (`ClubDashboard`, `StudentDashboard`) y `RankingPage` aún muestran datos estáticos (se resolverá en Fase 2).
