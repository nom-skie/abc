import { useEffect, useMemo, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Footer from "./Components/layout/Footer";
import Header from "./Components/layout/Header";
import ToastContainer from "./Components/ui/Toast";
import Sidebar from "./Components/layout/Sidebar";

import AdminPage from "./Pages/AdminPage";
import AppointmentsPage from "./Pages/AppointmentsPage";
import BillingPage from "./Pages/BillingPage";
import DashboardPage from "./Pages/DashboardPage";
import PatientsPage from "./Pages/PatientsPage";
import LoginPage from "./Components/auth/LoginPage";
import ExposuresPage from "./Pages/ExposurePage";
import PatientDetailPage from "./Pages/PatientDetailPage";
import { navItems } from "./Constants/navItems";
import {
  emptyAppointment,
  emptyBill,
  emptyPatient,
  emptyExposure,
} from "./Constants/initialData";
import { api, auth, setUnauthorizedHandler } from "./services/api";
import { today } from "./utils/date";
import { toBool } from "./utils/bool";
import { filterFollowUps } from "./utils/appointment";

const makeFieldUpdater = (setter) => (field, value) =>
  setter((old) => ({ ...old, [field]: value }));

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [exposures, setExposures] = useState([]);
  const [lookups, setLookups] = useState({
    animal_types: [],
    exposure_types: [],
    ownerships: [],
    services: [],
    card_type: [],
  });
  const [exposureForm, setExposureForm] = useState(emptyExposure);
  const [showExposureForm, setShowExposureForm] = useState(false);
  const [patientForm, setPatientForm] = useState(emptyPatient);
  const [appointmentForm, setAppointmentForm] = useState(emptyAppointment);
  const [billForm, setBillForm] = useState(emptyBill);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showBillForm, setShowBillForm] = useState(false);
  const [followUpDays, setFollowUpDays] = useState("7");
  const [patientFilter, setPatientFilter] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [user, setUser] = useState(() => auth.getUser());
  const adminMode = user?.role === "admin";
  const [toasts, setToasts] = useState([]);
  const [receiptBill, setReceiptBill] = useState(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.getPatients(),
      api.getAppointments(),
      api.getBills(),
      api.getProvinces(),
      api.getExposures(),
      api.getLookups(),
    ])
      .then(([p, a, b, pr, ex, lk]) => {
        setPatients(p);
        setAppointments(a);
        setBills(b);
        setProvinces(pr);
        setExposures(ex);
        setLookups(lk);
      })
      .catch((err) => notifyError(err.message));
  }, [user]);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
  }, []);

  const dismissToast = (id) =>
    setToasts((old) => old.filter((t) => t.id !== id));

  const notify = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((old) => [...old, { id, message, type }]);
    window.setTimeout(() => dismissToast(id), type === "error" ? 5000 : 3000);
  };

  const notifyError = (message) => notify(message, "error");

  const dueAppointments = useMemo(
    () => filterFollowUps(appointments, followUpDays, today()),
    [appointments, followUpDays],
  );

  const filteredPatients = patients.filter((p) =>
    `${p.first_name} ${p.last_name} ${p.contact_no}`
      .toLowerCase()
      .includes(patientFilter.toLowerCase()),
  );

  const updatePatientForm = makeFieldUpdater(setPatientForm);
  const updateAppointmentForm = makeFieldUpdater(setAppointmentForm);
  const updateBillForm = makeFieldUpdater(setBillForm);
  const updateExposureForm = makeFieldUpdater(setExposureForm);

  const savePatient = async (e) => {
    e.preventDefault();
    try {
      const f = patientForm;
      const saved = await api.addPatient({
        first_name: f.first_name,
        middle_name: f.middle_name,
        last_name: f.last_name,
        sex: f.sex,
        birth_date: f.birth_date,
        contact_no: f.contact_no,
        email: f.email,
        has_hypertension: toBool(f.has_hypertension),
        allergies: f.allergies,
        municipality_id: f.municipality_id,
        barangay: f.barangay,
        street: f.street,
        card_id: f.card_id,
        card_number: f.card_number,
        card_expiry: f.card_expiry,
      });
      setPatients((old) => [...old, saved]);
      setPatientForm(emptyPatient);
      setShowPatientForm(false);
      notify("Patient record saved");
    } catch (err) {
      notifyError(err.message);
    }
  };

  const saveExposure = async (e) => {
    e.preventDefault();
    try {
      const f = exposureForm;
      const saved = await api.addExposure({
        patient_id: f.patient_id,
        exposure_type_id: f.exposure_type_id,
        animal_type_id: f.animal_type_id,
        animal_ownership_id: f.animal_ownership_id,
        exposure_date: f.exposure_date,
        who_category: f.who_category,
        weight: f.weight,
        is_bleeding: toBool(f.is_bleeding),
        notes: f.notes,
      });
      setExposures((old) => [...old, saved]);
      setExposureForm(emptyExposure);
      setShowExposureForm(false);
      notify("Exposure record saved");
    } catch (err) {
      notifyError(err.message);
    }
  };

  const saveAppointment = async (e) => {
    e.preventDefault();

    try {
      const saved = await api.addAppointment(appointmentForm);
      setAppointments((old) => [...old, saved]);
      setAppointmentForm(emptyAppointment);
      setShowAppointmentForm(false);
      notify("Appointment saved.");
    } catch (err) {
      notifyError(err.message);
    }
  };

  const saveBill = async (e) => {
    e.preventDefault();
    try {
      const exposure = exposures.find(
        (x) => x.exposure_id === Number(billForm.exposure_id),
      );
      if (!exposure) return notifyError("Select a patient case");

      const saved = await api.addBill({
        ...billForm,
        patient_id: exposure.patient_id,
      });
      setBills((old) => [...old, saved]);
      setBillForm(emptyBill);
      setShowBillForm(false);
      setReceiptBill(saved);
      notify("Billing record saved.");
    } catch (err) {
      notifyError(err.message);
    }
  };

  const updateAppointmentStatus = async (id, status) => {
    try {
      const updated = await api.updateAppointment(id, { status });
      setAppointments((old) =>
        old.map((a) => (a.appt_id === id ? updated : a)),
      );
      notify("Appointment status updated.");
    } catch (err) {
      notifyError(err.message);
    }
  };

  const deleteAppointment = async (id) => {
    if (!adminMode) {
      notifyError("Admin access is required.");
      return;
    }
    if (window.confirm("Delete this appointment permanently?")) {
      try {
        await api.deleteAppointment(id);
        setAppointments((old) => old.filter((a) => a.appt_id !== id));
        notify("Appointment removed.");
      } catch (err) {
        notifyError(err.message);
      }
    }
  };

  const deletePatient = async (id) => {
    if (!adminMode) {
      notifyError("Admin access is required");
      return;
    }
    if (
      window.confirm(
        "Delete this patient record permanently? A patient who has exposure records cannot be deleted.",
      )
    ) {
      try {
        await api.deletePatient(id);
        setPatients((old) => old.filter((p) => p.patient_id !== id));
        notify("Patient record removed.");
      } catch (err) {
        notifyError(err.message);
      }
    }
  };

  const deleteBill = async (id) => {
    if (!adminMode) {
      notifyError("Admin access is required.");
      return;
    }
    if (
      window.confirm(
        "Delete this billing record permanently? This cannot be undone.",
      )
    ) {
      try {
        await api.deleteBill(id);
        setBills((old) => old.filter((b) => b.bill_id !== id));
        notify("Billing record removed.");
      } catch (err) {
        notifyError(err.message);
      }
    }
  };

  const editExposure = async (id, data) => {
    try {
      const updated = await api.updateExposure(id, data);
      setExposures((old) =>
        old.map((x) => (x.exposure_id === id ? updated : x)),
      );
      notify("Exposure record updated.");
      return true;
    } catch (err) {
      notifyError(err.message);
      return false;
    }
  };

  const deleteExposure = async (id) => {
    if (!adminMode) {
      notifyError("Admin access is required");
      return;
    }
    if (
      window.confirm(
        "Delete this exposure record permanently? An exposure that has appointments or bills cannot be deleted.",
      )
    ) {
      try {
        await api.deleteExposure(id);
        setExposures((old) => old.filter((x) => x.exposure_id !== id));
        notify("Exposure record removed.");
      } catch (err) {
        notifyError(err.message);
      }
    }
  };

  const editPatient = async (id, data) => {
    try {
      const updated = await api.updatePatient(id, data);
      setPatients((old) => old.map((p) => (p.patient_id === id ? updated : p)));

      const same = (r) => r.patient_id === id;
      setAppointments((old) =>
        old.map((a) =>
          same(a)
            ? {
                ...a,
                first_name: updated.first_name,
                last_name: updated.last_name,
                contact_no: updated.contact_no,
              }
            : a,
        ),
      );
      setBills((old) =>
        old.map((b) =>
          same(b)
            ? {
                ...b,
                first_name: updated.first_name,
                last_name: updated.last_name,
              }
            : b,
        ),
      );
      notify("Patient record updated.");
      return true;
    } catch (err) {
      notifyError(err.message);
      return false;
    }
  };

  const editAppointment = async (id, data) => {
    try {
      const updated = await api.updateAppointment(id, data);
      setAppointments((old) =>
        old.map((a) => (a.appt_id === id ? updated : a)),
      );
      notify("Appointment record updated.");
      return true;
    } catch (err) {
      notifyError(err.message);
      return false;
    }
  };

  const editBill = async (id, data) => {
    try {
      const updated = await api.updateBill(id, data);
      setBills((old) => old.map((b) => (b.bill_id === id ? updated : b)));
      notify("Billing record updated.");
      return true;
    } catch (err) {
      notifyError(err.message);
      return false;
    }
  };

  const handleLogin = async (username, password) => {
    const { token, user } = await api.login(username, password);
    auth.setSession(token, user);
    setUser(user);
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    auth.clear();
    setUser(null);
    setPatients([]);
    setExposures([]);
    setAppointments([]);
    setBills([]);
    navigate("/");
  };

  const openAdmin = () => {
    adminMode ? navigate("/admin") : notifyError("Admin access is required");
  };

  if (!user)
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );

  const pageTitle =
    navItems.find((n) => n.path === pathname)?.label || "Dashboard";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Sidebar
        isOpen={mobileMenu}
        role={user.role}
        onClose={() => setMobileMenu(false)}
      />

      <main className="min-h-screen lg:ml-64">
        <Header
          title={pageTitle}
          user={user}
          onOpenMenu={() => setMobileMenu(true)}
          onLogout={handleLogout}
        />

        <div className="mx-auto max-w-[1500px] p-4 sm:p-8">
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  user={user}
                  patients={patients}
                  exposures={exposures}
                  appointments={appointments}
                  bills={bills}
                  adminMode={adminMode}
                  onViewAppointments={() => navigate("/appointments")}
                  onAddPatient={() => {
                    navigate("/patients");
                    setShowPatientForm(true);
                  }}
                  onAddExposure={() => {
                    navigate("/exposures");
                    setShowExposureForm(true);
                  }}
                  onAddAppointment={() => {
                    navigate("/appointments");
                    setShowAppointmentForm(true);
                  }}
                  onAddBill={() => {
                    navigate("/billing");
                    setShowBillForm(true);
                  }}
                  onOpenAdmin={openAdmin}
                />
              }
            />
            <Route
              path="/patients"
              element={
                <PatientsPage
                  patients={patients}
                  filteredPatients={filteredPatients}
                  filter={patientFilter}
                  onFilterChange={setPatientFilter}
                  showForm={showPatientForm}
                  onToggleForm={() => setShowPatientForm(!showPatientForm)}
                  form={patientForm}
                  onFormChange={updatePatientForm}
                  onSubmit={savePatient}
                  provinces={provinces}
                  lookups={lookups}
                />
              }
            />
            <Route
              path="/patients/:patientId"
              element={
                <PatientDetailPage
                  patients={patients}
                  exposures={exposures}
                  appointments={appointments}
                  bills={bills}
                />
              }
            />
            <Route
              path="/exposures"
              element={
                <ExposuresPage
                  patients={patients}
                  exposures={exposures}
                  lookups={lookups}
                  showForm={showExposureForm}
                  onToggleForm={() => setShowExposureForm(!showExposureForm)}
                  form={exposureForm}
                  onFormChange={updateExposureForm}
                  onSubmit={saveExposure}
                />
              }
            />
            <Route
              path="/appointments"
              element={
                <AppointmentsPage
                  patients={patients}
                  exposures={exposures}
                  dueAppointments={dueAppointments}
                  followUpDays={followUpDays}
                  onFollowUpDaysChange={setFollowUpDays}
                  onStatusChange={updateAppointmentStatus}
                  showForm={showAppointmentForm}
                  onToggleForm={() =>
                    setShowAppointmentForm(!showAppointmentForm)
                  }
                  form={appointmentForm}
                  onFormChange={updateAppointmentForm}
                  onSubmit={saveAppointment}
                />
              }
            />
            <Route
              path="/billing"
              element={
                <BillingPage
                  patients={patients}
                  exposures={exposures}
                  lookups={lookups}
                  bills={bills}
                  showForm={showBillForm}
                  onToggleForm={() => setShowBillForm(!showBillForm)}
                  form={billForm}
                  onFormChange={updateBillForm}
                  onSubmit={saveBill}
                  receiptBill={receiptBill}
                  onViewReceipt={setReceiptBill}
                  onCloseReceipt={() => setReceiptBill(null)}
                />
              }
            />
            <Route
              path="/admin"
              element={
                adminMode ? (
                  <AdminPage
                    patients={patients}
                    exposures={exposures}
                    appointments={appointments}
                    bills={bills}
                    lookups={lookups}
                    provinces={provinces}
                    adminMode={adminMode}
                    currentUserId={user.id}
                    onUpdatePatient={editPatient}
                    onUpdateExposure={editExposure}
                    onUpdateAppointment={editAppointment}
                    onUpdateBill={editBill}
                    onDeletePatient={deletePatient}
                    onDeleteExposure={deleteExposure}
                    onDeleteAppointment={deleteAppointment}
                    onDeleteBill={deleteBill}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Footer />
        </div>
      </main>
    </div>
  );
}

export default App;
