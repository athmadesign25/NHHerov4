const campusPhotos: Partial<Record<number, string>> = {
  38: "/emergency/mazumdar-shaw-restored.webp",
  121: "/images/hospitals/cardiac-sciences-campus.webp",
};

export function emergencyHospitalPhoto(id: number): string {
  return campusPhotos[id] ?? `/images/hospitals/directory-cards/${id}.webp`;
}
