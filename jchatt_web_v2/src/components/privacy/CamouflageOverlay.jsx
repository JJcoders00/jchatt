import React, { useState } from 'react';
import { Eye, Code, ShoppingCart, BookOpen } from 'lucide-react';
import './CamouflageOverlay.css';

/**
 * FEATURE 172 & 174: CONVERSATION CAMOUFLAGE & INNOCUOUS MODE
 * Instant one-click distraction shield that hides the entire chat window
 * behind a realistic Python Code IDE or Shopping/Recipe note.
 */
export default function CamouflageOverlay({ isActive, onExit }) {
  const [camoTheme, setCamoTheme] = useState('code'); // 'code', 'grocery', 'article'

  if (!isActive) return null;

  return (
    <div className="camo-overlay-container">
      {/* Camouflage Top Bar */}
      <div className="camo-topbar">
        <div className="camo-tabs">
          <button
            className={`camo-tab ${camoTheme === 'code' ? 'active' : ''}`}
            onClick={() => setCamoTheme('code')}
          >
            <Code size={13} />
            <span>data_pipeline.py</span>
          </button>
          <button
            className={`camo-tab ${camoTheme === 'grocery' ? 'active' : ''}`}
            onClick={() => setCamoTheme('grocery')}
          >
            <ShoppingCart size={13} />
            <span>Weekly_Groceries.txt</span>
          </button>
          <button
            className={`camo-tab ${camoTheme === 'article' ? 'active' : ''}`}
            onClick={() => setCamoTheme('article')}
          >
            <BookOpen size={13} />
            <span>Operating_Systems_Notes.md</span>
          </button>
        </div>

        <button className="camo-exit-btn" onClick={onExit} title="Exit Camouflage (Esc)">
          <Eye size={14} />
          <span>Resume Chat</span>
        </button>
      </div>

      {/* Camo Content Area */}
      <div className="camo-content-body">
        {camoTheme === 'code' && (
          <div className="camo-code-view">
            <pre>
              <code>{`# Standard Library Imports
import os
import sys
import json
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

class DistributedSyncPipeline:
    def __init__(self, node_id: str, timeout_ms: int = 5000):
        self.node_id = node_id
        self.timeout_ms = timeout_ms
        self.buffer: List[Dict[str, Any]] = []
        logging.info(f"Initialized cluster node: {self.node_id}")

    def ingest_telemetry_batch(self, payload: Dict[str, Any]) -> bool:
        """Parses incoming stream frames and appends to staging buffer."""
        if not payload or "checksum" not in payload:
            logging.warning("Malformed telemetry packet rejected")
            return False
            
        timestamp = datetime.now(timezone.utc).isoformat()
        processed_frame = {
            "node": self.node_id,
            "ts": timestamp,
            "metrics": payload.get("data", {}),
            "verified": True
        }
        self.buffer.append(processed_frame)
        return True

    def flush_staged_events(self) -> int:
        count = len(self.buffer)
        self.buffer.clear()
        logging.info(f"Committed {count} records to partition storage.")
        return count

# Execution entry point
if __name__ == "__main__":
    pipeline = DistributedSyncPipeline("cluster-west-alpha-09")
    print("Worker online. Listening on port 8080...")
`}</code>
            </pre>
          </div>
        )}

        {camoTheme === 'grocery' && (
          <div className="camo-notes-view">
            <h2>Weekly Household & Grocery Checklist</h2>
            <p className="camo-date-line">Updated: Today at 8:45 AM</p>
            <ul className="camo-todo-list">
              <li><input type="checkbox" defaultChecked readOnly /> 2 Gallons Organic Whole Milk</li>
              <li><input type="checkbox" defaultChecked readOnly /> Sourdough bread loaf & unsalted butter</li>
              <li><input type="checkbox" readOnly /> Avocados (3 ripe) & Roma tomatoes</li>
              <li><input type="checkbox" readOnly /> Free-range large brown eggs (18 pack)</li>
              <li><input type="checkbox" readOnly /> Ground coffee beans (Ethiopian roast)</li>
              <li><input type="checkbox" readOnly /> Olive oil (cold pressed extra virgin)</li>
              <li><input type="checkbox" readOnly /> Dishwasher detergent tablets</li>
              <li><input type="checkbox" readOnly /> Air filters for HVAC (20x25x1)</li>
            </ul>
          </div>
        )}

        {camoTheme === 'article' && (
          <div className="camo-notes-view">
            <h2>Concurrency & Memory Models in Modern Kernel Architectures</h2>
            <p className="camo-date-line">Chapter 7: Virtual Memory, Pages, and Cache Coherency</p>
            <p>
              In symmetric multiprocessing (SMP) hardware, maintaining cache coherency across
              independent CPU cores requires hardware snooping protocols such as MESI (Modified,
              Exclusive, Shared, Invalid) or MOESI.
            </p>
            <p>
              When a thread writes to a memory address present in another core's L1 cache, an
              invalidation queue must process the cache line transition before synchronization
              barriers guarantee linear execution ordering.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
