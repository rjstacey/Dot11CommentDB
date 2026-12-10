import { lazy, Suspense, useEffect, useState } from "react";
import type { Viewer, Layout } from "@embedpdf/viewer-react";
import type { OpenDocumentResult } from "@embedpdf/react/runtime";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCommentsBallot } from "@/store/comments";
import { openDraft } from "@/store/ballots";
import { useCommentAnnotations } from "./useCommentAnnotations";
import { PdfButton } from "../PdfButton";
import { FullscreenButton } from "../FullscreenButton";

function CustomButtons() {
	return (
		<div className="d-flex align-items-center justify-content-end gap-2">
			<PdfButton />
			<FullscreenButton />
		</div>
	);
}

type NamedBuffer =
	| {
			buffer: ArrayBuffer;
			name: string;
	  }
	| {
			buffer: null;
			name: null;
	  };

type State = {
	ballotId: number | null;
	bufferP: Promise<NamedBuffer | null> | null;
	documentP: Promise<OpenDocumentResult | null> | null;
	documentId: string | null;
} & NamedBuffer;

const stateNull: State = { ballotId: null, bufferP: null, buffer: null, name: null, documentP: null, documentId: null };

const layout = (layout: Layout) =>
	layout
		.remove("menu:document", { from: "main" })
		.remove("menu:view", { from: "main" })
		.remove("panel:thumbnails", { from: "main" })
		.addMenu("menu", [
			{ title: "Document", items: ["document:open", "document:download", "document:print"] },
			{ title: "Page layout", items: ["view:single-page", "view:two-pages", "view:cover-page"] },
			{ title: "Scrolling", items: ["view:scroll-vertical", "view:scroll-horizontal", "view:scroll-paged"] },
			{ title: "Rotate", items: ["view:rotate-clockwise", "view:rotate-counterclockwise"] }
		])
		.add("menu:document", { to: "main", section: "start", before: "zoom" })
		.add("panel:outline", { to: "main", section: "start", before: "zoom" })
		.add({ custom: "custom-buttons" }, { to: "main", section: "end" });
//.add("view:fullscreen", { to: "main", section: "end" });

const commands = [{ id: "menu:document", label: "Document", icon: "menu", menu: "menu" }];

const config = {
	commands,
	layout
};

const LazyPDFViewer = lazy(async () => {
	const { PDFViewer, ToolbarItem } = await import("@embedpdf/viewer-react");

	return {
		default: ({ onReady }: { onReady: (viewer: Viewer) => void }) => (
			<PDFViewer
				className="w-100 flex-grow-1"
				theme="light"
				onReady={onReady}
				readOnly
				warnBeforeLeaving={false}
				{...config}
			>
				<ToolbarItem id="custom-buttons">
					<CustomButtons />
				</ToolbarItem>
			</PDFViewer>
		),
	};
});

export function CommentsPdf() {
	const dispatch = useAppDispatch();
	const [viewer, setViewer] = useState<Viewer | null>(null);
	const [state, setState] = useState<State>(stateNull);
	const ballot = useAppSelector(selectCommentsBallot);
	useCommentAnnotations(viewer, state.documentId);

	useEffect(() => {
		if (!viewer) return;
		return viewer.documents.onClosed(({ documentId }) => {
			setState((s) => (s.documentId === documentId ? { ...s, documentId: null } : s));
		});
	}, [viewer]);

	useEffect(() => {
		const ballotId = ballot?.id ?? null;
		let newState = state;

		if (state.ballotId !== ballotId) {
			if (state.documentId && viewer) {
				// A document (different ballot) is currently open => close it
				viewer.documents.close(state.documentId);
			}
			newState = { ...stateNull, ballotId };
			setState(newState);
		}

		if (ballot && ballot.DocLink !== null) {
			if (newState.bufferP === null) {
				const bufferP = dispatch(openDraft(ballot)).then(async (file) => {
					const bufferName = file
						? { buffer: await file.arrayBuffer(), name: file.name || "unknown" }
						: { buffer: null, name: null };
					setState((s) => (s.ballotId === ballotId ? { ...s, ...bufferName } : s));
					return bufferName;
				});
				setState((s) => ({ ...s, bufferP }));
			} else if (newState.documentP === null && newState.buffer !== null && viewer !== null) {
				newState.documentP = viewer.documents
					.open({ kind: "bytes", bytes: newState.buffer }, { name: newState.name! })
					.then((result) => {
						const { document } = result;
						setState((s) => (s.ballotId === ballotId ? { ...s, documentId: document.id } : s));
						return result;
					});
				setState(newState);
			}
		}
	}, [viewer, ballot, state]);

	return (
		<Suspense fallback={<div className="w-100 flex-grow-1" />}>
			<LazyPDFViewer onReady={setViewer} />
		</Suspense>
	);
}
