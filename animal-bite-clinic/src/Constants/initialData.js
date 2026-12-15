import { today } from "../utils/date";

export const emptyPatient = {
  first_name: "",
  middle_name: "",
  last_name: "",
  sex: "",
  birth_date: "",
  contact_no: "",
  email: "",
  allergies: "",
  has_hypertension: "No",
  province_id: "",
  municipality_id: "",
  barangay: "",
  street: "",
  card_id: "",
  card_number: "",
  card_expiry: "",
};

export const emptyExposure = {
  patient_id: "",
  exposure_type_id: "",
  animal_type_id: "",
  animal_ownership_id: "",
  exposure_date: today(),
  who_category: "",
  is_bleeding: "No",
  weight: "",
  notes: "",
};

export const emptyAppointment = {
  patient: "",
  contact: "",
  date: "",
  time: "",
  purpose: "Vaccination follow-up",
  notes: "",
  status: "Pending",
};

export const emptyBill = {
  exposure_id: "",
  service_id: "",
  method: "Cash",
  ref_no: "",
  payment_date: today(),
  amount: "",
  discount_type: "None",
  discount_amount: "0",
};
