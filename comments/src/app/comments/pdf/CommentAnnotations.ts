import { useEffect, useMemo, useRef } from "react";
import type { AnnotationDraft, AnnotationRef } from "@embedpdf/react/annotation";
import type { Viewer } from "@embedpdf/viewer-react";

import { useAppSelector } from "@/store/hooks";
import { selectCommentsState, type CommentResolution } from "@/store/comments";

export function commentAnnotation(comment: CommentResolution): AnnotationDraft {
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
		subtype: "polygon",
		vertices: [
			{ x: x - 10, y: y - 2 },
			{ x: x + 2, y: y - 2 },
			{ x: x + 2, y: y - 5 },
			{ x: x + 10, y },
			{ x: x + 2, y: y + 5 },
			{ x: x + 2, y: y + 2 },
			{ x: x - 10, y: y + 2 }
		],
		color: "#ff0000",
		interiorColor: "#ffeb96",
		strokeWidth: 1.5,
		borderStyle: "solid",
		opacity: 1,
		contents,
		readOnly: true
	};
}

export function useCommentAnnotations(viewer: Viewer | null, documentId: string | null) {
	const annotationsRef = useRef<AnnotationRef[]>([]);
	const { selected, entities } = useAppSelector(selectCommentsState);
	const comments = useMemo(
		() => selected.map((id) => entities[id]).filter((comment): comment is CommentResolution => Boolean(comment)),
		[selected, entities]
	);

	useEffect(() => {
		if (viewer === null || documentId === null) return;

		const documentViewer = viewer.forDocument(documentId);
		const annotation = documentViewer.get("annotation");
		const stage = documentViewer.get("stage");
		let canceled = false;

		async function updateAnnotations() {
			const createdAnnotations = await Promise.all(
				comments.map(async (comment) => {
					const pageIndex = Math.max(0, Math.floor(comment.Page || 0) - 1);
					const { annotation: created } = await annotation.create(pageIndex, commentAnnotation(comment));
					return created.ref;
				})
			);

			if (canceled) {
				createdAnnotations.forEach((ref) => annotation.delete(ref));
				return;
			}

			annotationsRef.current = createdAnnotations;

			if (comments[0]) {
				stage.goToPage(Math.max(0, Math.floor(comments[0].Page || 0) - 1), { behavior: "instant" });
			}
		}

		updateAnnotations();

		return () => {
			canceled = true;
			const previousAnnotations = annotationsRef.current;
			annotationsRef.current = [];
			previousAnnotations.forEach((ref) => annotation.delete(ref));
		};
	}, [viewer, comments, documentId]);
}
