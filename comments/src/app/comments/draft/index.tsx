import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PDFViewer, type Viewer, type Layout } from '@embedpdf/viewer-react';
import type { OpenDocumentResult } from '@embedpdf/react/runtime';
import type { AnnotationDraft, AnnotationRef } from '@embedpdf/react/annotation';
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCommentsState, CommentResolution, selectCommentsBallot } from "@/store/comments";
import { openDraft } from "@/store/ballots";

function commentAnnotation(comment: CommentResolution): AnnotationDraft {
	const pageLine = comment.Page ? comment.Page : 0;
	const lineNumber = (pageLine - Math.floor(pageLine)) * 100;

	const lineStart = 65;
	const lineEnd = 715;
	const nLines = 65;
	const lineSpacing = (lineEnd - lineStart) / nLines;
	const x = 50;
	const y = lineStart + lineNumber * lineSpacing;
	const contents = `CID: ${comment.CID}\n\nCommenter: ${comment.CommenterName}\n\nComment:\n${comment.Comment}\n\nProposed Change:\n${comment.ProposedChange}`;

	return {
		subtype: 'polygon',
		vertices: [
			{ x: x - 10, y: y - 2 },
			{ x: x + 2, y: y - 2 },
			{ x: x + 2, y: y - 5 },
			{ x: x + 10, y },
			{ x: x + 2, y: y + 5 },
			{ x: x + 2, y: y + 2 },
			{ x: x - 10, y: y + 2 },
		],
		color: '#ff0000',
		interiorColor: '#ffeb96',
		strokeWidth: 1.5,
		borderStyle: 'solid',
		opacity: 1,
		contents,
		readOnly: true,
	};
}

type BufferName = {
	buffer: ArrayBuffer;
	name: string;
} | {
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

const layout = (layout: Layout) => layout
	.remove('menu:document', { from: 'main' })
	.remove('menu:view', { from: 'main' })
	.remove('panel:thumbnails', { from: 'main' })
	.addMenu('menu', [
		{ title: 'Document', items: ['document:open', 'document:download', 'document:print'] },
		{ title: 'Page layout', items: ['view:single-page', 'view:two-pages', 'view:cover-page'] },
		{ title: 'Scrolling', items: ['view:scroll-vertical', 'view:scroll-horizontal', 'view:scroll-paged'] },
		{ title: 'Rotate', items: ['view:rotate-clockwise', 'view:rotate-counterclockwise'] }
	])
	.add('menu:document', { to: 'main', section: 'start', before: 'zoom' })	
	.add('panel:outline', { to: 'main', section: 'start', before: 'zoom' })
	.add('view:fullscreen', { to: 'main', section: 'end' });

const commands =  [
	{ id: 'menu:document', label: 'Document', icon: 'menu', menu: 'menu' }
];

const config = {
	commands,
	layout
};

export function DraftDetail() {
	const dispatch = useAppDispatch();
	const [viewer, setViewer] = useState<Viewer | null>(null);
	const [state, setState] = useState<State>(stateNull);
	const annotationsRef = useRef<AnnotationRef[]>([]);
	const { selected, entities } = useAppSelector(selectCommentsState);
	const comments = useMemo(() => selected.map((id) => entities[id]!).filter(Boolean), [selected, entities]);
	const ballot = useAppSelector(selectCommentsBallot);

	useEffect(() => {
		if (!viewer) return;
		return viewer.documents.onClosed(({ documentId }) => {
			annotationsRef.current = [];
			setState(s => s.documentId === documentId ? ({...s, documentId: null }) : s);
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
					const bufferName = file? {buffer: await file.arrayBuffer(), name: file.name || 'unknown'} : {buffer: null, name: null};
					setState(s => s.ballotId === ballotId ? ({ ...s, ...bufferName }) : s);
					return bufferName;
				});
				setState(s => ({ ...s, bufferP }));
			}
			else if (newState.documentP === null && newState.buffer !== null && viewer !== null) {
				newState.documentP = viewer.documents.open({ kind: "bytes", bytes: newState.buffer }, { name: newState.name! }).then((result) => {
					const { document } = result;
					setState(s => s.ballotId === ballotId ? ({ ...s, documentId: document.id }) : s);
					return result;
				});
				setState(newState);
			}
		}
	}, [viewer, ballot, state]);

	useEffect(() => {
		if (viewer === null || state.documentId === null) return;

		const documentViewer = viewer.forDocument(state.documentId);
		const annotation = documentViewer.get('annotation');
		const stage = documentViewer.get('stage');

		function clearAnnotations() {
			const previousAnnotations = annotationsRef.current;
			annotationsRef.current = [];
			previousAnnotations.map(ref => annotation.delete(ref));
		}

		async function updateAnnotations() {
			const createdAnnotations = await Promise.all(comments.map(async comment => {
				const pageIndex = Math.max(0, Math.floor(comment.Page || 0) - 1);
				const { annotation: created } = await annotation.create(pageIndex, commentAnnotation(comment));
				return created.ref;
			}));
			annotationsRef.current = createdAnnotations;

			if (comments[0])
				stage.goToPage(Math.max(0, Math.floor(comments[0].Page || 0) - 1), { behavior: 'instant' });
		}

		updateAnnotations();
		return clearAnnotations;
	}, [viewer, comments, state.documentId]);

	return (
		<PDFViewer
			className="w-100"
			theme="light"
			onReady={setViewer}
			readOnly
			warnBeforeLeaving={false}
			{...config}
		/>
	);
}