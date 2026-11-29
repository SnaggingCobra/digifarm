"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/utils/supabase/client";
import { authErrorMessage } from "@/utils/supabase/auth";
import {
  metadataText,
  readTasks,
  taskLimit,
  type NotebookTask,
} from "@/utils/supabase/farm";
import { Icon } from "@/components/icon";

type FarmProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  farm_name: string | null;
  farm_location: string | null;
  farm_size: number | null;
  land_unit: string | null;
};

type FarmNotebookProps = {
  userId: string;
  email: string;
  initialMetadata: Record<string, unknown>;
  initialProfile: FarmProfile | null;
};

type CropOption = {
  id: string;
  name: string;
  variety: string | null;
};

export function FarmNotebook({
  userId,
  email,
  initialMetadata,
  initialProfile,
}: FarmNotebookProps) {
  const [metadata, setMetadata] = useState(initialMetadata);

  const [tasks, setTasks] = useState(() =>
    readTasks(initialMetadata.notebook_tasks)
  );

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [taskCropId, setTaskCropId] = useState("");
  const [priority, setPriority] = useState<NotebookTask["priority"]>("normal");
  const [crops, setCrops] = useState<CropOption[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCrops() {
      try {
        const supabase = createClient();
        const { data: current, error: userError } =
          await supabase.auth.getUser();

        if (userError) throw userError;
        if (!current.user || current.user.id !== userId) {
          throw new Error("Please sign in again to load your crops.");
        }

        const { data, error: cropError } = await supabase
          .from("crops")
          .select("id, name, variety")
          .eq("user_id", userId)
          .order("name", { ascending: true });

        if (cropError) throw cropError;
        if (!cancelled) setCrops((data ?? []) as CropOption[]);
      } catch (loadError) {
        if (!cancelled) {
          console.error("Failed to load crops for notebook tasks", loadError);
          setError(authErrorMessage(loadError));
        }
      }
    }

    void loadCrops();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function saveTaskMetadata(
    change: (
      current: Record<string, unknown>
    ) => Record<string, unknown>,
    message: string
  ) {
    if (busy) return false;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();

      const { data: current, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;

      if (!current.user || current.user.id !== userId) {
        setError(
          "Your account session changed. Sign in again before saving."
        );
        return false;
      }

      const existingMetadata = (
        current.user.user_metadata ?? {}
      ) as Record<string, unknown>;

      const data = {
        ...existingMetadata,
        ...change(existingMetadata),
      };

      const { data: updated, error: updateError } =
        await supabase.auth.updateUser({
          data,
        });

      if (updateError) throw updateError;

      if (!updated.user) {
        throw new Error("Missing user");
      }

      setMetadata(updated.user.user_metadata);

      setTasks(
        readTasks(updated.user.user_metadata.notebook_tasks)
      );

      setSuccess(message);

      return true;
    } catch (saveError) {
      setError(authErrorMessage(saveError));
      return false;
    } finally {
      setBusy(false);
    }
  }
  
  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = title.trim();

    if (!trimmed || trimmed.length > 120) {
      setError("Enter a task using 1 to 120 characters.");
      return;
    }
    if (
      dueDate &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
        Number.isNaN(Date.parse(dueDate)))
    ) {
      setError("Choose a valid task due date.");
      return;
    }
    if (taskCropId && !crops.some((crop) => crop.id === taskCropId)) {
      setError("Choose a valid crop for this task.");
      return;
    }

    const saved = await saveTaskMetadata(
      (current) => {
        const currentTasks = readTasks(
          current.notebook_tasks
        );

        if (currentTasks.length >= taskLimit) {
          throw new Error(
            "Your notebook is full. Delete a task before adding another."
          );
        }

        return {
          notebook_tasks: [
            ...currentTasks,
            {
              id: crypto.randomUUID(),
              title: trimmed,
              done: false,
              dueDate: dueDate || null,
              cropId: taskCropId || null,
              priority,
            },
          ],
        };
      },
      "Task saved to your account."
    );

    if (saved) {
      setTitle("");
      setDueDate("");
      setTaskCropId("");
      setPriority("normal");
    }
  }

  async function updateTask(
    task: NotebookTask,
    remove: boolean
  ) {
    if (remove && !window.confirm(`Delete the task "${task.title}"?`)) {
      return;
    }

    await saveTaskMetadata(
      (current) => {
        const currentTasks = readTasks(
          current.notebook_tasks
        );

        return {
          notebook_tasks: remove
            ? currentTasks.filter(
                (entry) => entry.id !== task.id
              )
            : currentTasks.map((entry) =>
                entry.id === task.id
                  ? {
                      ...entry,
                      done: !task.done,
                    }
                  : entry
              ),
        };
      },
      remove
        ? "Task deleted."
        : task.done
          ? "Task marked as open."
          : "Task completed."
    );
  }

  const completed = tasks.filter(
    (task) => task.done
  ).length;

  const farmName =
    initialProfile?.farm_name ||
    metadataText(metadata.farm_name);

  const fullName =
    initialProfile?.full_name ||
    metadataText(metadata.full_name);

  const farmLocation =
    initialProfile?.farm_location ||
    metadataText(metadata.farm_location);

  const phone =
    initialProfile?.phone || metadataText(metadata.phone);

  const farmSize = initialProfile?.farm_size;
  const landUnit = initialProfile?.land_unit;
  const displayEmail = email || "No email available";

  return (
    <>
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Your farm notebook</p>

          <h1
            className="break-words"
            style={{ fontFamily: "Georgia, serif" }}
          >
            {farmName ||
              "A new chapter for your farm."}
          </h1>

          <p className="muted break-words">
            {fullName
              ? `Welcome, ${fullName}.`
              : "Welcome to your farm."}
          </p>
        </div>

        <span className="tag">
          <Icon name="sprout" />
          My farm
        </span>
      </header>

      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="muted">Open tasks</span>
          <strong>
            {tasks.length - completed}
          </strong>
        </div>

        <div className="stat-card">
          <span className="muted">Completed</span>
          <strong>{completed}</strong>
        </div>

        <div className="stat-card">
          <span className="muted">
            Farm location
          </span>

          <strong className="break-words text-lg">
            {farmLocation || "Not added yet"}
          </strong>
        </div>
      </div>

      {error && (
        <p
          className="form-message error"
          role="alert"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          className="form-message success"
          role="status"
        >
          {success}
        </p>
      )}

      <div className="dashboard-grid">
        <section
          className="dashboard-card min-w-0"
          aria-labelledby="tasks-heading"
          aria-busy={busy}
        >
          <div className="flex items-center justify-between gap-4">
            <h2
              id="tasks-heading"
              className="font-serif text-2xl"
            >
              On the farm
            </h2>

            <Icon name="notebook" />
          </div>

          <p className="muted my-3 text-sm">
            Account notebook: {tasks.length} of{" "}
            {taskLimit} tasks.
          </p>

          <form
            className="auth-form"
            onSubmit={addTask}
          >
            <div className="field">
              <label htmlFor="task-title">
                New task
              </label>

              <input
                id="task-title"
                name="task"
                placeholder="e.g. Check the irrigation lines"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                maxLength={120}
                required
                disabled={
                  busy ||
                  tasks.length >= taskLimit
                }
              />
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-due-date">Due date (optional)</label>
                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  disabled={busy || tasks.length >= taskLimit}
                />
              </div>
              <div className="field">
                <label htmlFor="task-crop">Related crop (optional)</label>
                <select
                  id="task-crop"
                  value={taskCropId}
                  onChange={(event) => setTaskCropId(event.target.value)}
                  disabled={busy || tasks.length >= taskLimit}
                >
                  <option value="">No crop selected</option>
                  {crops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.name}
                      {crop.variety ? ` — ${crop.variety}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  value={priority}
                  onChange={(event) =>
                    setPriority(
                      event.target.value === "high"
                        ? "high"
                        : event.target.value === "low"
                          ? "low"
                          : "normal",
                    )
                  }
                  disabled={busy || tasks.length >= taskLimit}
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <button
              className="button button-primary button-small self-start"
              disabled={
                busy ||
                tasks.length >= taskLimit
              }
              type="submit"
            >
              <Icon name="plus" />

              {busy
                ? "Saving..."
                : "Add task"}
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <Icon name="leaf" />

              <h3>No tasks yet.</h3>

              <p className="muted">
                Your next farm task belongs here.
              </p>
            </div>
          ) : (
            <ul className="task-list mt-5">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className={`task-item ${
                    task.done
                      ? "task-done"
                      : ""
                  }`}
                >
                  <label className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() =>
                        updateTask(
                          task,
                          false
                        )
                      }
                      disabled={busy}
                      className="mt-1 size-4 shrink-0 accent-[#254e3c]"
                    />

                    <span className="break-words [overflow-wrap:anywhere]">
                      <strong>{task.title}</strong>
                      <span className="task-meta">
                        {task.dueDate && <span>Due {task.dueDate}</span>}
                        {task.cropId && (
                          <span>
                            {crops.find((crop) => crop.id === task.cropId)?.name ??
                              "Crop"}
                          </span>
                        )}
                        <span className="tag">
                          {task.priority} priority
                        </span>
                      </span>
                    </span>
                  </label>

                  <button
                    type="button"
                    className="button button-light button-small shrink-0"
                    onClick={() =>
                      updateTask(
                        task,
                        true
                      )
                    }
                    disabled={busy}
                    aria-label={`Delete task: ${task.title}`}
                    title="Delete task"
                  >
                    <Icon name="close" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>


        <section
          className="dashboard-card min-w-0"
          aria-labelledby="farm-heading"
        >
          <h2
            id="farm-heading"
            className="font-serif text-2xl"
          >
            Farm details
          </h2>

          <dl className="farm-profile-summary">
            <div>
              <dt>Farm name</dt>
              <dd>{farmName || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Farm location</dt>
              <dd>{farmLocation || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Farm size</dt>
              <dd>
                {farmSize == null
                  ? "Not added yet"
                  : `${farmSize}${landUnit ? ` ${landUnit}` : ""}`}
              </dd>
            </div>
            <div>
              <dt>Contact phone</dt>
              <dd>{phone || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Account email</dt>
              <dd>{displayEmail}</dd>
            </div>
          </dl>
          <p className="muted my-3 text-sm">
            Update your farm information from Settings.
          </p>
          <Link
            href="/dashboard/settings"
            className="button button-secondary"
          >
            Manage farm details
          </Link>
        </section>
      </div>
    </>
  );
}