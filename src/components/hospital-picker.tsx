"use client";

import { useMemo, useState } from "react";

type HospitalOption = {
  _id: string;
  name: string;
  district: string;
  province: string;
};

export function HospitalPicker({
  name,
  label,
  hospitals,
  defaultValue,
}: {
  name: string;
  label: string;
  hospitals: HospitalOption[];
  defaultValue?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(defaultValue ?? "");

  const selected = hospitals.find((hospital) => hospital._id === selectedId);
  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return hospitals.slice(0, 8);
    return hospitals
      .filter((hospital) =>
        `${hospital.name} ${hospital.district} ${hospital.province}`
          .toLowerCase()
          .includes(normalized)
      )
      .slice(0, 8);
  }, [hospitals, query]);

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-800">{label}</label>
      <input type="hidden" name={name} value={selectedId} />
      {selected ? (
        <div className="mb-2 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
          <span>
            <strong className="block text-slate-950">{selected.name}</strong>
            <span className="text-slate-600">{selected.district}, {selected.province}</span>
          </span>
          <button type="button" onClick={() => setSelectedId("")} className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
            Change
          </button>
        </div>
      ) : null}

      {!selected ? (
        <>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search hospital, district, or province"
            className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            aria-label={`Search ${label}`}
          />
          <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-1" role="listbox" aria-label={`${label} options`}>
            {matches.map((hospital) => (
              <button
                key={hospital._id}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  setSelectedId(hospital._id);
                  setQuery("");
                }}
                className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <strong className="block text-sm text-slate-950">{hospital.name}</strong>
                <span className="text-xs text-slate-500">{hospital.district}, {hospital.province}</span>
              </button>
            ))}
            {matches.length === 0 ? <p className="px-3 py-4 text-sm text-slate-500">No hospitals found.</p> : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
