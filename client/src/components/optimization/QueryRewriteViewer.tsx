import { DiffEditor } from "@monaco-editor/react";

import {
    Copy,
    Code2,
    Info,
} from "lucide-react";

import { useThemeStore } from "../../stores/theme.store";

import { toast } from "sonner";

interface Props {
    originalQuery: string;
    optimizedQuery: string;
    explanation: string | null;
}

export default function QueryRewriteViewer({
    originalQuery,
    optimizedQuery,
    explanation,
}: Props) {

    const resolvedTheme = useThemeStore(
        (state) => state.resolvedTheme
    );

    const copyQuery = async () => {

        try {

            await navigator.clipboard.writeText(
                optimizedQuery
            );

            toast.success(
                "Optimized SQL copied"
            );

        } catch {

            toast.error(
                "Unable to copy SQL to clipboard"
            );
        }
    };

    return (

        <section className="ql-opt-rewrite">

            <div className="ql-opt-section-header">

                <div className="ql-opt-section-heading">

                    <Code2 size={19} />

                    <h3>SQL rewrite comparison</h3>

                </div>

                <button
                    type="button"
                    className="ql-opt-button secondary"
                    onClick={copyQuery}
                >

                    <Copy size={15} />

                    Copy SQL

                </button>

            </div>

            <div className="ql-opt-diff-labels">

                <span>Original query</span>

                <span>Suggested rewrite</span>

            </div>

            <div className="ql-opt-diff-editor">

                <DiffEditor

                    height="300px"

                    language="sql"

                    theme={
                        resolvedTheme === "dark"
                            ? "vs-dark"
                            : "light"
                    }

                    original={originalQuery}

                    modified={optimizedQuery}

                    options={{

                        readOnly: true,

                        originalEditable: false,

                        renderSideBySide: true,

                        automaticLayout: true,

                        minimap: {
                            enabled: false,
                        },

                        fontFamily:
                            "'Geist Mono Variable', monospace",

                        fontSize: 13,

                        lineHeight: 23,

                        scrollBeyondLastLine: false,

                        wordWrap: "on",

                        renderOverviewRuler: false,

                    }}

                />

            </div>

            {explanation && (

                <div className="ql-opt-rewrite-explanation">

                    <Info size={18} />

                    <div>

                        <strong>Why this rewrite?</strong>

                        <p>{explanation}</p>

                    </div>

                </div>

            )}

        </section>
    );
}