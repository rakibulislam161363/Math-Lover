import { ClassLevel } from "../../../generated/prisma/enums";

export interface StudentProfileInput {
  classLevel?: ClassLevel | null;
  schoolName?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
}
