export const fullName = (p) =>
  p
    ? [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ")
    : "Unknown patient";

export const exposureLabel = (x, patients) =>
  `${fullName(patients.find((p) => p.patient_id === x.patient_id))} · ${x.exposure_type} · ${x.exposure_date}`;

export const patientOptions = (patients) =>
  [...patients]
    .sort((a, b) => fullName(a).localeCompare(fullName(b)))
    .map((p) => ({
      value: String(p.patient_id),
      label: fullName(p),
      hint: [p.contact_no, p.municipality_name].filter(Boolean).join(" · "),
    }));

export const exposureOptions = (exposures, patients) =>
  [...exposures]
    .sort(
      (a, b) =>
        b.exposure_date.localeCompare(a.exposure_date) ||
        b.exposure_id - a.exposure_id,
    )
    .map((x) => ({
      value: String(x.exposure_id),
      label: fullName(patients.find((p) => p.patient_id === x.patient_id)),
      hint: [x.exposure_type, x.exposure_date, x.animal]
        .filter(Boolean)
        .join(" · "),
    }));
