
import { useEffect, useRef } from "react";

import Editor from "@monaco-editor/react";
import type { OnMount } from "@monaco-editor/react";

import {
  FileCode2,
  Copy,
  RotateCcw,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../ui/Button";

import {
  useThemeStore,
} from "../../stores/theme.store";

interface Props {
  query: string;
  onChange: (query: string) => void;
  onRun?: () => void;
  onReset?: () => void;
  disabled?: boolean;
}

export default function SqlEditor({
  query,
  onChange,
  onRun,
  onReset,
  disabled = false,
}: Props) {
  const theme = useThemeStore(
    (state) => state.resolvedTheme
  );

  const runRef = useRef(onRun);
  const disabledRef = useRef(disabled);

  useEffect(() => {
    runRef.current = onRun;
    disabledRef.current = disabled;
  }, [onRun, disabled]);

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(
      monaco.KeyMod.CtrlCmd |
        monaco.KeyCode.Enter,
      () => {
        if (!disabledRef.current) {
          runRef.current?.();
        }
      }
    );
  };

  const copyQuery = async () => {
    try {
      await navigator.clipboard.writeText(query);
      toast.success("SQL query copied");
    } catch {
      toast.error("Unable to copy query");
    }
  };

  return (
    <section className="ql-v2-editor">
      <header className="ql-v2-editor-header">
        <div>
          <FileCode2 size={17} />
          <span>query.sql</span>
        </div>

        <div>
          <span className="ql-v2-editor-language">
            PostgreSQL
          </span>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Copy SQL"
            title="Copy SQL"
            onClick={copyQuery}
          >
            <Copy size={15} />
          </Button>

          {onReset && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Reset SQL"
              title="Reset SQL"
              disabled={disabled}
              onClick={onReset}
            >
              <RotateCcw size={15} />
            </Button>
          )}
        </div>
      </header>

      <Editor
        height="300px"
        defaultLanguage="sql"
        value={query}
        theme={theme === "dark" ? "vs-dark" : "light"}
        onChange={(value) => onChange(value ?? "")}
        onMount={handleMount}
        options={{
          fontFamily: "'Geist Mono Variable', monospace",
          fontSize: 14,
          lineHeight: 24,
          minimap: { enabled: false },
          automaticLayout: true,
          smoothScrolling: true,
          cursorSmoothCaretAnimation: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          readOnly: disabled,
          padding: {
            top: 18,
            bottom: 18,
          },
        }}
      />

      <footer className="ql-v2-editor-footer">
        <span>SQL · UTF-8</span>

        <span>
          {query.split("\n").length} lines
        </span>

        {onRun && (
          <span>
            <kbd>Ctrl / Cmd</kbd> + <kbd>Enter</kbd>
          </span>
        )}
      </footer>
    </section>
  );
}
