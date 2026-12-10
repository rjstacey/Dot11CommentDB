import { useNavigate, useParams } from "react-router";
import { createSelector } from "@reduxjs/toolkit";

import { Select } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import { selectWorkingGroups, AccessLevel } from "@/store/groups";

import css from "./root.module.css";

const selectOptions = createSelector(selectWorkingGroups, (groups) =>
	groups.map((g) => {
		const access = g.permissions.members || AccessLevel.none;
		return { ...g, disabled: access < AccessLevel.ro };
	}),
);

export function WorkingGroupSelector() {
	const navigate = useNavigate();
	const { groupName } = useParams();

	const options = useAppSelector(selectOptions);
	const values = options.filter((g) => g.name === groupName);

	function handleChange(values: typeof options) {
		const pathName = "/" + (values.length > 0 ? values[0].name : "");
		navigate(pathName);
	}

	return (
		<Select
			className={css["working-group-select"]}
			dropdownClassName={css["working-group-select-dropdown"]}
			values={values}
			onChange={handleChange}
			options={options}
			valueField="id"
			labelField="name"
			searchable={false}
		/>
	);
}

export default WorkingGroupSelector;
