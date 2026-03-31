import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Plus, Trash2, ChevronDown, ChevronUp, Pencil, Check, X } from "lucide-react";
import { useLanguage, t } from "@/lib/i18n";

const REGION_COLORS = [
  { bg: "bg-green-100", border: "border-green-300", text: "text-green-800", dot: "bg-green-500", chipBg: "bg-green-50", chipBorder: "border-green-200", chipText: "text-green-700" },
  { bg: "bg-blue-100", border: "border-blue-300", text: "text-blue-800", dot: "bg-blue-500", chipBg: "bg-blue-50", chipBorder: "border-blue-200", chipText: "text-blue-700" },
  { bg: "bg-purple-100", border: "border-purple-300", text: "text-purple-800", dot: "bg-purple-500", chipBg: "bg-purple-50", chipBorder: "border-purple-200", chipText: "text-purple-700" },
  { bg: "bg-orange-100", border: "border-orange-300", text: "text-orange-800", dot: "bg-orange-500", chipBg: "bg-orange-50", chipBorder: "border-orange-200", chipText: "text-orange-700" },
  { bg: "bg-red-100", border: "border-red-300", text: "text-red-800", dot: "bg-red-500", chipBg: "bg-red-50", chipBorder: "border-red-200", chipText: "text-red-700" },
  { bg: "bg-indigo-100", border: "border-indigo-300", text: "text-indigo-800", dot: "bg-indigo-400", chipBg: "bg-indigo-50", chipBorder: "border-indigo-200", chipText: "text-indigo-700" },
  { bg: "bg-pink-100", border: "border-pink-300", text: "text-pink-800", dot: "bg-pink-500", chipBg: "bg-pink-50", chipBorder: "border-pink-200", chipText: "text-pink-700" },
  { bg: "bg-yellow-100", border: "border-yellow-300", text: "text-yellow-800", dot: "bg-yellow-500", chipBg: "bg-yellow-50", chipBorder: "border-yellow-200", chipText: "text-yellow-700" },
];

