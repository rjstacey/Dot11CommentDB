import type { Request } from "express";
import { NotFoundError } from "@/utils/index.js";
import { selectWorkingGroup } from "@/services/groups.js";

export function workingGroupOrThrow(req: Request) {
	const workingGroup = selectWorkingGroup(req.groups!);
	if (!workingGroup) {
		throw new NotFoundError(`Can't find working group for ${req.groups![0].id}`);
	}
	return workingGroup;
}
