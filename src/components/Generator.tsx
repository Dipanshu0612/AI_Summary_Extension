import { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Sparkles,
  Copy,
  Check,
  Calendar,
} from "lucide-react";
import { loadConfig } from "../lib/storage";
import { CRMConfig } from "../types";

interface GeneratorProps {
  onOpenSettings: () => void;
}

export default function Generator({ onOpenSettings }: GeneratorProps) {
  const [config, setConfig] = useState<CRMConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  useEffect(() => {
    loadConfig().then(setConfig);
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = date.getDate();
    const suffix =
      day === 1 || day === 21 || day === 31
        ? "st"
        : day === 2 || day === 22
          ? "nd"
          : day === 3 || day === 23
            ? "rd"
            : "th";
    const month = date.toLocaleDateString("en-US", { month: "long" });
    const year = date.getFullYear();
    return `${day}${suffix} ${month} ${year}`;
  };

  const generateReport = async () => {
    if (!config?.apiUrl) {
      alert("Please configure your CRM settings first.");
      onOpenSettings();
      return;
    }

    setLoading(true);
    setReport("");

    try {
      if (!config.openAiApiKey) {
        throw new Error("Please configure your OpenAI API Key in Settings");
      }

      const teamMemberIds = config.teamMemberIds || [];
      if (teamMemberIds.length === 0) {
        throw new Error("Please configure Team Member IDs in Settings");
      }

      const comments: string[] = [];
      const [year, month, day] = selectedDate.split("-");
      const formattedPeriodDate = `${day}-${month}-${year}`; // DD-MM-YYYY

      for (const staffId of teamMemberIds) {
        const bodyParams = new URLSearchParams();
        bodyParams.append("draw", "3");
        bodyParams.append("start", "0");
        bodyParams.append("length", "-1");
        bodyParams.append("range", "period");
        bodyParams.append("period-from", formattedPeriodDate);
        bodyParams.append("period-to", formattedPeriodDate);
        bodyParams.append("staff_id", staffId.trim());
        bodyParams.append("clientid", "");
        bodyParams.append("billable", "0");

        for (let i = 0; i <= 10; i++) {
          bodyParams.append(`columns[${i}][data]`, String(i));
          bodyParams.append(`columns[${i}][name]`, "");
          bodyParams.append(`columns[${i}][searchable]`, "true");
          bodyParams.append(`columns[${i}][orderable]`, "true");
          bodyParams.append(`columns[${i}][search][value]`, "");
          bodyParams.append(`columns[${i}][search][regex]`, "false");
        }
        bodyParams.append("order[0][column]", "3");
        bodyParams.append("order[0][dir]", "desc");
        bodyParams.append("search[value]", "");
        bodyParams.append("search[regex]", "false");

        const headers: HeadersInit = {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "X-Requested-With": "XMLHttpRequest",
          ...config.headers,
        };

        if (config.cookies) {
          headers["Cookie"] = config.cookies;
        }

        try {
          const response = await fetch(config.apiUrl, {
            method: "POST",
            headers,
            body: bodyParams,
            credentials: "include",
          });

          if (!response.ok) {
            console.error(`API Error for staff ${staffId}: ${response.status}`);
            continue;
          }

          const responseData = await response.json();

          if (responseData.aaData && Array.isArray(responseData.aaData)) {
            for (const row of responseData.aaData) {
              // Extract the category value (which is plain text "Internal Meeting", "Client Meeting", etc) from row[8]
              const taskCategory = (row[8] || "")
                .toString()
                .trim()
                .toLowerCase();

              const isMeeting =
                taskCategory === "internal meeting" ||
                taskCategory === "client meeting" ||
                taskCategory.includes("meeting") ||
                taskCategory.includes("call");

              if (
                !isMeeting &&
                row[10] &&
                typeof row[10] === "string" &&
                row[10].trim()
              ) {
                // Remove HTML tags if present (sometimes rich text is returned)
                const cleanComment = row[10].replace(/<[^>]*>?/gm, "").trim();
                if (cleanComment) {
                  // Extract Project Name from row[4] if available
                  let projectNameContext = "";
                  if (row[4] && typeof row[4] === "string") {
                    const projectMatch = row[4].match(/>#(.*?)</);
                    if (projectMatch && projectMatch[1]) {
                      projectNameContext = ` [Project: ${projectMatch[1].trim()}]`;
                    } else {
                      const cleanProject = row[4]
                        .replace(/<[^>]*>?/gm, "")
                        .trim();
                      if (cleanProject) {
                        projectNameContext = ` [Project: ${cleanProject}]`;
                      }
                    }
                  }
                  comments.push(`${cleanComment}${projectNameContext}`);
                }
              }
            }
          }
        } catch (err) {
          console.error(
            `Failed to fetch timesheets for staff ID ${staffId}:`,
            err,
          );
        }
      }

      if (comments.length === 0) {
        const clientName = config.clientName || "Client";
        setReport(
          `Hello ${clientName},\nHere's a summary of today's (${formatDate(selectedDate)}) progress:\n\nNo timesheet entries found for the selected date.\n\nAs always, if you have any questions or need further details, feel free to reach out.\n\nThank you!`,
        );
        setLoading(false);
        return;
      }

      const clientName = config.clientName || "Client";
      const prompt = `You are a professional report writer. Given the following timesheet comments from a developer, create a concise daily progress report.

Format the report EXACTLY like this:

Hello ${clientName},
Here's a summary of today's (${formatDate(selectedDate)}) progress:

[bullet points summarizing the work done, each on a new line]

As always, if you have any questions or need further details, feel free to reach out.

Thank you!

CRITICAL Style Rules for bullet points:
- DO NOT use pronouns like "We", "The team", or "I"
- Start each line directly with an action verb (e.g., "Implemented", "Reviewed", "Fixed", "Added", "Continued")
- Use past tense or imperative mood consistently
- Combine related tasks into single lines where appropriate
- PRIORITY SORTING: Always put new features implemented, pushed to dev/production, or major enhancements at the TOP of the summary. Put bug fixes, rework, or minor continued work BELOW the features.
- PROJECT CONTEXT: Explicitly mention the project name in the sentence if provided in the comments (e.g., "...in CNF" or "...for Food Admin Panel", "... in CNL Admin and User Panel"). Do not just append the exact string, blend it naturally into the sentence. Dont include the "project" word in it.
- Be concise but informative
- Keep technical details at an appropriate level
- Each bullet point must be a complete sentence ending with a period
- Do NOT use bullet point characters (like -, *, •), just write paragraphs separated by blank lines

Example Output Lines:
Implemented the export ClickandFood Restaurants to Excel file feature for CNF.

Added Table Reservation with Pre-Order flow to CNF and added Restaurant Order Email functionality.

Fixed the menu setup issue for imported restaurants in Sparissimo Food.

Timesheet comments:
${comments.map((c, i) => `${i + 1}. ${c}`).join("\n")}`;

      const aiResponse = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.openAiApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: config.openAiModel || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "You are a professional report writer who creates concise daily progress reports.",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 500,
          }),
        },
      );

      if (!aiResponse.ok) {
        const errData = await aiResponse.json().catch(() => ({}));
        throw new Error(
          errData.error?.message || "Failed to generate summary from OpenAI",
        );
      }

      const data = await aiResponse.json();
      setReport(data.choices[0].message.content.trim());
    } catch (error) {
      console.error("Error generating report:", error);
      alert(
        "Error generating report. Please check your configuration and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isConfigured = config?.apiUrl && config?.clientName;

  return (
    <div className="w-[500px] h-[600px] bg-white flex flex-col">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-lg font-semibold">Daily Report Generator</h1>
          <button
            onClick={onOpenSettings}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
        <p className="text-blue-100 text-sm">
          Generate AI-powered daily reports from your timesheets
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {!isConfigured && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-yellow-800 text-sm">
              Please configure your CRM settings before generating reports.
            </p>
            <button
              onClick={onOpenSettings}
              className="mt-2 text-yellow-900 font-medium text-sm hover:underline"
            >
              Open Settings →
            </button>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar size={16} className="inline mr-1" />
            Report Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={generateReport}
          disabled={loading || !isConfigured}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 mb-4"
        >
          <Sparkles size={18} />
          {loading ? "Generating..." : "Generate Report"}
        </button>

        {report && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-700">
                Generated Report
              </h2>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                {copied ? (
                  <>
                    <Check size={16} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
                {report}
              </pre>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  );
}
