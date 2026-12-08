import { useEffect, useState } from "react";
import { PDFViewer, ToolbarItem, type Viewer, type Layout } from "@embedpdf/viewer-react";
import type { OpenDocumentResult } from "@embedpdf/react/runtime";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCommentsBallot } from "@/store/comments";
import { openDraft } from "@/store/ballots";
import { useCommands } from "@embedpdf/react/commands";
import { useCommentsSearch } from "@/hooks/commentsSearch";
import { ShowPdfButton, togglePdfLayout } from "../details/ShowPdfButton";
import { useCommentAnnotations } from "./CommentAnnotations";
import { PdfFullscreenButton } from "./FullscreenButton";

const PDF_TOGGLE_COMMAND = "comments:toggle-pdf";
const PDF_FULLSCREEN_COMMAND = "comments:toggle-pdf-fullscreen";

function ShowPdfToolbarButton() {
	const { layout, setLayout } = useCommentsSearch();
	const commands = useCommands();

	useEffect(() => {
		return commands.registerCommand(
			{
				id: PDF_TOGGLE_COMMAND,
				label: layout.includes("draft") ? "Show details" : "Show PDF",
				icon: "document",
				active: () => layout.includes("draft"),
				run: () => setLayout(togglePdfLayout(layout))
			},
			{ replace: true }
		);
	}, [commands, layout, setLayout]);

	return <ShowPdfButton />;
}

function PdfFullscreenToolbarButton() {
	const { layout, setLayout } = useCommentsSearch();
	const commands = useCommands();
	const isFullscreen = layout === "draft";

	useEffect(() => {
		return commands.registerCommand(
			{
				id: PDF_FULLSCREEN_COMMAND,
				label: isFullscreen ? "Exit fullscreen" : "Fullscreen",
				icon: isFullscreen ? "collapse" : "fullscreen",
				active: () => isFullscreen,
				run: () => setLayout(isFullscreen ? "list-draft" : "draft")
			},
			{ replace: true }
		);
	}, [commands, isFullscreen, setLayout]);

	return <PdfFullscreenButton />;
}

type BufferName =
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
	bufferP: Promise<BufferName | null> | null;
	documentP: Promise<OpenDocumentResult | null> | null;
	documentId: string | null;
} & BufferName;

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
		.add({ custom: "show-pdf", command: "comments:toggle-pdf" }, { to: "main", section: "end" })
		.add({ custom: "pdf-fullscreen", command: "comments:toggle-pdf-fullscreen" }, { to: "main", section: "end" });
//.add("view:fullscreen", { to: "main", section: "end" });

const commands = [{ id: "menu:document", label: "Document", icon: "menu", menu: "menu" }];

const config = {
	commands,
	layout
};

export function DraftDetail() {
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
		let ballotId = ballot?.id ?? null;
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
		<>
			<PDFViewer
				className="w-100 flex-grow-1"
				theme="light"
				onReady={setViewer}
				readOnly
				warnBeforeLeaving={false}
				{...config}
			>
				<ToolbarItem id="show-pdf">
					<ShowPdfToolbarButton />
				</ToolbarItem>
				<ToolbarItem id="pdf-fullscreen">
					<PdfFullscreenToolbarButton />
				</ToolbarItem>
			</PDFViewer>
		</>
	);
}
