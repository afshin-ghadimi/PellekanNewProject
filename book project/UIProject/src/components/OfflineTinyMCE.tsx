import { Box, CircularProgress, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../api/http";

type OfflineTinyMCEProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  height?: number;
};

declare global {
  interface Window {
    tinymce?: {
      init: (config: Record<string, unknown>) => void;
      get: (selector: string) => TinyMCEEditor | undefined;
    };
  }
}

type TinyMCEEditor = {
  setContent: (html: string) => void;
  getContent: () => string;
  on: (event: string, callback: () => void) => void;
  destroy: () => void;
};

type TinyMCEImageUploadBlob = {
  blob: () => Blob;
  filename: () => string;
};

const normalizedApiBaseUrl = API_BASE_URL.replace(/\/$/, "");
const articleImageUploadUrl = `${normalizedApiBaseUrl}/article/upload-image`;

const scriptSrc = "/tinymce/tinymce.min.js";
let scriptLoading: Promise<void> | null = null;

function loadTinyMCE() {
  if (scriptLoading) {
    return scriptLoading;
  }

  scriptLoading = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${scriptSrc}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("TinyMCE load failed")));
      return;
    }

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.referrerPolicy = "no-referrer";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("TinyMCE load failed"));
    document.head.appendChild(script);
  });

  return scriptLoading;
}

function OfflineTinyMCE({
  value,
  onChange,
  label,
  placeholder,
  height = 360,
}: OfflineTinyMCEProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editorId = useRef(`tinymce-${Math.random().toString(36).slice(2)}`);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;

    loadTinyMCE()
      .then(() => {
        if (cancelled || !window.tinymce || !textareaRef.current) {
          return;
        }

        window.tinymce.init({
          target: textareaRef.current,
          height,
          menubar: true,
          toolbar:
            "undo redo | blocks | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media table | code fullscreen help",
          plugins: [
            "advlist",
            "autolink",
            "lists",
            "link",
            "image",
            "media",
            "table",
            "code",
            "fullscreen",
            "wordcount",
            "help",
          ],
          placeholder,
          setup(editor: TinyMCEEditor) {
            editor.setContent(valueRef.current || "");
            editor.on("Change KeyUp Undo Redo", () => {
              onChangeRef.current(editor.getContent());
            });
          },
          license_key: "gpl",
          skin: "oxide",
          content_css: "default",
          base_url: "/tinymce",
          suffix: ".min",
          automatic_uploads: true,
          file_picker_types: "image",
          images_upload_handler(
            blobInfo: TinyMCEImageUploadBlob,
            success: (url: string) => void,
            failure: (message: string) => void,
          ) {
            const token = localStorage.getItem("auth_token");
            if (!token) {
              failure("برای بارگذاری تصویر باید وارد شوید.");
              return;
            }

            const formData = new FormData();
            formData.append("file", blobInfo.blob(), blobInfo.filename());

            fetch(articleImageUploadUrl, {
              method: "POST",
              body: formData,
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
              .then((response) => {
                if (!response.ok) {
                  return response.text().then((text) => {
                    throw new Error(text || "خطای سرور هنگام بارگذاری تصویر.");
                  });
                }

                return response.json();
              })
              .then((data) => {
                if (typeof data?.location === "string" && data.location) {
                  success(data.location);
                } else {
                  failure("مسیر تصویر از سرور دریافت نشد.");
                }
              })
              .catch((error) => {
                failure(error?.message ?? "بارگذاری تصویر ممکن نشد.");
              });
          },
        });
      })
      .then(() => {
        if (!cancelled) {
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      const editor = window.tinymce?.get(editorId.current);
      editor?.destroy();
    };
  }, [height, placeholder]);

  useEffect(() => {
    const editor = window.tinymce?.get(editorId.current);
    if (editor && editor.getContent() !== value) {
      editor.setContent(value ?? "");
    }
  }, [value]);

  return (
    <Box>
      {label ? (
        <Typography variant="subtitle2" gutterBottom>
          {label}
        </Typography>
      ) : null}
      <Box sx={{ position: "relative", minHeight: height }}>
        <textarea ref={textareaRef} id={editorId.current} defaultValue={value} />
        {loading && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              bgcolor: "rgba(0,0,0,0.04)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 2,
            }}
          >
            <CircularProgress size={24} />
          </Box>
        )}
        {failed && (
          <Typography variant="caption" color="error" mt={1}>
            لطفاً فایل `tinymce.min.js` از build رایگان TinyMCE (classic) را در مسیر
            `public/tinymce/tinymce.min.js` قرار بدهید تا ادیتور بدون اینترنت بارگذاری شود.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export default OfflineTinyMCE;
