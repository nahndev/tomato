export interface User {
  id: string;
  departmentId: string;
  eid: string | null;
  name: string;
  familyName: string | null;
  email: string;
  tel: string | null;
  jobs: { job: { id: string; name: string } }[];
}
