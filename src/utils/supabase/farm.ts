export const landUnits = ["ropani", "aana", "bigha", "kattha", "dhur", "hectare", "acre"] as const;

export function metadataText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function farmerDetails(form: FormData) {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const fullName = text("full_name");
  const size = text("farm_size");
  const unit = text("land_unit");
  if (!fullName || fullName.length > 100) throw new Error("Enter your name using 1 to 100 characters.");
  if (size && (!Number.isFinite(Number(size)) || Number(size) < 0)) throw new Error("Enter a valid, non-negative farm size.");
  if (!landUnits.some((value) => value === unit)) throw new Error("Choose a valid land unit.");
  if (text("phone").length > 40 || text("farm_name").length > 100 || text("farm_location").length > 160) throw new Error("Please shorten your farm details to fit the field limits.");
  return { full_name: fullName, phone: text("phone"), farm_name: text("farm_name"), farm_location: text("farm_location"), farm_size: size ? Number(size) : null, land_unit: unit };
}

export type NotebookTask = {
  id: string;
  title: string;
  done: boolean;
  dueDate: string | null;
  cropId: string | null;
  priority: "low" | "normal" | "high";
};
export const taskLimit = 12;

export function readTasks(value: unknown): NotebookTask[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value
    .filter(
      (
        task,
      ): task is Record<string, unknown> & {
        id: string;
        title: string;
        done: boolean;
      } => {
        if (
          !task ||
          typeof task !== "object" ||
          typeof task.id !== "string" ||
          typeof task.title !== "string" ||
          typeof task.done !== "boolean" ||
          task.id.length > 80 ||
          !task.title.trim() ||
          task.title.length > 120 ||
          ids.has(task.id)
        ) {
          return false;
        }
        ids.add(task.id);
        return true;
      },
    )
    .slice(0, taskLimit)
    .map((task) => ({
      id: task.id,
      title: task.title,
      done: task.done,
      dueDate:
        typeof task.dueDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
          ? task.dueDate
          : null,
      cropId: typeof task.cropId === "string" ? task.cropId : null,
      priority:
        task.priority === "low" || task.priority === "high"
          ? task.priority
          : "normal",
    }));
}

export const cropStatuses = [
  "planned",
  "growing",
  "ready",
  "harvested",


] as const;

export type CropStatus= (typeof cropStatuses)[number];

export type Crop = {
  id: string;
  user_id: string;
  name: string;
  variety: string | null;
  area: string | null;
  area_unit: string | null;
  planting_date: string | null;
  expected_harvest_date: string | null;
  status: CropStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;


};
