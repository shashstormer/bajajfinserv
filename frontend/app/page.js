"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://bajajapi.shashstorm.in/bfhl";

const Node = ({ label, tree }) => (
  <div className="ml-6 border-l-2 border-indigo-400/30 pl-4 my-2">
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-indigo-500" />
      <span className="font-mono font-bold text-indigo-200">{label}</span>
    </div>
    {tree && Object.entries(tree).map(([child, sub]) => (
      <Node key={child} label={child} tree={sub} />
    ))}
  </div>
);

export default function Home() {
  const [data, setData] = useState('["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"]');
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const go = async () => {
    setLoading(true);
    setErr("");
    try {
      const parsed = JSON.parse(data);
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: parsed }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "error");
      setRes(json);
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          BAJAJ CHALLENGE
        </h1>
        <p className="text-slate-500 mb-8 font-mono">/bfhl endpoint tester</p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" />
                Input JSON
              </h2>
              <textarea
                className="w-full h-64 bg-black/50 border border-slate-700 rounded-xl p-4 font-mono text-sm focus:border-indigo-500 outline-none transition-all"
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
              <button
                onClick={go}
                disabled={loading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
              >
                {loading ? "PROCESSING..." : "SUBMIT DATA"}
              </button>
              {err && <p className="text-red-400 mt-4 text-sm font-mono">⚠️ {err}</p>}
            </div>

            {res && (
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
                <h2 className="text-xl font-bold mb-4 text-slate-400 uppercase tracking-tighter">Identity</h2>
                <div className="space-y-2 text-sm font-mono">
                  <p><span className="text-indigo-400">ID:</span> {res.user_id}</p>
                  <p><span className="text-indigo-400">MAIL:</span> {res.email_id}</p>
                  <p><span className="text-indigo-400">ROLL:</span> {res.college_roll_number}</p>
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-8">
            <AnimatePresence>
              {res ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-xl text-center">
                      <p className="text-xs text-indigo-400 font-bold uppercase">Trees</p>
                      <p className="text-3xl font-black">{res.summary.total_trees}</p>
                    </div>
                    <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-xl text-center">
                      <p className="text-xs text-red-400 font-bold uppercase">Cycles</p>
                      <p className="text-3xl font-black">{res.summary.total_cycles}</p>
                    </div>
                    <div className="bg-cyan-900/20 border border-cyan-500/30 p-4 rounded-xl text-center">
                      <p className="text-xs text-cyan-400 font-bold uppercase">Best Root</p>
                      <p className="text-3xl font-black">{res.summary.largest_tree_root || "-"}</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
                    <h2 className="text-2xl font-bold mb-6">Hierarchy Analysis</h2>
                    <div className="space-y-8">
                      {res.hierarchies.map((h, idx) => (
                        <div key={idx} className="bg-black/30 p-6 rounded-xl border border-slate-800">
                          <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                            <span className={`font-mono font-bold ${h.has_cycle ? "text-red-400" : "text-green-400"}`}>
                              {h.has_cycle ? "(!) CYCLE DETECTED" : "STRUCTURE OK"}
                            </span>
                            {!h.has_cycle && <span className="text-xs text-slate-500">DEPTH: {h.depth}</span>}
                          </div>
                          {h.has_cycle ? (
                            <p className="text-slate-500 italic font-mono">Cyclic group starting at {h.root}</p>
                          ) : (
                            <div className="bg-slate-950/50 p-4 rounded-lg overflow-x-auto">
                              <div className="text-indigo-400 font-mono mb-2">ROOT: {h.root}</div>
                              <Node label={h.root} tree={h.tree[h.root]} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                      <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase">Invalid</h3>
                      <div className="flex flex-wrap gap-2">
                        {res.invalid_entries.map((v, i) => (
                          <span key={i} className="text-xs bg-red-900/30 text-red-300 px-2 py-1 rounded border border-red-900/50">{v}</span>
                        ))}
                      </div>
                    </div>
                    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                      <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase">Duplicates</h3>
                      <div className="flex flex-wrap gap-2">
                        {res.duplicate_edges.map((v, i) => (
                          <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">{v}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-20 border-2 border-dashed border-slate-800 rounded-3xl opacity-20">
                  <div className="text-6xl mb-4">🚀</div>
                  <p className="text-2xl font-black">READY FOR LAUNCH</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
