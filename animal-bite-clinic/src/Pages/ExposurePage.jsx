import { Plus } from "lucide-react";
import ExposureForm from "../Components/exposures/ExposureForm";
import ExposureTable from "../Components/exposures/ExposureTable";
import Button from "../Components/ui/Button";
import SectionTitle from "../Components/ui/SectionTitle";

export default function ExposuresPage({
  patients,
  exposures,
  lookups,
  showForm,
  onToggleForm,
  form,
  onFormChange,
  onSubmit,
}) {
  return (
    <>
      <SectionTitle
        eyebrow="Bite cases"
        title="Exposure Records"
        description="Record each animal exposure of a patient: type of exposure, animal and WHO category."
        action={
          <Button onClick={onToggleForm}>
            <Plus size={18} /> Add exposure
          </Button>
        }
      />
      {showForm && (
        <ExposureForm
          form={form}
          patients={patients}
          lookups={lookups}
          onChange={onFormChange}
          onSubmit={onSubmit}
          onCancel={onToggleForm}
        />
      )}
      <ExposureTable exposures={exposures} patients={patients} />
    </>
  );
}