export default function RegionEditor() {
  useLanguage();

  const [regions, setRegions] = useState([]);
  const [configId, setConfigId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [newRegionName, setNewRegionName] = useState("");
  const [newCityInputs, setNewCityInputs] = useState({});
  const [editingRegionIndex, setEditingRegionIndex] = useState(null);
  const [editingRegionName, setEditingRegionName] = useState("");

  useEffect(() => { loadRegions(); }, []);

  const loadRegions = async () => {
    const configs = await base44.entities.AppConfig.filter({ key: "area_config" });
    if (configs.length > 0) {
      setConfigId(configs[0].id);
      setRegions(JSON.parse(configs[0].value || "[]"));
    } else {
      setRegions([]);
    }
  };

  const save = async (updatedRegions) => {
    setSaving(true);
    const value = JSON.stringify(updatedRegions);
    if (configId) {
      await base44.entities.AppConfig.update(configId, { key: "area_config", value });
    } else {
      const created = await base44.entities.AppConfig.create({ key: "area_config", value });
      setConfigId(created.id);
    }
    setSaving(false);
  };

  const addRegion = async () => {
    if (!newRegionName.trim()) return;
    const updated = [...regions, { name: newRegionName.trim(), cities: [] }];
    setRegions(updated);
    setNewRegionName("");
    setExpandedIndex(updated.length - 1);
    await save(updated);
  };

  const deleteRegion = async (index) => {
    const updated = regions.filter((_, i) => i !== index);
    setRegions(updated);
    if (expandedIndex === index) setExpandedIndex(null);
    await save(updated);
  };

  const startEditRegion = (index) => {
    setEditingRegionIndex(index);
    setEditingRegionName(regions[index].name);
  };

  const confirmEditRegion = async () => {
    const updated = regions.map((r, i) => i === editingRegionIndex ? { ...r, name: editingRegionName.trim() } : r);
    setRegions(updated);
    setEditingRegionIndex(null);
    await save(updated);
  };

  const addCity = async (regionIndex) => {
    const city = (newCityInputs[regionIndex] || "").trim();
    if (!city) return;
    const updated = regions.map((r, i) => i === regionIndex ? { ...r, cities: [...r.cities, city] } : r);
    setRegions(updated);
    setNewCityInputs(prev => ({ ...prev, [regionIndex]: "" }));
    await save(updated);
  };

  const removeCity = async (regionIndex, cityIndex) => {
    const updated = regions.map((r, i) => i === regionIndex ? { ...r, cities: r.cities.filter((_, ci) => ci !== cityIndex) } : r);
    setRegions(updated);
    await save(updated);
  };

  return (
    <Card className="clay-card border-none shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MapPin className="w-5 h-5 text-green-600" />
          {t("region.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {regions.map((region, rIdx) => {
          const color = REGION_COLORS[rIdx % REGION_COLORS.length];
          return (
            <div key={rIdx} className={`border ${color.border} rounded-2xl overflow-hidden`}>
              <div className={`flex items-center gap-2 p-3 ${color.bg}`}>
                {editingRegionIndex === rIdx ? (
                  <>
                    <Input
                      value={editingRegionName}
                      onChange={e => setEditingRegionName(e.target.value)}
                      className={`clay-input border ${color.border} flex-1 h-8 text-sm`}
                      onKeyDown={e => e.key === "Enter" && confirmEditRegion()}
                      autoFocus
                    />
                    <Button size="icon" variant="ghost" className={`h-8 w-8 ${color.text}`} onClick={confirmEditRegion}>
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-400" onClick={() => setEditingRegionIndex(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span className={`w-2.5 h-2.5 rounded-full ${color.dot} flex-shrink-0`} />
                    <button
                      className={`flex-1 text-right font-semibold ${color.text} text-sm`}
                      onClick={() => setExpandedIndex(expandedIndex === rIdx ? null : rIdx)}
                    >
                      {region.name}
                      <span className={`font-normal opacity-70 ml-2`}>({region.cities.length})</span>
                    </button>
                    <Button size="icon" variant="ghost" className={`h-8 w-8 ${color.text} opacity-70`} onClick={() => startEditRegion(rIdx)}>
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-400" onClick={() => deleteRegion(rIdx)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <button onClick={() => setExpandedIndex(expandedIndex === rIdx ? null : rIdx)} className={color.text}>
                      {expandedIndex === rIdx ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </>
                )}
              </div>

              {expandedIndex === rIdx && (
                <div className="p-3 space-y-2 bg-white">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {region.cities.map((city, cIdx) => (
                      <span key={cIdx} className={`inline-flex items-center gap-1 ${color.chipBg} ${color.chipText} text-xs px-3 py-1 rounded-full border ${color.chipBorder}`}>
                        {city}
                        <button onClick={() => removeCity(rIdx, cIdx)} className="opacity-60 hover:text-red-500 ms-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    {region.cities.length === 0 && (
                      <p className="text-xs text-gray-400">{t("region.noPlaces")}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newCityInputs[rIdx] || ""}
                      onChange={e => setNewCityInputs(prev => ({ ...prev, [rIdx]: e.target.value }))}
                      placeholder={t("region.addPlace")}
                      className={`clay-input border ${color.border} text-sm h-9 flex-1`}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCity(rIdx))}
                    />
                    <Button size="sm" className="bg-green-700 hover:bg-green-800 text-white rounded-xl h-9 px-3" onClick={() => addCity(rIdx)} disabled={saving}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex gap-2 pt-1">
          <Input
            value={newRegionName}
            onChange={e => setNewRegionName(e.target.value)}
            placeholder={t("region.newAreaName")}
            className="clay-input border border-green-200 text-sm h-10 flex-1"
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addRegion())}
          />
          <Button onClick={addRegion} disabled={!newRegionName.trim() || saving} className="bg-green-700 hover:bg-green-800 text-white rounded-xl h-10 px-4">
            <Plus className="w-4 h-4 me-1" />
            {t("region.addArea")}
          </Button>
        </div>

        {saving && <p className="text-xs text-green-600 text-center">{t("region.saving")}</p>}
      </CardContent>
    </Card>
  );
}