"use client";

import * as React from "react";
import {
  RiAddLine,
  RiCameraLine,
  RiCloseLine,
  RiImageLine,
  RiLinkM,
  RiUpload2Line,
  RiVideoLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { axiosInstance } from "@/lib/axios";
import axios from "axios";
import { cn } from "@/lib/utils";
import { TaskContentType } from "../generated/enums";
import type { TaskContentDto } from "../generated/types";
import type { StorageUploadResponseDto } from "@/modules/Storage/generated/types";
import MicrophoneRecorder from "./microphone-recorder.component";

interface TaskContentsInputProps {
  contents: TaskContentDto[];
  onChange: (contents: TaskContentDto[]) => void;
  onBusyChange?: (isBusy: boolean) => void;
  disabled?: boolean;
}

interface ContentRow {
  id: number;
  type: TaskContentType;
  content: string;
  previewUrl?: string;
  error?: string;
}

interface ApiResponse<T> {
  data?: T;
  message?: string;
}

const CONTENT_TYPES = [
  { value: TaskContentType.text, label: "Text" },
  { value: TaskContentType.image, label: "Image" },
  { value: TaskContentType.video, label: "Video link" },
  { value: TaskContentType.link, label: "Web link" },
  { value: TaskContentType.audio, label: "Audio" },
];

export default function TaskContentsInput({
  contents,
  onChange,
  onBusyChange,
  disabled = false,
}: TaskContentsInputProps) {
  const nextId = React.useRef(1);
  const fileInputs = React.useRef<
    Record<
      number,
      Partial<Record<"capture" | "image" | "audio", HTMLInputElement | null>>
    >
  >({});
  const [rows, setRows] = React.useState<ContentRow[]>(() =>
    contents.length > 0
      ? contents.map((content, index) => ({ id: index + 1, ...content }))
      : [{ id: 1, type: TaskContentType.text, content: "" }],
  );
  const rowsRef = React.useRef(rows);
  const previousContentsCount = React.useRef(contents.length);
  const previewUrls = React.useRef<Record<number, string>>({});
  const [uploadingId, setUploadingId] = React.useState<number | null>(null);
  const [recordingIds, setRecordingIds] = React.useState<number[]>([]);
  const isBusy = uploadingId !== null || recordingIds.length > 0;

  React.useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  React.useEffect(
    () => () => {
      Object.values(previewUrls.current).forEach((url) =>
        URL.revokeObjectURL(url),
      );
    },
    [],
  );

  React.useEffect(() => {
    if (contents.length === 0 && previousContentsCount.current > 0) {
      Object.values(previewUrls.current).forEach((url) =>
        URL.revokeObjectURL(url),
      );
      previewUrls.current = {};
      const initialRows = [
        { id: ++nextId.current, type: TaskContentType.text, content: "" },
      ];
      rowsRef.current = initialRows;
      setRows(initialRows);
    }
    previousContentsCount.current = contents.length;
  }, [contents]);

  const updateRows = (update: (current: ContentRow[]) => ContentRow[]) => {
    const next = update(rowsRef.current);
    rowsRef.current = next;
    setRows(next);
    onChange(next.map(({ type, content }) => ({ type, content })));
  };

  const updateRow = (id: number, update: Partial<ContentRow>) => {
    updateRows((current) =>
      current.map((row) =>
        row.id === id ? { ...row, ...update, error: update.error } : row,
      ),
    );
  };

  const clearPreview = (rowId: number) => {
    const previewUrl = previewUrls.current[rowId];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      delete previewUrls.current[rowId];
    }
  };

  const uploadFile = async (rowId: number, file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      updateRow(rowId, { error: "Choose a file up to 5 MiB." });
      return;
    }

    clearPreview(rowId);
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current[rowId] = previewUrl;
    setUploadingId(rowId);
    updateRow(rowId, { content: "", previewUrl, error: undefined });
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axiosInstance.post<
        ApiResponse<StorageUploadResponseDto>
      >("/storage/task-media", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = response.data.data?.url;
      if (!url) throw new Error("Upload response did not include a URL");
      clearPreview(rowId);
      updateRow(rowId, { content: url, previewUrl: undefined });
    } catch (error: unknown) {
      const message = axios.isAxiosError<ApiResponse<unknown>>(error)
        ? (error.response?.data?.message ??
          "Could not reach the API. Check that the backend is running.")
        : "Upload failed. Please try again.";
      updateRow(rowId, {
        error: typeof message === "string" ? message : "Upload failed.",
      });
    } finally {
      setUploadingId(null);
      Object.values(fileInputs.current[rowId] ?? {}).forEach((input) => {
        if (input) input.value = "";
      });
    }
  };

  const addRow = () => {
    const id = ++nextId.current;
    updateRows((current) => [
      ...current,
      { id, type: TaskContentType.text, content: "" },
    ]);
  };

  const removeRow = (id: number) => {
    clearPreview(id);
    updateRows((current) =>
      current.length > 1 ? current.filter((row) => row.id !== id) : current,
    );
  };

  return (
    <section className="space-y-2" aria-labelledby="task-contents-label">
      <h3
        id="task-contents-label"
        className="px-1 text-xs font-medium text-muted-foreground"
      >
        Add contents
      </h3>
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="flex min-w-0 flex-wrap items-start gap-2 rounded-2xl border border-border bg-background/60 p-2 sm:flex-nowrap"
          >
            <Select
              value={row.type}
              onValueChange={(value) => {
                if (!value) return;
                clearPreview(row.id);
                updateRow(row.id, {
                  type: value as TaskContentType,
                  content: "",
                  previewUrl: undefined,
                });
              }}
              disabled={disabled || uploadingId !== null}
            >
              <SelectTrigger
                size="sm"
                aria-label={`Content type ${index + 1}`}
                className="order-1 h-9 w-32 shrink-0 rounded-xl border-border bg-input/50 text-xs"
              >
                <SelectValue>
                  {CONTENT_TYPES.find((item) => item.value === row.type)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {CONTENT_TYPES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <div className="order-3 flex min-w-0 basis-full flex-wrap items-center gap-2 sm:order-2 sm:basis-0 sm:flex-1">
              {row.type === TaskContentType.text ? (
                <Input
                  value={row.content}
                  onChange={(event) =>
                    updateRow(row.id, { content: event.target.value })
                  }
                  placeholder="Add a note..."
                  aria-label="Text content"
                  disabled={disabled}
                  className="h-9 min-w-0 flex-1 rounded-xl bg-input/50 text-sm"
                />
              ) : null}

              {row.type === TaskContentType.link ||
              row.type === TaskContentType.video ? (
                <div className="relative min-w-0 flex-1">
                  {row.type === TaskContentType.video ? (
                    <RiVideoLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  ) : (
                    <RiLinkM className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  )}
                  <Input
                    type="url"
                    value={row.content}
                    onChange={(event) =>
                      updateRow(row.id, { content: event.target.value })
                    }
                    placeholder={
                      row.type === TaskContentType.video
                        ? "Video URL"
                        : "Webpage URL"
                    }
                    aria-label={
                      row.type === TaskContentType.video
                        ? "Video URL"
                        : "Webpage URL"
                    }
                    disabled={disabled}
                    className="h-9 rounded-xl bg-input/50 pl-9 text-sm"
                  />
                </div>
              ) : null}

              {row.type === TaskContentType.image ? (
                <>
                  <input
                    ref={(element) => {
                      fileInputs.current[row.id] ??= {};
                      fileInputs.current[row.id].capture = element;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    capture="environment"
                    className="sr-only"
                    aria-label="Capture or choose image"
                    disabled={disabled || uploadingId !== null}
                    onChange={(event) =>
                      void uploadFile(row.id, event.target.files?.[0])
                    }
                  />
                  <input
                    ref={(element) => {
                      fileInputs.current[row.id] ??= {};
                      fileInputs.current[row.id].image = element;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    aria-label="Upload image"
                    disabled={disabled || uploadingId !== null}
                    onChange={(event) =>
                      void uploadFile(row.id, event.target.files?.[0])
                    }
                  />
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={disabled || uploadingId !== null}
                      onClick={() =>
                        fileInputs.current[row.id]?.capture?.click()
                      }
                      className="h-9 gap-2 rounded-xl"
                    >
                      <RiCameraLine className="size-4" />
                      Capture image
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled || uploadingId !== null}
                      onClick={() => fileInputs.current[row.id]?.image?.click()}
                      className="h-9 gap-2 rounded-xl"
                    >
                      <RiUpload2Line className="size-4" />
                      Upload
                    </Button>
                    {row.content ? (
                      <a
                        href={row.content}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <RiImageLine className="size-4 shrink-0" />
                        <span className="max-w-32 truncate">
                          Image attached
                        </span>
                      </a>
                    ) : null}
                  </div>
                </>
              ) : null}

              {row.type === TaskContentType.audio ? (
                <>
                  <input
                    ref={(element) => {
                      fileInputs.current[row.id] ??= {};
                      fileInputs.current[row.id].audio = element;
                    }}
                    type="file"
                    accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm"
                    className="sr-only"
                    aria-label="Choose audio file"
                    disabled={disabled || uploadingId !== null}
                    onChange={(event) =>
                      void uploadFile(row.id, event.target.files?.[0])
                    }
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || uploadingId !== null}
                    onClick={() => fileInputs.current[row.id]?.audio?.click()}
                    className="h-9 gap-2 rounded-xl"
                  >
                    <RiUpload2Line className="size-4" />
                    Upload audio
                  </Button>
                  <MicrophoneRecorder
                    disabled={disabled || uploadingId !== null}
                    onRecorded={(file) => void uploadFile(row.id, file)}
                    onRecordingChange={(isRecording) =>
                      setRecordingIds((current) =>
                        isRecording
                          ? current.includes(row.id)
                            ? current
                            : [...current, row.id]
                          : current.filter((id) => id !== row.id),
                      )
                    }
                  />
                  {row.previewUrl || row.content ? (
                    <audio
                      controls
                      src={row.previewUrl || row.content}
                      className="h-9 max-w-full"
                      aria-label="Audio preview"
                    />
                  ) : null}
                </>
              ) : null}

              {uploadingId === row.id ? (
                <span className="text-xs text-muted-foreground" role="status">
                  Uploading...
                </span>
              ) : null}
              {row.error ? (
                <span
                  className="basis-full text-xs text-destructive"
                  role="alert"
                >
                  {row.error}
                </span>
              ) : null}
            </div>

            <div className="order-2 ml-auto flex shrink-0 items-center gap-1 sm:order-3">
              {rows.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove content ${index + 1}`}
                  title="Remove content"
                  disabled={disabled || uploadingId !== null}
                  onClick={() => removeRow(row.id)}
                  className="rounded-xl text-muted-foreground hover:text-destructive"
                >
                  <RiCloseLine className="size-4" />
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Add another content field"
                title="Add content"
                disabled={disabled || uploadingId !== null}
                onClick={addRow}
                className={cn(
                  "rounded-xl text-muted-foreground hover:text-foreground",
                )}
              >
                <RiAddLine className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
