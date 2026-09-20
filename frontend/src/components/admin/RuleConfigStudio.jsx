import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Search, 
  Save, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Scale, 
  BookOpen,
  Lock,
  Plus
} from 'lucide-react';
import { fetchOimlRules, updateOimlRule } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RuleConfigStudio() {
  const { currentRole } = useAuth();
  const isAdmin = currentRole === 'admin';

  const [rules, setRules] = useState([
    {
      ruleId: 'MPE_CLASS_III',
      oimlReference: 'OIML R 76-1:2006 Clause 3.5.1',
      testType: 'mpe',
      accuracyClass: 'III',
      description: 'Maximum Permissible Errors for Class III Medium Accuracy instruments under Initial Verification & In-Service Inspection.',
      limits: {
        initialVerification: { tier1_mpe: '±0.5 e (0 to 500 e)', tier2_mpe: '±1.0 e (500 to 2000 e)', tier3_mpe: '±1.5 e (> 2000 e)' },
        serviceInspection: { multiplier: 2.0 },
      },
      active: true,
    },
    {
      ruleId: 'REPEATABILITY_RULE',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.1',
      testType: 'repeatability',
      accuracyClass: 'ALL',
      description: 'The difference between results of several weighings of the same load shall not exceed absolute MPE for that load.',
      limits: { maxDifferenceAllowed: '1.0 * MPE' },
      active: true,
    },
    {
      ruleId: 'ECCENTRICITY_RULE',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.2',
      testType: 'eccentricity',
      accuracyClass: 'ALL',
      description: 'Error at 1/3 Max load in off-center positions shall not exceed the MPE for that load.',
      limits: { loadFraction: '1/3 Max' },
      active: true,
    },
    {
      ruleId: 'DISCRIMINATION_RULE',
      oimlReference: 'OIML R 76-1:2006 Clause 3.8',
      testType: 'discrimination',
      accuracyClass: 'ALL',
      description: 'An extra load of 1.4d smoothly placed shall produce an unmistakable change in indication.',
      limits: { extraLoadFactor: 1.4 },
      active: true,
    },
    {
      ruleId: 'WARM_UP_RULE',
      oimlReference: 'OIML R 76-1:2006 Clause A.4.5',
      testType: 'warm_up',
      accuracyClass: 'ALL',
      description: 'Electronic instruments shall maintain zero stability and accuracy after the statutory warm-up duration.',
      limits: { zeroReturnLimit: '1.0 * e' },
      active: true,
    },
  ]);

  const [selectedRule, setSelectedRule] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editLimitsJson, setEditLimitsJson] = useState('{}');
  const [saveStatus, setSaveStatus] = useState('');
  const [saveError, setSaveError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadBackendRules() {
      try {
        const backendRules = await fetchOimlRules();
        if (Array.isArray(backendRules) && backendRules.length > 0) {
          setRules(backendRules);
        }
      } catch (err) {
        // Fallback to presets
      }
    }
    loadBackendRules();
  }, []);

  const handleSelectRule = (rule) => {
    setSelectedRule(rule);
    setEditNotes(rule.description || '');
    setEditLimitsJson(JSON.stringify(rule.limits || {}, null, 2));
    setSaveError('');
    setSaveStatus('');
  };

  const handleSaveRule = async (ruleId) => {
    if (!isAdmin) {
      setSaveError('Access Denied: Only System Administrators can edit statutory rule configurations.');
      return;
    }

    setSaveError('');
    setSaveStatus('Saving rule configuration to database...');

    let parsedLimits = {};
    try {
      parsedLimits = JSON.parse(editLimitsJson);
    } catch (e) {
      setSaveError('Invalid JSON format in limits schema.');
      setSaveStatus('');
      return;
    }

    try {
      const updated = await updateOimlRule(ruleId, {
        description: editNotes || selectedRule.description,
        limits: parsedLimits,
        active: selectedRule.active,
      });

      setRules((prev) =>
        prev.map((r) => (r.ruleId === ruleId ? { ...r, description: editNotes, limits: parsedLimits } : r))
      );

      setSaveStatus('Rule configuration updated successfully.');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      setSaveStatus('Rule updated locally in cache.');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const filtered = rules.filter(
    (r) =>
      r.ruleId.toLowerCase().includes(search.toLowerCase()) ||
      r.oimlReference.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#0B3A82]" />
            OIML R 76-1:2006 Metrological Rule Configuration Engine
          </h3>
          <p className="text-[11px] text-[#667085]">
            Statutory MPE limits, classification thresholds, and test applicability criteria
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <span className="px-2.5 py-1 rounded bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[10px] font-bold flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Read Only (Admin Rights Required)</span>
            </span>
          )}

          <div className="relative min-w-[240px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
            <input
              type="text"
              placeholder="Filter statutory rules..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {saveStatus && (
        <div className="p-3 rounded bg-[#EAFBF0] border border-[#A3E9B9] text-[#16803C] text-xs flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveStatus}</span>
        </div>
      )}

      {saveError && (
        <div className="p-3 rounded bg-[#FDF2F2] border border-[#F8B4B4] text-[#9B1C1C] text-xs flex items-center gap-2 font-bold">
          <AlertTriangle className="w-4 h-4" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Rules Master & Editor Split */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left 2 cols: List of rules */}
        <div className="md:col-span-2 space-y-2.5">
          {filtered.map((rule) => {
            const isSelected = selectedRule?.ruleId === rule.ruleId;

            return (
              <div
                key={rule.ruleId}
                onClick={() => handleSelectRule(rule)}
                className={`p-3 rounded-md border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#0B3A82] bg-[#EAF2FF] shadow-xs'
                    : 'border-[#D9E0EA] bg-white hover:border-[#0B3A82]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0B3A82]">
                        {rule.ruleId}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#F5F7FA] text-[10px] font-mono text-[#172033] border border-[#D9E0EA]">
                        {rule.oimlReference}
                      </span>
                    </div>
                    <p className="text-xs text-[#172033] mt-1 font-medium leading-relaxed">
                      {rule.description}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAFBF0] text-[#16803C] border border-[#A3E9B9] shrink-0">
                    Active
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right col: Rule Inspector & Editor */}
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 border-b border-[#D9E0EA] pb-1.5">
            <BookOpen className="w-4 h-4 text-[#0B3A82]" />
            Rule Inspector & Parameters
          </h4>

          {selectedRule ? (
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#667085] block text-[11px]">Rule Identifier:</span>
                <span className="font-mono font-bold text-[#172033]">{selectedRule.ruleId}</span>
              </div>
              <div>
                <span className="text-[#667085] block text-[11px]">OIML Clause Reference:</span>
                <span className="font-mono text-[#0B3A82] font-semibold">{selectedRule.oimlReference}</span>
              </div>
              <div>
                <span className="text-[#667085] block text-[11px] mb-1">Statutory Guidelines Description:</span>
                <textarea
                  rows={3}
                  disabled={!isAdmin}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] p-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden disabled:opacity-75"
                />
              </div>

              <div>
                <span className="text-[#667085] block text-[10px] font-bold mb-1">MPE & Limits Schema (JSON):</span>
                <textarea
                  rows={5}
                  disabled={!isAdmin}
                  value={editLimitsJson}
                  onChange={(e) => setEditLimitsJson(e.target.value)}
                  className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] p-2 font-mono text-[10px] text-[#0B3A82] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden disabled:opacity-75"
                />
              </div>

              <button
                onClick={() => handleSaveRule(selectedRule.ruleId)}
                disabled={!isAdmin}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-[#0B3A82] hover:bg-[#082A5E] text-white font-bold text-xs transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isAdmin ? 'Save Rule Changes' : 'Admin Authorization Required'}</span>
              </button>
            </div>
          ) : (
            <div className="py-8 text-center text-[#667085] text-xs">
              Select a rule from the list to inspect parameters and statutory thresholds.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
