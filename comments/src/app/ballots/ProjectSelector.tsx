import { useState, useEffect } from "react";
import { Select, SelectRendererProps } from "@802tools/common";
import { useAppSelector } from "@/store/hooks";
import { selectProjectOptions } from "@/store/ballots";

type ProjectOption = {
	value: string;
	label: string;
};

function SelectProject({
	value,
	onChange,
	groupId,
	readOnly,
	...otherProps
}: {
	value: string;
	onChange: (value: string) => void;
	groupId: string | null;
	readOnly?: boolean;
} & Pick<
	React.ComponentProps<typeof Select>,
	"placeholder" | "readOnly" | "disabled" | "style" | "id" | "className" | "isInvalid"
>) {
	const existingOptions: ProjectOption[] = useAppSelector((state) => selectProjectOptions(state, groupId));
	const [options, setOptions] = useState<ProjectOption[]>([]);

	useEffect(() => {
		setOptions(existingOptions);
	}, [existingOptions]);

	const values = options.filter((o) => value === o.value);
	if (value && values.length === 0) {
		const option = {
			value,
			label: value
		};
		setOptions(options.concat(option));
	}

	const handleChange = (values: typeof options) => onChange((values.length > 0 && values[0].value) || "");

	async function createOption({ state }: SelectRendererProps<ProjectOption>) {
		const option: ProjectOption = {
			value: state.search,
			label: state.search
		};
		setOptions(options.concat(option));
		return option;
	}

	return (
		<Select
			style={{ minWidth: 100, width: 200 }}
			values={values}
			options={options}
			onChange={handleChange}
			create
			createOption={createOption}
			clearable
			searchable
			dropdownPosition="auto"
			valueField="value"
			labelField="label"
			readOnly={readOnly || !groupId}
			{...otherProps}
		/>
	);
}

export default SelectProject;
