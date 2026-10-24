"use client";

import * as React from "react";
import { RiMicLine, RiStopLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";

interface MicrophoneRecorderProps {
  onRecorded: (file: File) => void;
  onRecordingChange?: (isRecording: boolean) => void;
  disabled?: boolean;
}

export default function MicrophoneRecorder({
  onRecorded,
  onRecordingChange,
  disabled = false,
}: MicrophoneRecorderProps) {
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [isRecording, setIsRecording] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(
    () => () => {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
        "audio/ogg",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(
        stream,
        preferredType ? { mimeType: preferredType } : undefined,
      );
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        const mimeType = recorder.mimeType.split(";")[0] || "audio/webm";
        const extension =
          mimeType === "audio/mp4"
            ? "m4a"
            : mimeType === "audio/ogg"
              ? "ogg"
              : "webm";
        onRecorded(
          new File(chunks, `recording-${Date.now()}.${extension}`, {
            type: mimeType,
          }),
        );
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
        onRecordingChange?.(false);
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      onRecordingChange?.(true);
    } catch {
      setError("Microphone access is unavailable. Check browser permissions.");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant={isRecording ? "destructive" : "outline"}
        onClick={isRecording ? stopRecording : startRecording}
        disabled={disabled}
        aria-pressed={isRecording}
        className="h-9 shrink-0 gap-2 rounded-xl"
      >
        {isRecording ? (
          <RiStopLine className="size-4" />
        ) : (
          <RiMicLine className="size-4" />
        )}
        {isRecording ? "Stop recording" : "Record audio"}
      </Button>
      {isRecording ? (
        <span className="text-xs text-status-danger-foreground" role="status">
          Recording
        </span>
      ) : null}
      {error ? (
        <span className="text-xs text-destructive" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
