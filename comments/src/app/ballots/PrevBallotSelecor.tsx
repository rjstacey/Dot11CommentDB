import { useMemo } from "react";
import { Select } from "@802tools/common";
import { useAppSelector } from "@/store/hooks";
import { getBallotLabel, selectBallotsState } from "@/store/ballots";

function usePrevBallotOptions(ballotId: number) {
	const { ids, entities } = useAppSelector(selectBallotsState);
	return useMemo(() => {
		const ballot = entities[ballotId];
		if (!ballot) return [];
		return ids
			.map((id) => entities[id]!)
			.filter(
				(b) =>
					b.Type === ballot.Type &&
					b.groupId === ballot.groupId &&
					b.Project === ballot.Project &&
					new Date(b.Start || "") < new Date(ballot.Start || "") &&
					b.id !== ballot.id
			)
			.sort((b1, b2) => new Date(b1.Start || "").valueOf() - new Date(b2.Start || "").valueOf())
			.map((b) => ({ id: b.id, label: getBallotLabel(b) }));
	}, [ballotId, ids, entities]);
}

function SelectPrevBallot({
	value,
	onChange,
	ballotId,
	...otherProps
}: {
	value: number | null;
	onChange: (value: number | null) => void;
	ballotId: number;
} & Pick<React.ComponentProps<typeof Select>, "placeholder" | "readOnly" | "disabled" | "style" | "id">) {
	const options = usePrevBallotOptions(ballotId);
	const values = options.filter((o) => o.id === value);
	const handleChange = (values: typeof options) => onChange(values.length ? values[0].id : null);
	return (
		<Select
			values={values}
			options={options}
			onChange={handleChange}
			dropdownPosition="auto"
			valueField="id"
			{...otherProps}
		/>
	);
}

export default SelectPrevBallot;
