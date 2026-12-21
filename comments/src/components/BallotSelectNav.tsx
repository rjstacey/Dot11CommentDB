import { FormCheck } from "react-bootstrap";

import { Select } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectBallotsState, selectChooseFromActiveGroups, setChooseFromActiveGroups } from "@/store/ballots";
import { selectIsOnline } from "@/store/offline";
import { useBallotSelectNav, selectGroupOptions, selectBallotOptions } from "@/hooks/ballotSelectNav";

import "./BallotSelectNav.css";

function ActiveGroupsCheck() {
	const dispatch = useAppDispatch();
	const activeOnly = useAppSelector(selectChooseFromActiveGroups);
	const toggleActiveOnly = () => dispatch(setChooseFromActiveGroups(!activeOnly));
	return (
		<div onClick={(e) => e.stopPropagation()} className="p-2">
			<FormCheck checked={activeOnly} onChange={toggleActiveOnly} label="Active" />
		</div>
	);
}

function GroupSelect({
	value,
	onChange,
	loading,
	...props
}: {
	value: string | null;
	onChange: (value: string | null) => void;
	loading: boolean;
	readOnly?: boolean;
	style?: React.CSSProperties;
	id?: string;
}) {
	const options = useAppSelector(selectGroupOptions);
	const values = options.filter((o) => value === o.groupId);
	const handleChange = (values: typeof options) => onChange(values.length > 0 ? values[0].groupId : null);

	return (
		<Select
			values={values}
			onChange={handleChange}
			options={options}
			loading={loading}
			extraRenderer={() => <ActiveGroupsCheck />}
			{...props}
		/>
	);
}

function BallotSelect({
	value,
	onChange,
	loading,
	readOnly,
	...props
}: {
	value: number | null;
	onChange: (value: number | null) => void;
	loading: boolean;
	readOnly?: boolean;
	style?: React.CSSProperties;
	id?: string;
}) {
	const options = useAppSelector(selectBallotOptions);
	const values = options.filter((o) => o.value === value);
	const handleChange = (values: typeof options) => onChange(values.length > 0 ? values[0].value : 0);

	return (
		<Select
			values={values}
			onChange={handleChange}
			options={options}
			loading={loading}
			readOnly={readOnly || options.length === 0}
			{...props}
		/>
	);
}

export function BallotSelectNav({ readOnly }: { readOnly?: boolean }) {
	const isOnline = useAppSelector(selectIsOnline);
	const { loading, valid } = useAppSelector(selectBallotsState);
	const { onGroupChange, onBallotChange, groupId, ballot_id } = useBallotSelectNav();
	if (!isOnline) readOnly = true;

	return (
		<div className="ballot-selector">
			<div className="selector">
				<label htmlFor="group-select" className="d-none-narrow">
					Group:
				</label>
				<GroupSelect
					id="group-select"
					value={groupId}
					onChange={onGroupChange}
					loading={loading && !valid}
					readOnly={readOnly}
				/>
			</div>
			<div className="selector">
				<label htmlFor="ballot-select" className="d-none-narrow">
					Ballot:
				</label>
				<BallotSelect
					id="ballot-select"
					value={ballot_id}
					onChange={onBallotChange}
					loading={loading && !valid}
					readOnly={readOnly}
				/>
			</div>
		</div>
	);
}
