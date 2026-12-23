import { FormCheck, Dropdown, ButtonGroup, ToggleButton } from "react-bootstrap";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectIncludeInactiveGroups, setIncludeInactiveGroups, selectByGroup, setByGroup } from "@/store/ballots";
import { selectIsOnline } from "@/store/offline";
import { useBallotSelectNav, selectGroupOptions, selectBallotOptions } from "@/hooks/ballotSelectNav";

import "./BallotSelectNav.css";

const showInactiveRadios = [
	{ name: "Active", value: false },
	{ name: "All", value: true }
];

function GroupSelect({
	value,
	onChange,
	readOnly,
	id
}: {
	value: string | null;
	onChange: (value: string | null) => void;
	readOnly?: boolean;
	id?: string;
}) {
	const options = useAppSelector(selectGroupOptions);
	const o = options.find((o) => o.groupId === value);
	const dispatch = useAppDispatch();
	const includeInactiveGroups = useAppSelector(selectIncludeInactiveGroups) || false;

	return (
		<Dropdown>
			<Dropdown.Toggle id={id} variant="outline-primary" disabled={readOnly || options.length === 0}>
				{o ? o.label : "Select a group"}
			</Dropdown.Toggle>
			<Dropdown.Menu style={{ maxHeight: "calc(100vh - 160px)", overflow: "auto" }}>
				<ButtonGroup className="ms-3 mb-2">
					{showInactiveRadios.map((radio, idx) => (
						<ToggleButton
							key={idx}
							id={`includeInactiveGroups-${radio.value}`}
							type="radio"
							variant={idx % 2 ? "outline-success" : "outline-danger"}
							name="includeInactiveGroups"
							value={radio.value.toString()}
							checked={includeInactiveGroups === radio.value}
							onChange={() => dispatch(setIncludeInactiveGroups(!includeInactiveGroups))}
						>
							{radio.name}
						</ToggleButton>
					))}
				</ButtonGroup>
				{options.map((o) => (
					<Dropdown.Item key={o.groupId} active={o.groupId === value} onClick={() => onChange(o.groupId)}>
						{o.label}
					</Dropdown.Item>
				))}
			</Dropdown.Menu>
		</Dropdown>
	);
}

const byGroupRadios = [
	{ name: "By group", value: true },
	{ name: "Recent", value: false }
];

function BallotSelect({
	value,
	onChange,
	readOnly,
	id
}: {
	value: number | null;
	onChange: (value: number | null) => void;
	readOnly?: boolean;
	id?: string;
}) {
	const options = useAppSelector(selectBallotOptions);
	const o = options.find((o) => o.value === value);
	const dispatch = useAppDispatch();
	const byGroup = useAppSelector(selectByGroup);

	return (
		<Dropdown>
			<Dropdown.Toggle id={id} variant="outline-primary" disabled={readOnly || options.length === 0}>
				{o ? o.label : "Select a ballot"}
			</Dropdown.Toggle>
			<Dropdown.Menu style={{ maxHeight: "calc(100vh - 160px)", overflow: "auto" }}>
				<ButtonGroup className="ms-3 mb-2">
					{byGroupRadios.map((radio, idx) => (
						<ToggleButton
							key={idx}
							id={`byGroup-${radio.value}`}
							type="radio"
							variant={idx % 2 ? "outline-success" : "outline-danger"}
							name="byGroup"
							value={radio.value.toString()}
							checked={byGroup === radio.value}
							onChange={(e) => dispatch(setByGroup(!byGroup))}
						>
							{radio.name}
						</ToggleButton>
					))}
				</ButtonGroup>
				{options.map((o) => (
					<Dropdown.Item key={o.value} active={o.value === value} onClick={() => onChange(o.value)}>
						{o.label}
					</Dropdown.Item>
				))}
			</Dropdown.Menu>
		</Dropdown>
	);
}

export function BallotSelectNav({ readOnly }: { readOnly?: boolean }) {
	const isOnline = useAppSelector(selectIsOnline);
	const { onGroupChange, onBallotChange, groupId, ballotId } = useBallotSelectNav();
	const byGroup = useAppSelector(selectByGroup);
	if (!isOnline) readOnly = true;

	return (
		<div className="ballot-selector">
			{byGroup && (
				<div className="selector mb-2">
					<label htmlFor="group-select" className="d-none-narrow">
						Group:
					</label>
					<GroupSelect id="group-select" value={groupId} onChange={onGroupChange} readOnly={readOnly} />
				</div>
			)}
			<div className="selector">
				<label htmlFor="ballot-select" className="d-none-narrow">
					Ballot:
				</label>
				<BallotSelect id="ballot-select" value={ballotId} onChange={onBallotChange} readOnly={readOnly} />
			</div>
		</div>
	);
}
