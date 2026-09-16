import type { GenderFilter, Patient } from "./types";

export function filterPatients(
  patients: Patient[],
  searchQuery: string,
  filterGender: GenderFilter,
): Patient[] {
  const query = searchQuery.toLowerCase();

  return patients.filter((p) => {
    const matchesSearch =
      p.firstName.toLowerCase().includes(query) ||
      p.lastName.toLowerCase().includes(query) ||
      p.medicalRecordNo.toLowerCase().includes(query) ||
      (p.phone ? p.phone.includes(searchQuery) : false);

    const matchesGender =
      filterGender === "ALL" ||
      (p.gender ? p.gender.toUpperCase() === filterGender : false);

    return matchesSearch && matchesGender;
  });
}
