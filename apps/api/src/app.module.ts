import { Module } from '@nestjs/common';
import { AppConfigModule } from '@tomato/config';
import { EventsModule } from '@tomato/events';
import { PrismaModule } from './common';
import { envSchema } from './config';
import { AuthModule } from './modules/auth/auth.module';
import { BoardAgendaModule } from './modules/boards/board-agenda/board-agenda.module';
import { BoardTableModule } from './modules/boards/board-table/board-table.module';
import { BoardsModule } from './modules/boards/boards.module';
import { HealthModule } from './modules/health/health.module';
import { SubmissionDependenciesModule } from './modules/submission-dependencies/submission-dependencies.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { TemplateCategoriesModule } from './modules/template-categories/template-categories.module';
import { TemplateVersionsModule } from './modules/template-versions/template-versions.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { CertificationTypesModule } from './modules/certification-types/certification-types.module';
import { CertificationsModule } from './modules/certifications/certifications.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { MapsModule } from './modules/maps/maps.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RolesModule } from './modules/roles/roles.module';
import { TestKitsModule } from './modules/test-kits/test-kits.module';
import { TodosModule } from './modules/todos/todos.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    AppConfigModule.forRoot(envSchema),
    EventsModule,
    PrismaModule,
    HealthModule,
    AuthModule,
    TemplateCategoriesModule,
    TemplatesModule,
    TemplateVersionsModule,
    BoardsModule,
    BoardTableModule,
    BoardAgendaModule,
    SubmissionsModule,
    SubmissionDependenciesModule,
    DepartmentsModule,
    DocumentsModule,
    MapsModule,
    RolesModule,
    PermissionsModule,
    UsersModule,
    JobsModule,
    CertificationTypesModule,
    CertificationsModule,
    TodosModule,
    TestKitsModule,
  ],
})
export class AppModule {}
