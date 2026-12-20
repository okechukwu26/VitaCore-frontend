// lib/bulkInvite.ts
import ExcelJS from "exceljs";
import { Role } from "@/interface/role";
import { MembershipType } from "@/components/dashboard/_components/user/invite.schema";

export const MAX_BULK_ROWS = 10;

export interface BulkInviteRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  roleName: string;
  type: MembershipType | "";
  errors: Partial<
    Record<"firstName" | "lastName" | "email" | "roleId" | "type", string>
  >;
}

export async function buildInviteTemplate(roles: Role[]): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();

  // Hidden sheet backing the dropdowns — data validation needs a real range.
  const listSheet = workbook.addWorksheet("Lists");
  listSheet.state = "veryHidden";

  const roleNames = roles.map((r) => r.name);
  const typeValues = Object.values(MembershipType);

  roleNames.forEach((name, i) => (listSheet.getCell(i + 1, 1).value = name));
  typeValues.forEach((type, i) => (listSheet.getCell(i + 1, 2).value = type));

  workbook.definedNames.add(`Lists!$A$1:$A$${roleNames.length}`, "RoleList");
  workbook.definedNames.add(`Lists!$B$1:$B$${typeValues.length}`, "TypeList");

  const sheet = workbook.addWorksheet("Invites");
  sheet.columns = [
    { header: "First Name", key: "firstName", width: 20 },
    { header: "Last Name", key: "lastName", width: 20 },
    { header: "Email", key: "email", width: 30 },
    { header: "Role", key: "role", width: 25 },
    { header: "Membership Type", key: "type", width: 20 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (let row = 2; row <= MAX_BULK_ROWS + 1; row++) {
    sheet.getCell(`D${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ["RoleList"],
      showErrorMessage: true,
      errorTitle: "Invalid role",
      error: "Select a role from the dropdown.",
    };
    sheet.getCell(`E${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ["TypeList"],
      showErrorMessage: true,
      errorTitle: "Invalid type",
      error: "Select a membership type from the dropdown.",
    };
  }

  sheet.getCell("G1").value = `Max ${MAX_BULK_ROWS} users per upload`;
  sheet.getCell("G1").font = { italic: true, color: { argb: "FF64748B" } };

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return new Blob([arrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

function cellToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    if ("text" in val && typeof val.text === "string") return val.text;
    if ("result" in val) return String(val.result ?? "");
  }
  return String(val);
}

export async function parseInviteExcel(
  arrayBuffer: ArrayBuffer,
  roles: Role[],
): Promise<{ rows: BulkInviteRow[]; fileError?: string }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const sheet =
    workbook.getWorksheet("Invites") ?? workbook.worksheets[0];
  if (!sheet) {
    return {
      rows: [],
      fileError: "Could not find an 'Invites' sheet in this file.",
    };
  }

  const headerRow = sheet.getRow(1);
  const colMap = new Map<string, number>();
  headerRow.eachCell((cell, colNumber) => {
    const label = cellToString(cell.value).trim();
    if (label) colMap.set(label, colNumber);
  });

  const rawRows: Record<string, string>[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const record: Record<string, string> = {};
    for (const [header, colIdx] of colMap.entries()) {
      record[header] = cellToString(row.getCell(colIdx).value).trim();
    }
    rawRows.push(record);
  });

  const dataRows = rawRows.filter(
    (r) =>
      (r["First Name"] ?? "").trim() ||
      (r["Last Name"] ?? "").trim() ||
      (r["Email"] ?? "").trim(),
  );

  if (dataRows.length === 0) {
    return {
      rows: [],
      fileError: "No rows found. Fill in the template before uploading.",
    };
  }
  if (dataRows.length > MAX_BULK_ROWS) {
    return {
      rows: [],
      fileError: `This file has ${dataRows.length} rows — maximum is ${MAX_BULK_ROWS} per upload.`,
    };
  }

  const roleByName = new Map(
    roles.map((r) => [r.name.trim().toLowerCase(), r]),
  );

  const rows: BulkInviteRow[] = dataRows.map((r) => {
    const roleName = (r["Role"] ?? "").trim();
    const type = (r["Membership Type"] ?? "").trim().toUpperCase();
    const matchedRole = roleByName.get(roleName.toLowerCase());

    const row: BulkInviteRow = {
      id: crypto.randomUUID(),
      firstName: (r["First Name"] ?? "").trim(),
      lastName: (r["Last Name"] ?? "").trim(),
      email: (r["Email"] ?? "").trim(),
      roleId: matchedRole?.id ?? "",
      roleName: matchedRole?.name ?? roleName,
      type:
        type === "OWNER" || type === "STANDARD" ? (type as MembershipType) : "",
      errors: {},
    };
    row.errors = validateBulkRow(row);
    return row;
  });

  return { rows };
}

export function validateBulkRow(row: BulkInviteRow): BulkInviteRow["errors"] {
  const errors: BulkInviteRow["errors"] = {};
  if (!row.firstName) errors.firstName = "Required";
  if (!row.lastName) errors.lastName = "Required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email))
    errors.email = "Invalid email";
  if (!row.roleId) errors.roleId = "Select a role";
  if (!row.type) errors.type = "Select a type";
  return errors;
}
