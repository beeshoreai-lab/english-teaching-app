import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Editor } from 'tldraw';
import { Tldraw, useEditor, parseTldrawJsonFile } from 'tldraw';
import 'tldraw/tldraw.css';

/** localStorage key — the board autosaves here on every change. */
const PERSIST_KEY = 'teaching-app-whiteboard-v1';
const SAVE_INTERVAL_MS = 1500;

const barStyle: React.CSSProperties = {
	position: 'absolute',
	top: 12,
	left: '50%',
	transform: 'translateX(-50%)',
	zIndex: 1000,
	display: 'flex',
	gap: 8,
	alignItems: 'center',
	background: 'rgba(255,255,255,0.92)',
	border: '1px solid rgba(0,0,0,0.12)',
	borderRadius: 10,
	padding: '6px 10px',
	boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
	fontFamily: 'system-ui, sans-serif',
	fontSize: 13,
};

const btnStyle: React.CSSProperties = {
	border: '1px solid rgba(0,0,0,0.2)',
	background: '#fff',
	borderRadius: 6,
	padding: '5px 10px',
	fontSize: 13,
	fontWeight: 600,
	cursor: 'pointer',
};

function snapshotJson(editor: Editor): string {
	return JSON.stringify(editor.getSnapshot());
}

function loadSnapshotInto(editor: Editor, json: string): boolean {
	try {
		const snapshot = JSON.parse(json);
		editor.loadSnapshot(snapshot);
		return true;
	} catch {
		// not our snapshot format — try the tldraw file format
		try {
			const result = parseTldrawJsonFile({ json, schema: editor.store.schema });
			if (result.ok) {
				editor.loadSnapshot(result.value.getSnapshot());
				return true;
			}
		} catch {
			// unreadable — leave the board as-is
		}
		return false;
	}
}

/** Overlay bar: export/import buttons + truthful autosave indicator. */
function WhiteboardControls() {
	const editor = useEditor();
	const fileRef = useRef<HTMLInputElement>(null);
	const [msg, setMsg] = useState('');
	const [saved, setSaved] = useState(true);
	const lastJson = useRef<string>('');

	// Autosave: poll the serialized snapshot; save only when it changed.
	useEffect(() => {
		const id = setInterval(() => {
			try {
				const json = snapshotJson(editor);
				if (json === lastJson.current) return;
				lastJson.current = json;
				setSaved(false);
				localStorage.setItem(PERSIST_KEY, json);
				setSaved(true);
			} catch {
				// keep last indicator state; retry on next tick
			}
		}, SAVE_INTERVAL_MS);
		return () => clearInterval(id);
	}, [editor]);

	const flash = (m: string) => {
		setMsg(m);
		setTimeout(() => setMsg(''), 2600);
	};

	const handleExport = useCallback(() => {
		try {
			const json = snapshotJson(editor);
			const blob = new Blob([json], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = 'lesson-board.json';
			a.click();
			URL.revokeObjectURL(url);
			flash('Saved as lesson-board.json');
		} catch (e) {
			flash('Export failed: ' + (e as Error).message);
		}
	}, [editor]);

	const handleImport = useCallback(
		(file: File) => {
			file
				.text()
				.then((json) => {
					if (loadSnapshotInto(editor, json)) {
						lastJson.current = snapshotJson(editor);
						localStorage.setItem(PERSIST_KEY, lastJson.current);
						flash('Board loaded');
					} else {
						flash('Load failed: not a valid board file');
					}
				})
				.catch(() => flash('Load failed: could not read file'));
		},
		[editor]
	);

	return (
		<div style={barStyle}>
			<button style={btnStyle} onClick={handleExport}>⬇ Save as file</button>
			<button style={btnStyle} onClick={() => fileRef.current?.click()}>⬆ Load file</button>
			<input
				ref={fileRef}
				type="file"
				accept="application/json,.json"
				style={{ display: 'none' }}
				onChange={(e) => {
					const f = e.target.files?.[0];
					if (f) handleImport(f);
					e.target.value = '';
				}}
			/>
			<span style={{ color: saved ? '#16a34a' : '#d97706', fontWeight: 600 }}>
				{saved ? '✓ Saved (this browser)' : 'Saving…'}
			</span>
			{msg && <span style={{ color: '#444' }}>{msg}</span>}
		</div>
	);
}

export default function Whiteboard() {
	// Load the saved board as soon as the editor exists (canonical tldraw pattern).
	const handleMount = useCallback((editor: Editor) => {
		try {
			const raw = localStorage.getItem(PERSIST_KEY);
			if (raw) loadSnapshotInto(editor, raw);
		} catch {
			// start with a fresh board
		}
	}, []);

	return (
		<div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
			<Tldraw onMount={handleMount}>
				<WhiteboardControls />
			</Tldraw>
		</div>
	);
}
