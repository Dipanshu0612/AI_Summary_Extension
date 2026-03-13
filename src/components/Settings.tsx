import { useState, useEffect } from "react";
import { Save, ArrowLeft } from "lucide-react";
import { saveConfig, loadConfig } from "../lib/storage";
import { CRMConfig } from "../types";

interface SettingsProps {
  onBack: () => void;
}

export default function Settings({ onBack }: SettingsProps) {
  const [config, setConfig] = useState<CRMConfig>({
    apiUrl: "",
    headers: {},
    cookies: "",
    teamMemberIds: [],
    clientName: "",
    openAiApiKey: "",
    openAiModel: "gpt-4o-mini",
  });
  const [headersText, setHeadersText] = useState("");
  const [teamMembersText, setTeamMembersText] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadConfig().then((savedConfig) => {
      if (savedConfig) {
        setConfig({
          ...savedConfig,
          openAiApiKey: savedConfig.openAiApiKey || "",
          openAiModel: savedConfig.openAiModel || "gpt-4o-mini",
        });
        setHeadersText(JSON.stringify(savedConfig.headers, null, 2));
        setTeamMembersText(savedConfig.teamMemberIds.join(", "));
      }
    });
  }, []);

  const handleSave = async () => {
    try {
      const headers = headersText ? JSON.parse(headersText) : {};
      const teamMemberIds = teamMembersText
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      const newConfig: CRMConfig = {
        ...config,
        headers,
        teamMemberIds,
      };

      await saveConfig(newConfig);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      alert("Error saving configuration. Please check your JSON format.");
    }
  };

  return (
    <div className="w-[500px] h-[600px] bg-white flex flex-col">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-1 hover:bg-white/20 rounded transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Client Name
          </label>
          <input
            type="text"
            value={config.clientName}
            onChange={(e) =>
              setConfig({ ...config, clientName: e.target.value })
            }
            placeholder="e.g., Sparissimo Team"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            OpenAI API Key
          </label>
          <input
            type="password"
            value={config.openAiApiKey}
            onChange={(e) =>
              setConfig({ ...config, openAiApiKey: e.target.value })
            }
            placeholder="sk-..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            OpenAI Model
          </label>
          <input
            type="text"
            value={config.openAiModel}
            onChange={(e) =>
              setConfig({ ...config, openAiModel: e.target.value })
            }
            placeholder="gpt-4o-mini"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="border-t border-gray-200 my-4 pt-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Advanced Settings
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CRM API URL
              </label>
              <input
                type="text"
                value={config.apiUrl}
                onChange={(e) =>
                  setConfig({ ...config, apiUrl: e.target.value })
                }
                placeholder="https://your-crm.com/api/timesheets"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Headers (JSON)
              </label>
              <textarea
                value={headersText}
                onChange={(e) => setHeadersText(e.target.value)}
                placeholder={
                  '{\n  "Authorization": "Bearer token",\n  "Content-Type": "application/json"\n}'
                }
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cookies
              </label>
              <textarea
                value={config.cookies}
                onChange={(e) =>
                  setConfig({ ...config, cookies: e.target.value })
                }
                placeholder="session=abc123; token=xyz789"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Team Member IDs (comma-separated, optional)
              </label>
              <input
                type="text"
                value={teamMembersText}
                onChange={(e) => setTeamMembersText(e.target.value)}
                placeholder="user1, user2, user3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleSave}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Save size={18} />
          {saved ? "Saved!" : "Save Configuration"}
        </button>
      </div>
    </div>
  );
}
